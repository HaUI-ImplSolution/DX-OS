// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { setTimeout as pause } from 'node:timers/promises';
import { readAnswer } from '../core/client.js';
import { ApiError } from '../errors.js';

// waitsMs are the pauses before a call that the service had no capacity for is made again.
export type LlmConfig = { baseUrl: URL; model: string; apiKey?: string; waitsMs?: number[] };

// Together they pass a limit by the minute; a service that asks for a longer pause is out of quota.
const WAITS_MS = [5000, 15000, 40000];
const LONGEST_WAIT_MS = 60000;

// Why a configured service cannot be used: one of the two settings is missing, or the address is not usable.
export type LlmProblem = 'incomplete' | 'address';

// An OpenAI-compatible chat service is configured by its address and a model name; the key is left out for a server
// that asks for none. Without a usable address and name the chat stays off and the rest of the service runs.
export function llmConfig(env: Record<string, string | undefined>,
    warn: (text: string, problem: LlmProblem) => void): LlmConfig | undefined {
  const address = env.AUTHORING_LLM_BASE_URL?.trim(), model = env.AUTHORING_LLM_MODEL?.trim();
  if (!address && !model) return undefined;
  const off = (problem: LlmProblem, text: string) => {
    warn(`WARNING: ${text}; the chat and the review of drafts are off.`, problem);
    return undefined;
  };
  if (!address || !model) return off('incomplete', 'set both AUTHORING_LLM_BASE_URL and AUTHORING_LLM_MODEL');
  let baseUrl: URL;
  try { baseUrl = new URL(address); }
  catch { return off('address', 'AUTHORING_LLM_BASE_URL is not an address'); }
  if (!['http:', 'https:'].includes(baseUrl.protocol) || baseUrl.username || baseUrl.password)
    return off('address', 'AUTHORING_LLM_BASE_URL must be an http or https address without a user name');
  const apiKey = env.AUTHORING_LLM_API_KEY?.trim();
  return { baseUrl, model, ...(apiKey ? { apiKey } : {}) };
}

export type ToolCall = { id: string; type: 'function'; function: { name: string; arguments?: unknown } };
export type Message = {
  role: 'system' | 'user' | 'assistant' | 'tool'; content: string | null; tool_calls?: ToolCall[]; tool_call_id?: string;
};
export type ToolSpec = { type: 'function'; function: { name: string; description: string; parameters: unknown } };
export type Llm = (messages: Message[], tools: ToolSpec[], signal: AbortSignal) => Promise<Message>;

const unreadable = () => new ApiError(502, 'ERR_LLM_RESPONSE', 'The language model service returned an invalid answer');

// Calls the chat completions of the service. A call is as tolerant as the servers differ: a tool call may lack an id,
// and fields this service does not know are sent back as they came.
export function llmClient(config: LlmConfig, log: (text: string) => void = console.error): Llm {
  const url = `${config.baseUrl.toString().replace(/\/$/, '')}/chat/completions`;
  let calls = 0;
  const waits = config.waitsMs ?? WAITS_MS;
  const post = async (body: string, signal: AbortSignal) => {
    try {
      const response = await fetch(url, { method: 'POST', redirect: 'error', signal, body,
        headers: { 'Content-Type': 'application/json',
          ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}) } });
      return { status: response.status, after: Number(response.headers.get('retry-after') ?? NaN) * 1000,
        text: await readAnswer(response) };
    } catch {
      signal.throwIfAborted();
      throw new ApiError(502, 'ERR_LLM_UNAVAILABLE', 'The language model service cannot be reached');
    }
  };
  return async (messages, tools, signal) => {
    const body = JSON.stringify({ model: config.model, messages, tools });
    let answer = await post(body, signal);
    for (const wait of waits) {
      if ((answer.status !== 429 && answer.status !== 503) || answer.after > LONGEST_WAIT_MS) break;
      const delay = answer.after >= 0 ? Math.max(answer.after, 1000) : wait;
      log(`The language model service answered ${answer.status}; asking again in ${Math.round(delay / 1000)} s.`);
      await pause(delay, undefined, { signal }).catch(() => signal.throwIfAborted());
      answer = await post(body, signal);
    }
    const { status, text } = answer;
    // Some services answer a bad key as a bad request.
    if (status === 401 || status === 403 || (status === 400 && /api[ _-]?key/i.test(text))) {
      log(`The language model service refused the key (HTTP ${status}).`);
      throw new ApiError(502, 'ERR_LLM_KEY', 'The language model service refused the key');
    }
    if (status !== 200) {
      log(`The language model service answered ${status}: ${text.slice(0, 500)}`);
      if (status === 429) throw new ApiError(429, 'ERR_LLM_BUSY', 'The language model service has no capacity now');
      if (status === 404) throw new ApiError(502, 'ERR_LLM_CONFIG', 'The language model service has no such address or model');
      if (status >= 500) throw new ApiError(502, 'ERR_LLM_UNAVAILABLE', 'The language model service is unavailable');
      throw new ApiError(502, 'ERR_LLM_REFUSED', `The language model service refused the request (HTTP ${status})`);
    }
    let message: { content?: unknown; tool_calls?: unknown } | undefined;
    try { message = (JSON.parse(text) as { choices?: { message?: typeof message }[] }).choices?.[0]?.message; }
    catch { throw unreadable(); }
    if (typeof message !== 'object' || message === null) throw unreadable();
    const content = typeof message.content === 'string' ? message.content : null;
    if (!Array.isArray(message.tool_calls) || message.tool_calls.length === 0) return { role: 'assistant', content };
    const asked = message.tool_calls.map((item: Partial<ToolCall>) => {
      if (typeof item?.function?.name !== 'string') throw unreadable();
      return { ...item, id: item.id || `call_${++calls}`, type: 'function' as const, function: item.function };
    });
    return { role: 'assistant', content, tool_calls: asked };
  };
}
