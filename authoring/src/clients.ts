// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0

// The two clients of the identity service that model authoring adds. Neither gets every role of a person: each
// carries only the ADMIN realm role, which the synchronization maps to it.
const managed = { 'dxos.authoring.managed': 'true' };

const mapper = (name: string, type: string, config: Record<string, string>) =>
  ({ name, protocol: 'openid-connect', protocolMapper: type, consentRequired: false, config });

const audience = (name: string, value: string) => mapper(name, 'oidc-audience-mapper',
  { 'included.custom.audience': value, 'id.token.claim': 'false', 'access.token.claim': 'true' });

const client = (clientId: string, name: string) => ({ clientId, name, protocol: 'openid-connect', enabled: true,
  bearerOnly: false, fullScopeAllowed: false, implicitFlowEnabled: false, directAccessGrantsEnabled: false,
  serviceAccountsEnabled: false });

// The confidential client of the service: it only exchanges a token for one meant for the core.
export const serviceClient = (clientId: string, secret: string) => ({
  ...client(clientId, 'DX-OS model authoring'),
  publicClient: false, standardFlowEnabled: false, secret,
  attributes: { ...managed, 'standard.token.exchange.enabled': 'true' },
  defaultClientScopes: ['basic', 'acr', 'profile', 'email', 'roles'], optionalClientScopes: [],
  protocolMappers: [audience('dxos-api-audience', 'dxos-api')],
});

// The web app calls model authoring too, so its token also names the service. This mapper is added to its client.
export const webAudience = (service: string) => audience('dxos-authoring-audience', service);

// The public client an agent signs in with, through the browser of the person and back to a port of their machine
// (an agent may add an identifier of its own after /callback/), or to one of the further addresses the operator names
// for agents that cannot use that port. The person confirms the connection, because any program of the machine can
// start this sign-in. Its token is meant for model authoring only, and its session ends after the given days without use.
export const agentClient = (service: string, callbackPort: number, idleDays: number, redirectUris: string[] = []) => ({
  ...client('dxos-agent', 'DX-OS agent'),
  publicClient: true, standardFlowEnabled: true, consentRequired: true,
  redirectUris: [
    ...['localhost', '127.0.0.1'].flatMap(host => [`http://${host}:${callbackPort}/callback`, `http://${host}:${callbackPort}/callback/*`]),
    ...redirectUris,
  ],
  webOrigins: [],
  attributes: { ...managed, 'pkce.code.challenge.method': 'S256',
    'display.on.consent.screen': 'true',
    'consent.screen.text': 'Read the models and save drafts of them for you. It cannot apply a draft.',
    'client.offline.session.idle.timeout': String(idleDays * 86400) },
  defaultClientScopes: ['basic', 'acr', 'profile', 'email', 'roles', 'offline_access'], optionalClientScopes: [],
  protocolMappers: [audience('dxos-authoring-audience', service)],
});
