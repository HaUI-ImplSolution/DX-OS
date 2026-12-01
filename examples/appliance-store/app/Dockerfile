# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
# The store has no npm package: Node.js runs the four modules as they are.
FROM node:24.22.3-alpine@sha256:116b800c3754b440ee0aa3ed2f20f5bf3d99a554bfd9adeea09ea8017f6e85f5
WORKDIR /srv
COPY app ./app
COPY catalog ./catalog
RUN mkdir /data && chown node:node /data
ENV APP_DB=/data/store.sqlite APP_CATALOG=/srv/catalog/products.tsv
USER node
WORKDIR /srv/app
CMD ["node", "--disable-warning=ExperimentalWarning", "server.mjs"]
