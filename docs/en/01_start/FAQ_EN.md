# Frequently asked questions

Each question below points to the page that has the answer; this page does not copy the content of those pages.

## Install and run

- `dxos start` was interrupted, `/console` returns 404, it is not clear which service is broken, or `dxos apply` was refused: see [Quick start, When it fails](./QUICKSTART_EN.md#when-it-fails).
- The other cases: [handling incidents](../../04_operate/OPERATIONS.md#ứng-phó-sự-cố).

## Connect an application

- What my application must change to connect: [Connect your application to DX-OS](./CONNECT_EN.md).
- The container cannot reach DX-OS, or signing in says `401` or "Invalid client credentials": [Connect your application, When it fails](./CONNECT_EN.md#when-it-fails).
- How long a token lives and how to get it again: [Authentication](../03_integrate/AUTH_EN.md#get-a-token).
- Using the sign-in that your existing software already has: [Integrating your application](../03_integrate/README_EN.md#connecting-to-your-existing-users-and-identity-system).

## Calling the API

- The API call says `400`, `401`, `403`, `409` or `429`: [Error codes and rate limits](../03_integrate/ERRORS_EN.md).
- What if a request is sent twice: [Data API, The key against duplicates](../03_integrate/DATA_EN.md#the-key-against-duplicates).
- Filtering, searching, sorting and paging a list: [Data API](../03_integrate/DATA_EN.md).

## Knowing a record has changed

- How to know a record has just changed: [Receiving webhooks](../03_integrate/WEBHOOK_EN.md).
- A webhook sometimes arrives twice, or the receiver was down and missed messages: [DX-OS reports to outside systems](../03_integrate/INTEGRATIONS_EN.md#event-webhooks).
