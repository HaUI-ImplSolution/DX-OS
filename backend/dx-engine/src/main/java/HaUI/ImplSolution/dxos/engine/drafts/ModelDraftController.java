// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.drafts;

import HaUI.ImplSolution.dxos.core.api.dto.ApiResponse;
import HaUI.ImplSolution.dxos.core.api.dto.PageResponse;
import HaUI.ImplSolution.dxos.core.api.user.UserContext;
import HaUI.ImplSolution.dxos.engine.apply.ApplyService;
import HaUI.ImplSolution.dxos.engine.apply.ModelDiff;
import HaUI.ImplSolution.dxos.engine.drafts.ModelDraftService.ChangedDraft;
import HaUI.ImplSolution.dxos.engine.drafts.ModelDraftService.Draft;
import HaUI.ImplSolution.dxos.engine.drafts.ModelDraftService.NewDraft;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/model-drafts")
@PreAuthorize("hasRole('ADMIN')")
@Tag(
    name = "Model drafts",
    description = "Model files saved to be looked at before they are applied; ADMIN only")
public class ModelDraftController {

  private final ModelDraftService service;
  private final ModelReviewService reviews;
  private final DraftAiReviewService aiReviews;
  private final UserContext user;

  public ModelDraftController(
      ModelDraftService service,
      ModelReviewService reviews,
      DraftAiReviewService aiReviews,
      UserContext user) {
    this.service = service;
    this.reviews = reviews;
    this.aiReviews = aiReviews;
    this.user = user;
  }

  @GetMapping
  @Operation(
      summary = "List the drafts, newest first, without their content",
      description =
          "status is open, applied or discarded, model is the name of a model and search is"
              + " a draft number, with or without #, or a part of a model name; all are"
              + " optional. size is 1 to 100. currentVersion is the version the model runs, 0 when"
              + " it does not; stale is true for an open draft written on another version.")
  public ApiResponse<PageResponse<Draft>> list(
      @RequestParam(required = false) String status,
      @RequestParam(required = false) String model,
      @RequestParam(required = false) String search,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size) {
    return ApiResponse.success(service.list(status, model, search, page, size));
  }

  @GetMapping("/{id}")
  @Operation(summary = "A draft with its content", description = "404 when there is no such draft.")
  public ApiResponse<Draft> get(@PathVariable long id) {
    return ApiResponse.success(service.get(id));
  }

  @GetMapping("/{id}/review")
  @Operation(
      summary = "What a person looks at before applying a draft",
      description =
          "content is the file with its template merged in; facts are the roles, units, entities,"
              + " fields and access it declares, and processes the steps, who takes them and the"
              + " deadlines. previous is the version compared with, in the same form: the one that"
              + " runs now for an open draft, the one the draft was written on for a closed draft,"
              + " null when there is none; removed is what it declares and the draft no longer"
              + " does. plan is what applying an open draft would do; it is null and problems says"
              + " why when no plan can be made. facts is null for a file that is no longer accepted."
              + " aiReview holds the warnings kept by PUT /{id}/ai-review, null when there are"
              + " none; current is false once the file, the request or the version compared with"
              + " is another one. Nothing of the model changes. 404 when there is no such draft.")
  public ApiResponse<ModelReviewService.Review> review(@PathVariable long id) {
    return ApiResponse.success(reviews.review(id));
  }

  @PostMapping
  @Operation(
      summary = "Save a model file as a draft",
      description =
          "content is the model file, which may extend a template; source is console (default) or"
              + " agent; request is what was asked for, at most 4000 characters; base is the version"
              + " of the model the file was written on, left out for the version that runs now. A"
              + " file the reader refuses answers 400 with every problem by line and column and is"
              + " not saved. Nothing of the model changes.")
  public ApiResponse<Draft> create(@RequestBody NewDraft draft) {
    return ApiResponse.success(service.create(draft, actor()));
  }

  @PutMapping("/{id}")
  @Operation(
      summary = "Change an open draft",
      description =
          "revision is the revision that was read; request and base left out keep what the draft"
              + " has. The content is checked as on saving and stays the same model. 409 with"
              + " data.reason DRAFT_CLOSED, DRAFT_CHANGED or DRAFT_BUSY.")
  public ApiResponse<Draft> update(@PathVariable long id, @RequestBody ChangedDraft change) {
    return ApiResponse.success(service.update(id, change, actor()));
  }

  @PutMapping("/{id}/ai-review")
  @Operation(
      summary = "Keep the warnings a language model gave on an open draft",
      description =
          "The core calls no language model; it keeps what is reported. revision is the revision"
              + " of the draft that was read, comparedWith the version of the model it was read"
              + " against, 0 for none, and reviewer the name of the language model. findings is a"
              + " list of at most 30, each with a kind (removed, access, process, request or"
              + " other), a message and optionally an entity. The draft is not changed and applying"
              + " it does not depend on them. 409 with data.reason DRAFT_CLOSED, DRAFT_CHANGED or"
              + " DRAFT_BUSY.")
  public ApiResponse<DraftAiReviewService.AiReview> keepAiReview(
      @PathVariable long id, @RequestBody DraftAiReviewService.NewReview review) {
    return ApiResponse.success(aiReviews.save(id, review, actor()));
  }

  @DeleteMapping("/{id}")
  @Operation(
      summary = "Discard an open draft",
      description =
          "The draft is kept as discarded. 409 with data.reason DRAFT_CLOSED or DRAFT_BUSY.")
  public ApiResponse<Draft> discard(@PathVariable long id) {
    return ApiResponse.success(service.discard(id, actor()));
  }

  @PostMapping("/{id}/apply")
  @Operation(
      summary = "Apply a draft",
      description =
          "Applies the content as POST /api/v1/models/apply does, with the version the draft was"
              + " written on as base and accept with the level of the plan (SAFE by default)."
              + " revision is the revision that was read, so what is applied is what was looked at."
              + " 409 with data.reason DRAFT_CLOSED, DRAFT_CHANGED, DRAFT_STALE or DRAFT_BUSY, and"
              + " 409 for every reason an apply is refused; the draft then stays open.")
  public ApiResponse<ApplyService.Applied> apply(
      @PathVariable long id,
      @RequestParam int revision,
      @RequestParam(required = false) ModelDiff.Level accept) {
    return ApiResponse.success(service.apply(id, revision, accept, actor()));
  }

  private ApplyService.Actor actor() {
    return new ApplyService.Actor(user.currentUserId(), user.currentFullName());
  }
}
