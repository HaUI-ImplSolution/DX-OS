// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { turnLimit } from '../dist/chat/limit.js';
import { llmConfig } from '../dist/chat/llm.js';
import { listen, stack } from './stack.mjs';

const FILE = 'format: 1\nname: leave\n';

const asks = (name, args) => ({ choices: [{ message: { role: 'assistant', content: null,
  tool_calls: [{ id: name, type: 'function', function: { name, arguments: JSON.stringify(args) } }] } }] });
const says = content => ({ choices: [{ message: { role: 'assistant', content } }] });

// A language model that answers from a script; the last line of the script repeats.
async function model(t, script) {
  const received = [];
  const url = await listen(t, (request, body) => {
    received.push({ url: request.url, key: request.headers.authorization, ...JSON.parse(body) });
    const next = script.length > 1 ? script.shift() : script[0];
    return Array.isArray(next) ? next : [200, next];
  });
  return { received,
    chat: { baseUrl: new URL('/v1', url), model: 'test-model', apiKey: 'synthetic-key', perHour: 60, waitsMs: [5, 5] } };
}

// A core that knows the running models and keeps what is saved.
function core({ running = [], invalid = 0 } = {}) {
  const saved = [];
  let refused = invalid;
  const answer = (request, body) => {
    const ok = data => [200, { success: true, data }];
    if (request.url === '/api/v1/models') return ok(running.map(name => ({ model: name, version: 1 })));
    if (request.url.endsWith('/versions')) return ok([{ version: 1 }]);
    if (request.url.endsWith('/versions/1')) return ok({ model: running[0], version: 1, content: FILE });
    if (request.url === '/api/v1/models/plan') return refused-- > 0
      ? [400, { success: false, errorCode: 'ERR_MODEL_INVALID', message: 'Problems', data: ['line 2: unknown key'] }]
      : ok({ level: 'SAFE' });
    if (request.method === 'GET' && request.url === '/api/v1/model-drafts/4')
      return ok({ id: 4, revision: 2, model: 'leave', status: 'open' });
    saved.push(JSON.parse(body));
    return ok({ id: 7, revision: 1, model: 'leave', status: 'open', ...saved.at(-1) });
  };
  return { saved, answer };
}

async function chat(t, script, options = {}) {
  const llm = await model(t, script), kept = core(options);
  const service = await stack(t, { chat: llm.chat, core: kept.answer });
  const turn = async (body, token = {}) => {
    const response = await service.app.inject({ method: 'POST', url: '/authoring-api/v1/chat', payload: body,
      headers: { authorization: `Bearer ${await service.sign({ client: 'dxos-web', ...token })}` } });
    const events = response.statusCode === 200
      ? response.payload.trim().split('\n').map(line => JSON.parse(line)) : [];
    return { response, events, last: events.at(-1) };
  };
  return { ...service, turn, received: llm.received, saved: kept.saved };
}

const asked = (content, more = {}) => ({ messages: [{ role: 'user', content }], ...more });
const toolAnswers = request => request.messages.filter(item => item.role === 'tool').map(item => JSON.parse(item.content));

test('a described model is checked, corrected and saved as a draft of the console', async t => {
  const { turn, received, saved } = await chat(t, [asks('check_model', { content: FILE }),
    asks('check_model', { content: FILE }), asks('save_draft', { content: FILE, request: 'other words' }),
    says('<think>done</think>## **Saved**.')], { invalid: 1 });
  const { events, last } = await turn(asked('a leave request'));
  assert.deepEqual(events.map(event => event.tool ?? event.type), ['check_model', 'check_model', 'save_draft', 'done']);
  assert.deepEqual(last, { type: 'done', reply: 'Saved.', draft: { id: 7, revision: 1, model: 'leave' } });
  assert.deepEqual(saved, [{ content: FILE, request: 'a leave request', source: 'console' }]);
  assert.equal(received[0].url, '/v1/chat/completions');
  assert.equal(received[0].key, 'Bearer synthetic-key');
  assert.equal(received[0].model, 'test-model');
  assert.ok(received[0].messages[0].content.includes('# Guide of the model format'));
  assert.ok(!received[0].tools.some(tool => /read_spec|apply|discard/.test(tool.function.name)));
  assert.deepEqual(toolAnswers(received[1])[0], { valid: false, problems: ['line 2: unknown key'] });
});

test('a running model is changed only from its file, and a draft of the conversation is not doubled', async t => {
  const running = await chat(t, [asks('save_draft', { content: FILE }), asks('read_model', { model: 'leave' }),
    asks('save_draft', { content: FILE }), says('Saved.')], { running: ['leave'] });
  assert.equal((await running.turn(asked('add a step'))).last.draft.id, 7);
  assert.equal(toolAnswers(running.received[1])[0].errorCode, 'ERR_READ_FIRST');
  assert.equal(running.saved.length, 1);
  const held = await chat(t, [asks('save_draft', { content: FILE }), says('Which step?')]);
  assert.deepEqual((await held.turn(asked('change it', { draft: 4 }))).last, { type: 'done', reply: 'Which step?', draft: null });
  assert.equal(toolAnswers(held.received[1])[0].errorCode, 'ERR_DRAFT_EXISTS');
  assert.equal(held.saved.length, 0);
});

test('a draft of other work is changed only when the person names it', async t => {
  const change = asks('update_draft', { id: 4, revision: 2, content: FILE });
  const other = await chat(t, [change, says('Saved nothing.')]);
  await other.turn(asked('a leave request, number #41'));
  assert.equal(toolAnswers(other.received[1])[0].errorCode, 'ERR_OTHER_DRAFT');
  assert.equal(other.saved.length, 0);
  const named = await chat(t, [change, says('Saved.')]);
  assert.equal((await named.turn(asked('change draft #4'))).last.draft.id, 7);
  const held = await chat(t, [change, says('Saved.')]);
  assert.equal((await held.turn(asked('add a step', { draft: 4 }))).last.draft.id, 7);
});

test('a file pasted into the answer is asked to be saved instead', async t => {
  const { turn, saved } = await chat(t, [says(`Here:\n\`\`\`yaml\n${FILE}\`\`\``), asks('save_draft', { content: FILE }),
    says('Saved.')]);
  assert.equal((await turn(asked('a leave request'))).last.reply, 'Saved.');
  assert.equal(saved.length, 1);
});

test('a language model that fails, refuses the key or never gets a valid file saves nothing', async t => {
  for (const [script, options, code] of [
    [[[401, { error: 'bad key' }]], {}, 'ERR_LLM_KEY'],
    [[[400, { error: { message: 'Please pass a valid API key' } }]], {}, 'ERR_LLM_KEY'],
    [[[400, { error: { message: 'the context is too long' } }]], {}, 'ERR_LLM_REFUSED'],
    [[[500, {}]], {}, 'ERR_LLM_UNAVAILABLE'],
    [[[200, { choices: [] }]], {}, 'ERR_LLM_RESPONSE'],
    [[asks('check_model', { content: FILE })], { invalid: 100 }, 'ERR_AUTHORING_GAVE_UP'],
    [[asks('list_models', {})], {}, 'ERR_AUTHORING_GAVE_UP'],
  ]) {
    const { turn, saved } = await chat(t, script, options);
    const { last } = await turn(asked('a leave request'));
    assert.deepEqual([last.type, last.errorCode, last.draft], ['error', code, null], code);
    assert.equal(saved.length, 0);
  }
});

test('a call the service has no capacity for is made again, a few times', async t => {
  const once = await chat(t, [[429, {}], [503, {}], says('Which records?')]);
  assert.equal((await once.turn(asked('x'))).last.type, 'done');
  assert.equal(once.received.length, 3);
  const spent = await chat(t, [[429, {}]]);
  assert.equal((await spent.turn(asked('x'))).last.errorCode, 'ERR_LLM_BUSY');
  assert.equal(spent.received.length, 3);
});

test('a turn ends before the token of the caller does', async t => {
  const { turn } = await chat(t, [[200, new Promise(() => {})]]);
  assert.equal((await turn(asked('a leave request'), { expiry: '7s' })).last.errorCode, 'ERR_LLM_TIMEOUT');
});

test('only an administrator in the web app chats, a limited number of turns an hour', async t => {
  const { turn, received, app, sign } = await chat(t, [says('Which records?')]);
  assert.equal((await turn(asked('x'), { client: 'dxos-agent' })).response.statusCode, 403);
  assert.equal((await turn(asked('x'), { roles: ['STAFF'] })).response.statusCode, 403);
  assert.equal((await turn({ messages: [{ role: 'system', content: 'x' }] })).response.statusCode, 400);
  assert.equal((await turn({ messages: [{ role: 'assistant', content: 'x' }] })).response.statusCode, 400);
  for (const messages of [Array.from({ length: 61 }, () => ({ role: 'user', content: 'x' })),
    [{ role: 'user', content: 'x'.repeat(20001) }]])
    assert.equal((await turn({ messages })).response.json().errorCode, 'ERR_CHAT_TOO_LONG');
  assert.equal(received.length, 0);
  for (let count = 0; count < 60; count++) assert.equal((await turn(asked('x'))).last.type, 'done');
  assert.equal((await turn(asked('x'))).response.json().errorCode, 'ERR_CHAT_LIMIT');
  const take = turnLimit(1, () => 0);
  const end = take('one');
  assert.throws(() => take('one'), { errorCode: 'ERR_CHAT_BUSY' });
  end();
  assert.throws(() => take('one'), { errorCode: 'ERR_CHAT_LIMIT' });
  take('another');
  const status = await app.inject({ url: '/authoring-api/v1/chat',
    headers: { authorization: `Bearer ${await sign({ client: 'dxos-web' })}` } });
  assert.equal(status.json().data.model, 'test-model');
  assert.ok(!status.payload.includes('synthetic-key'));
});

test('without a language model the chat is off and the rest runs', async t => {
  const warnings = [];
  const warn = (text, problem) => warnings.push(problem);
  assert.equal(llmConfig({}, warn), undefined);
  assert.equal(warnings.length, 0);
  for (const env of [{ AUTHORING_LLM_BASE_URL: 'http://model:8080/v1' }, { AUTHORING_LLM_MODEL: 'x' },
    { AUTHORING_LLM_BASE_URL: 'nonsense', AUTHORING_LLM_MODEL: 'x' }]) assert.equal(llmConfig(env, warn), undefined);
  assert.deepEqual(warnings, ['incomplete', 'incomplete', 'address']);
  assert.deepEqual(Object.keys(llmConfig({ AUTHORING_LLM_BASE_URL: 'http://model:8080/v1', AUTHORING_LLM_MODEL: 'x',
    AUTHORING_LLM_API_KEY: ' ' }, warn)), ['baseUrl', 'model']);
  const { app, sign } = await stack(t);
  const headers = { authorization: `Bearer ${await sign({ client: 'dxos-web' })}` };
  assert.deepEqual((await app.inject({ url: '/authoring-api/v1/chat', headers })).json().data,
    { enabled: false, service: null, model: null, keySet: false, hourlyLimit: null, problem: null });
  const posted = await app.inject({ method: 'POST', url: '/authoring-api/v1/chat', headers, payload: asked('x') });
  assert.equal(posted.json().errorCode, 'ERR_CHAT_OFF');
  const reviewed = await app.inject({ method: 'POST', url: '/authoring-api/v1/drafts/1/review', headers, payload: {} });
  assert.equal(reviewed.json().errorCode, 'ERR_CHAT_OFF');
});

test('a test of the connection offers a tool and answers at once what is wrong', async t => {
  const { app, sign, received } = await chat(t, [says('OK'), [401, {}], [503, {}]]);
  const headers = { authorization: `Bearer ${await sign({ client: 'dxos-web' })}` };
  const status = (await app.inject({ url: '/authoring-api/v1/chat', headers })).json().data;
  assert.deepEqual([status.keySet, status.hourlyLimit, status.problem], [true, 60, null]);
  const probe = async () => JSON.parse((await app.inject({ method: 'POST', url: '/authoring-api/v1/chat/test', headers }))
    .payload.trim().split('\n').at(-1));
  assert.deepEqual(await probe(), { type: 'done' });
  assert.equal(received[0].tools.length, 1);
  assert.equal((await probe()).errorCode, 'ERR_LLM_KEY');
  assert.equal((await probe()).errorCode, 'ERR_LLM_UNAVAILABLE');
  assert.equal(received.length, 3);
});
