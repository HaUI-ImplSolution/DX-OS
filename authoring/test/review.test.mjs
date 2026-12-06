// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { listen, stack } from './stack.mjs';

const reports = findings => ({ choices: [{ message: { role: 'assistant', content: null, tool_calls: [{ id: 'r',
  type: 'function', function: { name: 'report_findings', arguments: JSON.stringify({ findings }) } }] } }] });
const says = content => ({ choices: [{ message: { role: 'assistant', content } }] });

async function review(t, script, { status = 'open' } = {}) {
  const received = [], kept = [];
  const url = await listen(t, (request, body) => {
    received.push(JSON.parse(body));
    return [200, script.length > 1 ? script.shift() : script[0]];
  });
  const service = await stack(t, { chat: { baseUrl: new URL('/v1', url), model: 'test-model', perHour: 60 },
    core: (request, body) => {
      if (request.method === 'GET') return [200, { success: true, data: {
        draft: { revision: 3, status, request: 'add a note' }, content: 'name: leave\n# draft',
        previous: { version: 2, content: 'name: leave\n# running' }, removed: [{ kind: 'STATE', name: 'checked' }],
        plan: { changes: [] }, problems: [] } }];
      kept.push({ url: request.url, ...JSON.parse(body) });
      return [200, { success: true, data: { current: true } }];
    } });
  const ask = async (client = 'dxos-web') => service.app.inject({ method: 'POST',
    url: '/authoring-api/v1/drafts/9/review', payload: { language: 'en' },
    headers: { authorization: `Bearer ${await service.sign({ client })}` } });
  const last = response => JSON.parse(response.payload.trim().split('\n').at(-1));
  return { ask, last, received, kept };
}

test('a draft is read by a model of its own and the warnings are kept with what was read', async t => {
  const { ask, last, received, kept } = await review(t, [says('Looks fine.'),
    reports([{ kind: 'process', entity: 'request', message: ' A step is gone. ' }, { kind: 'odd', message: 'Other \\"one\\".' }])]);
  assert.deepEqual(last(await ask()), { type: 'done', review: { current: true } });
  assert.deepEqual(kept, [{ url: '/api/v1/model-drafts/9/ai-review', revision: 3, comparedWith: 2, reviewer: 'test-model',
    findings: [{ kind: 'process', entity: 'request', message: 'A step is gone.' },
      { kind: 'other', entity: null, message: 'Other "one".' }] }]);
  assert.deepEqual(received[0].tools.map(tool => tool.function.name), ['report_findings']);
  assert.equal(received[0].messages.length, 2);
  for (const part of ['add a note', '# running', '# draft', 'checked', 'in\nEnglish'])
    assert.ok(received[0].messages.some(message => message.content.includes(part)), part);
});

test('no report, a closed draft and an agent keep nothing', async t => {
  const silent = await review(t, [reports([{ kind: 'other' }])]);
  assert.equal(silent.last(await silent.ask()).errorCode, 'ERR_LLM_RESPONSE');
  const closed = await review(t, [reports([])], { status: 'applied' });
  assert.equal((await closed.ask()).json().errorCode, 'ERR_INVALID_STATE');
  assert.equal((await closed.ask('dxos-agent')).statusCode, 403);
  assert.equal(silent.kept.length + closed.kept.length + closed.received.length, 0);
});
