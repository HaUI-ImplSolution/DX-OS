// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.drafts;

import HaUI.ImplSolution.dxos.core.api.exception.InvalidStateException;
import HaUI.ImplSolution.dxos.engine.apply.ApplyService;
import HaUI.ImplSolution.dxos.engine.apply.TemplateResolver;
import HaUI.ImplSolution.dxos.engine.catalog.ProcessDiagramService;
import HaUI.ImplSolution.dxos.model.Model;
import HaUI.ImplSolution.dxos.model.ModelException;
import HaUI.ImplSolution.dxos.model.ModelParser;
import java.util.ArrayList;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

// Everything a person looks at before applying a draft, read by the core from the parsed files.
// Nothing of the model changes.
@Service
public class ModelReviewService {

  // The version a draft is compared with, read the same way as the draft.
  public record Version(
      int version,
      String content,
      ModelFacts facts,
      List<ProcessDiagramService.ProcessView> processes) {}

  // content is the draft as it would be stored, with its template merged in. facts is null when the
  // file is no longer accepted. previous is the version that runs now for an open draft and the one
  // the draft was written on for a closed draft, null when there is none; removed is what it
  // declares and the draft does not. plan is what applying an open draft would do, null when none
  // can be made, and problems says why. aiReview holds the warnings of a language model, null when
  // none was asked.
  public record Review(
      ModelDraftService.Draft draft,
      String content,
      ModelFacts facts,
      List<ProcessDiagramService.ProcessView> processes,
      ApplyService.Plan plan,
      Version previous,
      List<Removal> removed,
      List<String> problems,
      DraftAiReviewService.AiReview aiReview) {}

  private final ModelDraftService drafts;
  private final DraftAiReviewService aiReviews;
  private final ApplyService models;
  private final ProcessDiagramService diagrams;
  private final JdbcTemplate jdbc;

  public ModelReviewService(
      ModelDraftService drafts,
      DraftAiReviewService aiReviews,
      ApplyService models,
      ProcessDiagramService diagrams,
      JdbcTemplate jdbc) {
    this.drafts = drafts;
    this.aiReviews = aiReviews;
    this.models = models;
    this.diagrams = diagrams;
    this.jdbc = jdbc;
  }

  public Review review(long id) {
    ModelDraftService.Draft draft = drafts.get(id);
    List<String> problems = new ArrayList<>();
    TemplateResolver.Parsed file;
    try {
      file = models.parse(draft.content());
    } catch (ModelException e) {
      e.problems().forEach(problem -> problems.add(problem.toString()));
      return new Review(
          draft,
          draft.content(),
          null,
          List.of(),
          null,
          null,
          List.of(),
          problems,
          aiReviews.of(draft));
    }
    Model model = file.model();
    boolean open = "open".equals(draft.status());
    Version previous = null;
    List<Removal> removed = List.of();
    ApplyService.Plan plan = null;
    try {
      Stored stored = stored(draft.model(), open ? draft.currentVersion() : draft.baseVersion());
      if (stored != null) {
        Model before = ModelParser.parseStored(stored.content()).model();
        previous =
            new Version(
                stored.version(),
                stored.content(),
                ModelFacts.of(before),
                diagrams.processes(before));
        removed = Removal.between(before, model);
      }
      if (open) {
        plan = models.plan(draft.content());
      }
    } catch (ModelException e) {
      e.problems().forEach(problem -> problems.add(problem.toString()));
    } catch (InvalidStateException e) {
      problems.add(e.getMessage());
    }
    return new Review(
        draft,
        file.content(),
        ModelFacts.of(model),
        diagrams.processes(model),
        plan,
        previous,
        removed,
        problems,
        aiReviews.of(draft));
  }

  private record Stored(int version, String content) {}

  private Stored stored(String model, int version) {
    return jdbc
        .query(
            "SELECT version, content FROM engine.model_version WHERE model = ? AND version = ?",
            (row, index) -> new Stored(row.getInt("version"), row.getString("content")),
            model,
            version)
        .stream()
        .findFirst()
        .orElse(null);
  }
}
