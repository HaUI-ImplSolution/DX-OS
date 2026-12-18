// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.config;

import HaUI.ImplSolution.dxos.core.api.security.AllowedRequest;
import HaUI.ImplSolution.dxos.core.api.security.ClientAllowListPolicy;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

// What the model authoring service may call for the signed-in person: reading and checking model
// files, saving, changing and reading the review of drafts, and keeping the warnings of a language
// model on them. Applying a model or a draft, discarding a draft, records and accounts are not on
// the list.
@Component
public final class AuthoringClientPolicy implements ClientAllowListPolicy {

  private static final List<AllowedRequest> ALLOWED =
      List.of(
          AllowedRequest.get("/api/v1/models"),
          AllowedRequest.get("/api/v1/models/schema"),
          AllowedRequest.get("/api/v1/models/families"),
          AllowedRequest.get("/api/v1/models/templates"),
          AllowedRequest.get("/api/v1/models/{model}/versions"),
          AllowedRequest.get("/api/v1/models/{model}/versions/{version}"),
          AllowedRequest.post("/api/v1/models/plan"),
          AllowedRequest.post("/api/v1/models/merge"),
          AllowedRequest.post("/api/v1/models/diagram"),
          AllowedRequest.get("/api/v1/model-drafts"),
          AllowedRequest.get("/api/v1/model-drafts/{id}"),
          AllowedRequest.post("/api/v1/model-drafts"),
          AllowedRequest.get("/api/v1/model-drafts/{id}/review"),
          AllowedRequest.put("/api/v1/model-drafts/{id}"),
          AllowedRequest.put("/api/v1/model-drafts/{id}/ai-review"),
          AllowedRequest.post("/api/v1/model-drafts/{id}/scenario/run"));

  private final String clientId;

  public AuthoringClientPolicy(@Value("${security.authoring.client-id}") String clientId) {
    if (clientId.isBlank()) {
      throw new IllegalStateException("security.authoring.client-id must name a client");
    }
    this.clientId = clientId;
  }

  @Override
  public String clientId() {
    return clientId;
  }

  @Override
  public List<AllowedRequest> allowedRequests() {
    return ALLOWED;
  }
}
