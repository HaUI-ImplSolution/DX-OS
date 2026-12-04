// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import { pathToFileURL } from 'node:url';
import { ApiError } from './errors.js';
import { identityVerifier } from './auth/identity.js';
import { TokenExchange } from './auth/exchange.js';
import { CoreClient } from './core/client.js';

export type Services = { verify: ReturnType<typeof identityVerifier>; exchange: TokenExchange; core: CoreClient };

export async function createServer({ verify, exchange, core }: Services) {
  const app = Fastify({ bodyLimit: 1048576, requestTimeout: 60000, logger: false });
  await app.register(swagger, { openapi: {
    info: { title: 'DX-OS Model Authoring API', version: '2.1.2',
      description: 'Authors model files with an AI on behalf of an administrator. It keeps no data; drafts live in the core.' },
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
    security: [{ bearerAuth: [] }],
  } });
  app.setErrorHandler((error, _request, reply) => {
    const known = error instanceof ApiError;
    const status = known ? error.status : typeof error === 'object' && error !== null && 'statusCode' in error
      && typeof error.statusCode === 'number' && error.statusCode >= 400 && error.statusCode < 500 ? error.statusCode : 500;
    return reply.code(status).send({ success: false,
      errorCode: known ? error.errorCode : status < 500 ? 'ERR_INVALID_REQUEST' : 'ERR_INTERNAL',
      message: known ? error.message : status < 500 ? 'Invalid request' : 'The request could not be completed',
      data: known ? error.data ?? null : null });
  });
  app.get('/health', { schema: { hide: true } }, async () => ({ status: 'UP' }));
  app.get('/authoring-api/v1/features', { schema: {
    summary: 'Whether model authoring runs; ready is false until the identity service client is set up', security: [],
  } }, async () => ({ enabled: true, ready: exchange.ready() }));
  app.get('/authoring-api/v1/openapi.json', { schema: { summary: 'This document' } }, async request => {
    await verify(request.headers.authorization);
    return app.swagger();
  });
  app.get('/authoring-api/v1/me', { schema: {
    summary: 'The caller, checked all the way to the core',
    description: 'Exchanges the token and lists the applied models with it. source is console or agent; models is their count.',
  } }, async request => {
    const caller = await verify(request.headers.authorization);
    const models = await core.as(caller).call<unknown[]>('GET', '/models');
    return { success: true, message: 'OK', data: { subject: caller.subject, source: caller.source, models: models.length } };
  });
  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const required = (name: string) => {
    const value = process.env[name];
    if (!value) throw new Error(`Missing configuration: ${name}`);
    return value;
  };
  const issuer = required('AUTHORING_OIDC_ISSUER');
  const jwksUrl = new URL(required('AUTHORING_OIDC_JWKS_URL'));
  const clientId = required('AUTHORING_CLIENT_ID');
  const verify = identityVerifier({ issuer, jwksUrl, audience: clientId,
    consoleClient: required('AUTHORING_CONSOLE_CLIENT'), agentClient: required('AUTHORING_AGENT_CLIENT') });
  const exchange = new TokenExchange({ issuer, jwksUrl, clientId, tokenUrl: new URL(required('AUTHORING_OIDC_TOKEN_URL')),
    secretFile: required('AUTHORING_CLIENT_SECRET_FILE'), coreAudience: required('AUTHORING_CORE_AUDIENCE') });
  const app = await createServer({ verify, exchange, core: new CoreClient(new URL(required('AUTHORING_CORE_URL')), exchange) });
  const port = Number(required('AUTHORING_PORT'));
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid authoring port');
  for (const signal of ['SIGTERM', 'SIGINT'] as const) process.once(signal, () => { void app.close(); });
  await app.listen({ host: required('AUTHORING_HOST'), port });
}
