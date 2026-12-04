// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.drafts;

import HaUI.ImplSolution.dxos.core.api.audit.AuditEvent;
import HaUI.ImplSolution.dxos.core.api.audit.AuditRecorder;
import HaUI.ImplSolution.dxos.engine.apply.ApplyService;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

// The warnings a language model gave on a draft, as reported by whoever asked it. The core calls no
// language model: it keeps the answer with a hash of what was read, and an answer on something else
// is out of date.
@Service
public class DraftAiReviewService {

  public record Finding(String kind, String entity, String message) {}

  // revision is the revision of the draft that was read, and comparedWith the version of the model
  // it was read against, 0 for none. reviewer names the language model.
  public record NewReview(
      Integer revision, Integer comparedWith, String reviewer, List<Finding> findings) {}

  // current is false once the file, the request or the version compared with is another one.
  public record AiReview(
      List<Finding> findings,
      String reviewer,
      String requestedByName,
      Instant reviewedAt,
      boolean current) {}

  private record Stored(
      List<Finding> findings, String reviewer, String requestedByName, Instant reviewedAt) {}

  private record Row(String review, String hash) {}

  private static final Set<String> KINDS =
      Set.of("removed", "access", "process", "request", "other");
  private static final int FINDINGS = 30;
  private static final int MESSAGE_LENGTH = 1000;
  private static final int NAME_LENGTH = 200;

  private final JdbcTemplate jdbc;
  private final ModelDraftService drafts;
  private final AuditRecorder audit;
  private final ObjectMapper json;

  public DraftAiReviewService(
      JdbcTemplate jdbc, ModelDraftService drafts, AuditRecorder audit, ObjectMapper json) {
    this.jdbc = jdbc;
    this.drafts = drafts;
    this.audit = audit;
    this.json = json;
  }

  public AiReview save(long id, NewReview review, ApplyService.Actor actor) {
    check(review);
    return drafts.holding(
        id,
        () -> {
          ModelDraftService.Draft draft = drafts.open(id, review.revision());
          if (review.comparedWith() < 0 || review.comparedWith() > draft.currentVersion()) {
            throw new IllegalArgumentException(
                "comparedWith is a version of the model, 0 to " + draft.currentVersion() + " here");
          }
          Stored stored =
              new Stored(review.findings(), review.reviewer(), actor.name(), Instant.now());
          jdbc.update(
              "UPDATE engine.model_draft SET review = ?, review_hash = ? WHERE id = ?",
              json.writeValueAsString(stored),
              hash(draft, review.comparedWith()),
              id);
          audit.record(
              AuditEvent.success(
                  "MODEL_DRAFT_REVIEWED",
                  "MODEL_DRAFT",
                  String.valueOf(id),
                  Map.of(
                      "model", draft.model(),
                      "revision", draft.revision(),
                      "findings", review.findings().size())));
          return of(draft);
        });
  }

  // The review kept for a draft, null when it has none.
  public AiReview of(ModelDraftService.Draft draft) {
    Row row =
        jdbc.queryForObject(
            "SELECT review, review_hash FROM engine.model_draft WHERE id = ?",
            (result, index) -> new Row(result.getString("review"), result.getString("review_hash")),
            draft.id());
    if (row == null || row.review() == null) {
      return null;
    }
    Stored stored = json.readValue(row.review(), Stored.class);
    int comparedWith = "open".equals(draft.status()) ? draft.currentVersion() : draft.baseVersion();
    return new AiReview(
        stored.findings(),
        stored.reviewer(),
        stored.requestedByName(),
        stored.reviewedAt(),
        hash(draft, comparedWith).equals(row.hash()));
  }

  private static void check(NewReview review) {
    if (review.revision() == null || review.comparedWith() == null) {
      throw new IllegalArgumentException("revision and comparedWith are required");
    }
    if (blankOrLong(review.reviewer(), NAME_LENGTH)) {
      throw new IllegalArgumentException(
          "reviewer is required, at most " + NAME_LENGTH + " characters");
    }
    if (review.findings() == null || review.findings().size() > FINDINGS) {
      throw new IllegalArgumentException("findings is a list of at most " + FINDINGS);
    }
    for (Finding finding : review.findings()) {
      if (finding == null
          || finding.kind() == null
          || !KINDS.contains(finding.kind())
          || blankOrLong(finding.message(), MESSAGE_LENGTH)
          || (finding.entity() != null && finding.entity().length() > NAME_LENGTH)) {
        throw new IllegalArgumentException(
            "A finding has a kind (removed, access, process, request or other), a message of at"
                + " most "
                + MESSAGE_LENGTH
                + " characters and optionally an entity");
      }
    }
  }

  private static boolean blankOrLong(String text, int length) {
    return text == null || text.isBlank() || text.length() > length;
  }

  private static String hash(ModelDraftService.Draft draft, int comparedWith) {
    String read =
        comparedWith + "\u0000" + (draft.request() == null ? "" : draft.request()) + "\u0000";
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256")
                  .digest((read + draft.content()).getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }
}
