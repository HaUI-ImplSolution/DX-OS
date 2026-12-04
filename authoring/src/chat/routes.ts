// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs';
import { PassThrough } from 'node:stream';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { Caller, identityVerifier } from '../auth/identity.js';
import type { CoreClient } from '../core/client.js';
import { ApiError } from '../errors.js';
import type { Tool } from '../tools/authoring.js';
import { llmClient, type LlmConfig } from './llm.js';
import { turnLimit } from './limit.js';
import { author, type DraftRef, type History } from './loop.js';

export type ChatConfig = LlmConfig & { perHour: number };

// The longest turn; the token of the caller may end it earlier, because every call to the core needs it.
const TURN_MS = 600000;
const PING_MS = 15000;
const HISTORY_LENGTH = 100000;
const MESSAGES = 60;
const MESSAGE_LENGTH = 20000;

type Body = { messages: History[]; draft?: number };

type Services = {
  chat: ChatConfig | undefined; verify: ReturnType<typeof identityVerifier>; core: CoreClient; tools: Tool[];
  guideFile: string;
};

// The chat of the console. A turn is answered as lines of JSON: step for every tool the language model uses, ping while
// it works, then done with the reply and the draft, or error. The service keeps no conversation.
export function chatRoutes(app: FastifyInstance, { chat, verify, core, tools, guideFile }: Services) {
  const callers = new WeakMap<FastifyRequest, Caller>();
  // Only the web app: an agent brings its own language model and does not use the one of the installation.
  const signedIn = async (request: FastifyRequest) => {
    const caller = await verify(request.headers.authorization);
    if (caller.source !== 'console') throw new ApiError(403, 'ERR_FORBIDDEN', 'The chat is for the web app');
    callers.set(request, caller);
  };

  app.get('/authoring-api/v1/chat', { preValidation: signedIn, schema: {
    summary: 'Whether a language model is configured, and which service receives the conversation',
  } }, async () => ({ success: true, message: 'OK', data: chat
    ? { enabled: true, service: chat.baseUrl.host, model: chat.model }
    : { enabled: false, service: null, model: null } }));

  const llm = chat && llmClient(chat);
  const limit = turnLimit(chat?.perHour ?? 1);
  const running = new Set<AbortController>();
  app.addHook('preClose', async () => { for (const turn of running) turn.abort('closed'); });

  app.post('/authoring-api/v1/chat', { preValidation: signedIn, schema: {
    summary: 'One turn of authoring by conversation',
    description: 'messages is the whole conversation, ending with the person; draft is the draft it works on. The answer '
      + 'is application/x-ndjson with one event a line: step, ping, then done or error.',
    body: { type: 'object', required: ['messages'], additionalProperties: false, properties: {
      messages: { type: 'array', minItems: 1, items: { type: 'object', required: ['role', 'content'],
        additionalProperties: false, properties: { role: { type: 'string', enum: ['user', 'assistant'] },
          content: { type: 'string', minLength: 1 } } } },
      draft: { type: 'integer', minimum: 1 },
    } },
  } }, async (request, reply) => {
    if (!llm) throw new ApiError(503, 'ERR_CHAT_OFF', 'No language model is configured');
    const caller = callers.get(request)!;
    const { messages, draft } = request.body as Body;
    if (messages.at(-1)!.role !== 'user') throw new ApiError(400, 'ERR_INVALID_REQUEST', 'The last message must be of the person');
    if (messages.length > MESSAGES || messages.some(item => item.content.length > MESSAGE_LENGTH)
        || messages.reduce((total, item) => total + item.content.length, 0) > HISTORY_LENGTH)
      throw new ApiError(413, 'ERR_CHAT_TOO_LONG', 'The conversation is too long; start a new one');
    const done = limit(caller.subject);
    const session = core.as(caller);
    try {
      // A session or a core that cannot serve the turn is answered before the stream starts.
      await session.call('GET', '/models');
    } catch (error) {
      done();
      throw error;
    }
    const turn = new AbortController();
    running.add(turn);
    const stream = new PassThrough();
    const send = (event: Record<string, unknown>) => { if (!stream.writableEnded && !stream.destroyed) stream.write(`${JSON.stringify(event)}\n`); };
    const deadline = setTimeout(() => turn.abort('timeout'),
      Math.max(0, Math.min(TURN_MS, caller.expiresAt * 1000 - Date.now() - 5000)));
    const ping = setInterval(() => send({ type: 'ping' }), PING_MS);
    reply.raw.once('close', () => turn.abort('closed'));
    // The browser may have left while the session was checked.
    if (request.raw.socket.destroyed) turn.abort('closed');
    let saved: DraftRef | null = null;
    void author({ llm, tools, core: session, guide: readFileSync(guideFile, 'utf8'), history: messages, draft,
      signal: turn.signal, onStep: tool => send({ type: 'step', tool }), onDraft: item => { saved = item; },
    }).then(result => send({ type: 'done', ...result }), (error: unknown) => {
      if (turn.signal.reason === 'timeout') {
        send({ type: 'error', errorCode: 'ERR_LLM_TIMEOUT', message: 'The language model did not finish in time', draft: saved });
      } else if (error instanceof ApiError) {
        send({ type: 'error', errorCode: error.errorCode, message: error.message, data: error.data ?? null, draft: saved });
      } else if (!turn.signal.aborted) {
        console.error(error);
        send({ type: 'error', errorCode: 'ERR_INTERNAL', message: 'The request could not be completed', draft: saved });
      }
    }).finally(() => {
      clearTimeout(deadline);
      clearInterval(ping);
      running.delete(turn);
      done();
      stream.end();
    });
    return reply.header('content-type', 'application/x-ndjson; charset=utf-8').header('cache-control', 'no-store')
      .header('x-accel-buffering', 'no').send(stream);
  });
}
