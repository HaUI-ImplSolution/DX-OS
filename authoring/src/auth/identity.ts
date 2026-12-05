// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { ApiError } from '../errors.js';

// source names where a draft saved for this caller comes from; expiresAt is when the token stops working, in seconds.
export type Caller = { subject: string; client: string; source: 'console' | 'agent'; token: string; expiresAt: number };

export type IdentityConfig = {
  issuer: string; audience: string; jwksUrl: URL; consoleClient: string; agentClient: string;
};

// Accepts a token that is meant for this service, was issued to the web app or to the agent client, and belongs to an
// administrator. The core checks the role again on every call.
export function identityVerifier(config: IdentityConfig) {
  const jwks = createRemoteJWKSet(config.jwksUrl, { timeoutDuration: 5000 });
  return async (authorization: string | undefined): Promise<Caller> => {
    if (!authorization?.startsWith('Bearer ') || authorization.length > 16384)
      throw new ApiError(401, 'ERR_UNAUTHORIZED', 'Authentication required');
    const token = authorization.slice(7);
    let subject: string, client: unknown, roles: unknown, expiresAt: number;
    try {
      const { payload } = await jwtVerify(token, jwks, { issuer: config.issuer, audience: config.audience,
        algorithms: ['RS256'], requiredClaims: ['sub', 'exp', 'iat', 'azp'] });
      if (!payload.sub || payload.sub.length > 255) throw new Error('Invalid subject');
      subject = payload.sub;
      client = payload.azp;
      expiresAt = payload.exp!;
      roles = (payload.realm_access as { roles?: unknown } | undefined)?.roles;
    } catch {
      throw new ApiError(401, 'ERR_UNAUTHORIZED', 'The session is invalid or expired');
    }
    if (client !== config.consoleClient && client !== config.agentClient)
      throw new ApiError(403, 'ERR_FORBIDDEN', 'This client may not use model authoring');
    if (!Array.isArray(roles) || !roles.includes('ADMIN'))
      throw new ApiError(403, 'ERR_FORBIDDEN', 'Model authoring needs the ADMIN role');
    return { subject, client, source: client === config.consoleClient ? 'console' : 'agent', token, expiresAt };
  };
}
