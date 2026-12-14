# For developers

This page takes someone who connects their own software to DX-OS from the install to calling the API and receiving events.
The sidebar of this area holds only the pages needed for that.

## Getting started

1. [Install and run DX-OS](/docs/tai-lieu/bat-dau-nhanh), then apply a model.
2. [Write the model file](/docs/tai-lieu/viet-mo-hinh) that describes your records, permissions and workflow.
3. [Give the application a machine account](/docs/tai-lieu/noi-ung-dung) and pass the variables to Docker Compose.
4. Call the API with the token of that account; the [table of paths](/docs/tai-lieu/api) and the OpenAPI of the model are at `GET /api/v1/meta/models/<model>/openapi`.

## Choosing how to connect

[Integrating your application](/docs/tai-lieu/tich-hop-ung-dung) compares the ways: call the API, receive webhooks, block an action, your own interface, load existing data, devices over MQTT.
[Writing extensions](/docs/tai-lieu/mo-rong) goes deeper into a separate service that calls the API, a webhook receiver and an outside interface.

## Webhooks and events

[DX-OS reports to outside systems](/docs/tai-lieu/tich-hop) covers how to declare a webhook target, the signature, retries, catching up by `eventId`, the tamper-evident history and the data lake.
A reporting tool connects to read-only data in [Connecting a reporting tool](/docs/tai-lieu/bao-cao).

## Users and identity

If your old software already has users, see [Connecting to your existing users and identity system](/docs/tai-lieu/tich-hop-ung-dung#nối-với-người-dùng-và-hệ-định-danh-sẵn-có): a machine account, a DX-OS account for each person, or an outside provider through Keycloak.

## Quick try

`dxos demo` applies the one-stop student services model and creates sample accounts and records, so you can try the API before writing a model.

## Common errors

`401` means the token has expired, `403` that the client is not of the right role, `409` that the record is not in a state that allows the action or that the `Idempotency-Key` was used for other content.
The full table is in [Connect your application to DX-OS](/docs/tai-lieu/noi-ung-dung#gặp-lỗi) and [Call the data and the workflow](/docs/tai-lieu/mo-rong#3-gọi-dữ-liệu-và-quy-trình).
