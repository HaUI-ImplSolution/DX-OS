// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { ApiError } from '../errors.js';

// Posts a form to the identity service over the internal network, naming the public host: with a dynamic hostname
// Keycloak takes the issuer from it. fetch does not allow the Host header.
export async function postForm(endpoint: URL, publicUrl: URL, params: Record<string, string>):
    Promise<{ status: number; body: string }> {
  const body = new URLSearchParams(params).toString();
  try {
    return await new Promise((resolve, reject) => {
      const request = (endpoint.protocol === 'https:' ? httpsRequest : httpRequest)(endpoint, {
        method: 'POST', signal: AbortSignal.timeout(10000), headers: {
          Host: publicUrl.host, 'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(body),
          'X-Forwarded-Host': publicUrl.host, 'X-Forwarded-Proto': publicUrl.protocol.slice(0, -1),
          'X-Forwarded-Port': publicUrl.port || (publicUrl.protocol === 'https:' ? '443' : '80'),
        },
      }, incoming => {
        const chunks: Buffer[] = []; let size = 0;
        incoming.on('data', chunk => {
          size += chunk.length;
          if (size > 65536) request.destroy(new Error('Answer too large'));
          else chunks.push(chunk);
        });
        incoming.on('error', reject);
        incoming.on('end', () => resolve({ status: incoming.statusCode ?? 502, body: Buffer.concat(chunks).toString('utf8') }));
      });
      request.on('error', reject);
      request.end(body);
    });
  } catch {
    throw new ApiError(503, 'ERR_IDENTITY_UNAVAILABLE', 'The identity service is unavailable');
  }
}
