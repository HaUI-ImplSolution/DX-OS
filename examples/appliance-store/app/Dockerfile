# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
# The store has no npm package: Node.js runs the four modules as they are.
FROM node:24.23.0-alpine@sha256:c20202e30389495313c0525dea9595a486ff2b09dda6bdf40bf95706e2498a54
WORKDIR /srv
COPY app ./app
COPY catalog ./catalog
RUN mkdir /data && chown node:node /data
ENV APP_DB=/data/store.sqlite APP_CATALOG=/srv/catalog/products.tsv
USER node
WORKDIR /srv/app
CMD ["node", "--disable-warning=ExperimentalWarning", "server.mjs"]
