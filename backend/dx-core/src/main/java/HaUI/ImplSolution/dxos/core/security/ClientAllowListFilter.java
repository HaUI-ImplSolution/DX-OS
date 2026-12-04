// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.core.security;

import HaUI.ImplSolution.dxos.core.api.security.ClientAllowListPolicy;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.server.PathContainer;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.pattern.PathPattern;
import org.springframework.web.util.pattern.PathPatternParser;

// Refuses every request of a client with an allow list that is not on it. Added to the security
// chain directly, so it always runs after authentication.
public class ClientAllowListFilter extends OncePerRequestFilter {

  private record Allowed(String method, PathPattern pattern) {}

  private final Map<String, List<Allowed>> clients;
  private final AccessDeniedHandler accessDeniedHandler;

  public ClientAllowListFilter(
      List<ClientAllowListPolicy> policies, AccessDeniedHandler accessDeniedHandler) {
    PathPatternParser parser = new PathPatternParser();
    this.clients =
        policies.stream()
            .collect(
                Collectors.toMap(
                    ClientAllowListPolicy::clientId,
                    policy ->
                        policy.allowedRequests().stream()
                            .map(
                                request ->
                                    new Allowed(
                                        request.method(), parser.parse(request.pathPattern())))
                            .toList(),
                    (first, second) -> {
                      List<Allowed> both = new ArrayList<>(first);
                      both.addAll(second);
                      return both;
                    }));
    this.accessDeniedHandler = accessDeniedHandler;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication instanceof JwtAuthenticationToken token && isRejected(token, request)) {
      accessDeniedHandler.handle(
          request, response, new AccessDeniedException("This client may not make this request"));
      return;
    }
    filterChain.doFilter(request, response);
  }

  private boolean isRejected(JwtAuthenticationToken token, HttpServletRequest request) {
    String client = token.getToken().getClaimAsString("azp");
    if (client == null || !clients.containsKey(client)) {
      return false;
    }
    PathContainer path = PathContainer.parsePath(request.getRequestURI());
    return clients.get(client).stream()
        .noneMatch(
            allowed ->
                allowed.method().equals(request.getMethod()) && allowed.pattern().matches(path));
  }
}
