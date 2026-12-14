# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
FROM node:24.23.0-alpine@sha256:c20202e30389495313c0525dea9595a486ff2b09dda6bdf40bf95706e2498a54 AS builder
WORKDIR /app
COPY authoring/package.json authoring/package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY authoring/tsconfig.json ./
COPY authoring/src ./src
COPY authoring/scripts ./scripts
COPY authoring/licenses ./licenses
RUN npm run build && npm prune --omit=dev --ignore-scripts --no-audit --no-fund \
    && node scripts/bundled.mjs check . \
    && node scripts/bundled.mjs prune . \
    && node scripts/third-party-licenses.mjs . third-party-licenses.txt

FROM node:24.23.0-alpine@sha256:c20202e30389495313c0525dea9595a486ff2b09dda6bdf40bf95706e2498a54 AS runtime
RUN rm -rf /usr/local/lib/node_modules /opt/yarn-v1.22.22 \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/third-party-licenses.txt /licenses/THIRD-PARTY-LICENSES.txt
COPY authoring/licenses/LICENSE authoring/licenses/NOTICE authoring/licenses/SOURCES.txt /licenses/
# The guide of the model format that the tools hand to an AI.
COPY --chmod=0444 docs/02_build/MODEL.md ./guide/MODEL.md
RUN chmod 0755 ./guide

# One flat layer, so the removed npm, corepack and yarn files are not left in a lower layer.
FROM scratch
LABEL org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.source="https://github.com/HaUI-ImplSolution/DX-OS"
COPY --from=runtime / /
ENV PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin NODE_VERSION=24.23.0
WORKDIR /app
USER node
ENTRYPOINT ["node"]
CMD ["dist/server.js"]
