# Authentication: get a token and call the API

Your application calls the DX-OS API with a token that Keycloak issues.
This page says how to get the token, send it and handle it when it expires.
The examples use the order approval application `order_approval` and were run against a local install.

## Give the application a client

Each outside application has one client for each role, and a client holds exactly one role.

```bash
dxos connect <model> --role <ROLE>
```

The command gives the clients and writes `DXOS_BASE_URL`, `DXOS_<ROLE>_CLIENT_ID` and `DXOS_<ROLE>_CLIENT_SECRET` to the `.env` of the application.
Passing the variables to Docker Compose is in [Connect your application to DX-OS](../01_start/CONNECT_EN.md#step-1-give-the-application-a-machine-account).

> [!IMPORTANT]
> Keep `.env` out of Git.
> The secret of a client has the permissions of its role, like a password.

## Get a token

| | |
|---|---|
| Address | `<DXOS_BASE_URL>/realms/dxos/protocol/openid-connect/token` |
| Grant type | `client_credentials` |
| Answer | `access_token`, `expires_in` (300 seconds), `token_type` of `Bearer` |

> [!IMPORTANT]
> `DXOS_BASE_URL` must be the public address (`GATEWAY_PUBLIC_URL`); an application on the same machine can also use `localhost` and `host.docker.internal`.
> The gateway answers `401` to a token obtained through another address.

> [!TIP]
> A token lives for 300 seconds.
> Get a new one when it is about to expire, or when you get `401`, and call again.

> [!NOTE]
> The role and unit are read from the token, so changing the role of a client takes effect after about 5 minutes at most.

## Call the API

- Send the token in the header `Authorization: Bearer <token>`.
- Creating a record and actions should carry an `Idempotency-Key` so that sending again does not create a second record (see [The data API](./DATA_EN.md#the-key-against-duplicates)).

```bash tab="curl"
TOKEN=$(curl -s "$DXOS_BASE_URL/realms/dxos/protocol/openid-connect/token" \
  -d grant_type=client_credentials \
  -d client_id="$DXOS_REQUESTER_CLIENT_ID" \
  --data-urlencode client_secret="$DXOS_REQUESTER_CLIENT_SECRET" | jq -r .access_token)

curl -s -X POST "$DXOS_BASE_URL/api/v1/data/order_approval/order_request" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: don-0001" \
  -H "Content-Type: application/json" \
  -d '{"title": "Mua 10 màn hình", "amount": 50000000}'
```

```python tab="Python"
import os
import requests

BASE = os.environ["DXOS_BASE_URL"]


def token(role):
    response = requests.post(
        f"{BASE}/realms/dxos/protocol/openid-connect/token",
        data={
            "grant_type": "client_credentials",
            "client_id": os.environ[f"DXOS_{role}_CLIENT_ID"],
            "client_secret": os.environ[f"DXOS_{role}_CLIENT_SECRET"],
        },
    )
    response.raise_for_status()
    return response.json()["access_token"]


response = requests.post(
    f"{BASE}/api/v1/data/order_approval/order_request",
    headers={"Authorization": f"Bearer {token('REQUESTER')}", "Idempotency-Key": os.environ["KEY"]},
    json={"title": "Mua 10 màn hình", "amount": 50000000},
)
print(response.status_code, response.json()["data"]["id"])
```

```javascript tab="Node.js"
const base = process.env.DXOS_BASE_URL;

async function token(role) {
  const response = await fetch(`${base}/realms/dxos/protocol/openid-connect/token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env[`DXOS_${role}_CLIENT_ID`],
      client_secret: process.env[`DXOS_${role}_CLIENT_SECRET`],
    }),
  });
  if (!response.ok) throw new Error(`token: ${response.status}`);
  return (await response.json()).access_token;
}

const response = await fetch(`${base}/api/v1/data/order_approval/order_request`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${await token("REQUESTER")}`,
    "Idempotency-Key": process.env.KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ title: "Mua 10 màn hình", amount: 50000000 }),
});
console.log(response.status, (await response.json()).data.id);
```

```java tab="Java"
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

public class Create {
    static final String BASE = System.getenv("DXOS_BASE_URL");
    static final HttpClient HTTP = HttpClient.newHttpClient();

    static String field(String json, String name) {
        var found = Pattern.compile("\"" + name + "\"\\s*:\\s*\"?([^\",}]+)").matcher(json);
        if (!found.find()) throw new IllegalStateException(name + " is not in " + json);
        return found.group(1);
    }

    static String token(String role) throws Exception {
        var form = "grant_type=client_credentials"
            + "&client_id=" + URLEncoder.encode(System.getenv("DXOS_" + role + "_CLIENT_ID"), StandardCharsets.UTF_8)
            + "&client_secret=" + URLEncoder.encode(System.getenv("DXOS_" + role + "_CLIENT_SECRET"), StandardCharsets.UTF_8);
        var request = HttpRequest.newBuilder(URI.create(BASE + "/realms/dxos/protocol/openid-connect/token"))
            .header("Content-Type", "application/x-www-form-urlencoded")
            .POST(HttpRequest.BodyPublishers.ofString(form)).build();
        return field(HTTP.send(request, HttpResponse.BodyHandlers.ofString()).body(), "access_token");
    }

    public static void main(String[] args) throws Exception {
        var request = HttpRequest.newBuilder(URI.create(BASE + "/api/v1/data/order_approval/order_request"))
            .header("Authorization", "Bearer " + token("REQUESTER"))
            .header("Idempotency-Key", System.getenv("KEY"))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString("{\"title\": \"Mua 10 màn hình\", \"amount\": 50000000}")).build();
        var response = HTTP.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println(response.statusCode() + " " + field(response.body(), "id"));
    }
}
```

```php tab="PHP"
<?php
$base = getenv("DXOS_BASE_URL");

function call($url, $headers, $body) {
    $curl = curl_init($url);
    curl_setopt_array($curl, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => $headers, CURLOPT_RETURNTRANSFER => true]);
    $text = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    return [$status, json_decode($text, true)];
}

function token($role) {
    global $base;
    [$status, $json] = call("$base/realms/dxos/protocol/openid-connect/token", [], http_build_query([
        "grant_type" => "client_credentials",
        "client_id" => getenv("DXOS_{$role}_CLIENT_ID"),
        "client_secret" => getenv("DXOS_{$role}_CLIENT_SECRET"),
    ]));
    return $json["access_token"];
}

[$status, $json] = call("$base/api/v1/data/order_approval/order_request", [
    "Authorization: Bearer " . token("REQUESTER"),
    "Idempotency-Key: " . getenv("KEY"),
    "Content-Type: application/json",
], json_encode(["title" => "Mua 10 màn hình", "amount" => 50000000]));
echo $status, " ", $json["data"]["id"], "\n";
```

About the examples above:

- Python, Node.js, Java 21 and PHP read `DXOS_*` from the environment.
- `KEY` is a new key for each run.
- Each example prints `200` and the id of the record just created.

## When the call fails

| Sign | Means |
|---|---|
| `401` | No token or a wrong token |
| `403` | A valid token whose role may not do the thing |

Every error code is in [Error codes and rate limits](./ERRORS_EN.md).

## Read next

- [Connect your application](../01_start/CONNECT_EN.md): from install to the first call, and how to run the application in Docker.
- [API](./API_EN.md): the paths.
- [Writing extensions](./EXTENSIONS_EN.md): an interface on another domain signs in with OIDC.
