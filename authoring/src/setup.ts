// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { chmodSync, chownSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { isAbsolute, join } from 'node:path';

// Prepares, as root and before the service starts, the secret of its client in the identity service. A secret that
// exists is kept.
const [command, directory] = process.argv.slice(2);
if (command !== 'prepare' || !directory || !isAbsolute(directory) || directory === '/') {
  console.error('usage: node dist/setup.js prepare <absolute directory>');
  process.exit(2);
}
const owner = 1000;
const secrets = join(directory, 'private');
mkdirSync(secrets, { recursive: true });
const secret = join(secrets, 'client.secret');
if (!existsSync(secret)) writeFileSync(secret, randomBytes(32).toString('base64url') + '\n', { flag: 'wx', mode: 0o600 });
chownSync(secrets, owner, owner);
chmodSync(secrets, 0o700);
chownSync(secret, owner, owner);
chmodSync(secret, 0o600);
console.log('The client secret of model authoring is in place.');
