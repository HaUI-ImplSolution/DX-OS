// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.config;

import static org.assertj.core.api.Assertions.assertThat;

import HaUI.ImplSolution.dxos.core.api.security.AllowedRequest;
import HaUI.ImplSolution.dxos.engine.agents.AgentSessionController;
import HaUI.ImplSolution.dxos.engine.apply.ModelController;
import HaUI.ImplSolution.dxos.engine.catalog.CatalogController;
import HaUI.ImplSolution.dxos.engine.drafts.ModelDraftController;
import HaUI.ImplSolution.dxos.engine.trial.TrialController;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.web.bind.annotation.RequestMapping;

class AuthoringClientPolicyTest {

  private static List<String> endpoints(Class<?> controller) {
    RequestMapping shared =
        AnnotatedElementUtils.findMergedAnnotation(controller, RequestMapping.class);
    String base = shared == null ? "" : shared.value()[0];
    List<String> endpoints = new ArrayList<>();
    for (Method method : controller.getDeclaredMethods()) {
      RequestMapping mapping =
          AnnotatedElementUtils.findMergedAnnotation(method, RequestMapping.class);
      if (mapping != null) {
        String path = mapping.path().length == 0 ? "" : mapping.path()[0];
        endpoints.add(mapping.method()[0] + " " + base + path);
      }
    }
    return endpoints;
  }

  // A new endpoint of the model controllers stays closed to the authoring service until it is
  // added to the policy.
  @Test
  void theListNamesNoEndpointThatChangesAModel() {
    List<String> allowed =
        new AuthoringClientPolicy("helper")
            .allowedRequests().stream()
                .map((AllowedRequest request) -> request.method() + " " + request.pathPattern())
                .toList();
    List<String> existing =
        Stream.of(
                ModelController.class,
                CatalogController.class,
                ModelDraftController.class,
                AgentSessionController.class,
                TrialController.class)
            .flatMap(controller -> endpoints(controller).stream())
            .toList();

    assertThat(existing).containsAll(allowed);
    assertThat(existing.stream().filter(endpoint -> !allowed.contains(endpoint)))
        .contains(
            "POST /api/v1/models/apply",
            "POST /api/v1/model-drafts/{id}/apply",
            "DELETE /api/v1/model-drafts/{id}",
            "POST /api/v1/models/{model}/rollback",
            "POST /api/v1/models/{model}/resume",
            "POST /api/v1/models/{model}/abandon",
            "GET /api/v1/models/{model}/data-catalog",
            "GET /api/v1/agent-sessions",
            "DELETE /api/v1/agent-sessions",
            "DELETE /api/v1/agent-sessions/{id}");
  }
}
