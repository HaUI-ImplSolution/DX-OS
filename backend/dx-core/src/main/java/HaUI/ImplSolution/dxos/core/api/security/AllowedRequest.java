// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.core.api.security;

// One request a restricted client may make: an HTTP method and a Spring path pattern such as
// /api/v1/tickets/{id}.
public record AllowedRequest(String method, String pathPattern) {

  public static AllowedRequest get(String pathPattern) {
    return new AllowedRequest("GET", pathPattern);
  }

  public static AllowedRequest post(String pathPattern) {
    return new AllowedRequest("POST", pathPattern);
  }

  public static AllowedRequest put(String pathPattern) {
    return new AllowedRequest("PUT", pathPattern);
  }
}
