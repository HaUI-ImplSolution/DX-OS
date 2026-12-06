// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.core.api.security;

import java.util.List;

// Limits what a token issued to one Keycloak client (the "azp" claim) may call: only the listed
// requests, whatever roles the account holds. The roles are still checked on those requests.
public interface ClientAllowListPolicy {

  String clientId();

  List<AllowedRequest> allowedRequests();
}
