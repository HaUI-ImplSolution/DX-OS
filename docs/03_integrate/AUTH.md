# Xác thực: lấy token và gọi API

Ứng dụng của bạn gọi API của DX-OS bằng một token do Keycloak cấp.
Trang này nói cách lấy token, gửi nó đi và xử lý khi nó hết hạn.
Các ví dụ dùng ứng dụng duyệt đơn `order_approval` và đã chạy được với bản cài trên máy.

## Cấp client cho ứng dụng

Mỗi ứng dụng ngoài có một client cho mỗi vai, và một client chỉ giữ đúng một vai.

```bash
dxos connect <mô hình> --role <VAI>
```

Lệnh cấp client và ghi `DXOS_BASE_URL`, `DXOS_<VAI>_CLIENT_ID`, `DXOS_<VAI>_CLIENT_SECRET` vào `.env` của ứng dụng.
Cách đưa biến vào Docker Compose ở [Nối ứng dụng vào DX-OS](../01_start/CONNECT.md#bước-1-cấp-tài-khoản-máy-cho-ứng-dụng).

> [!IMPORTANT]
> Giữ `.env` ngoài Git.
> Secret của client có quyền của vai đó, giống một mật khẩu.

## Lấy token

| | |
|---|---|
| Địa chỉ | `<DXOS_BASE_URL>/realms/dxos/protocol/openid-connect/token` |
| Kiểu cấp | `client_credentials` |
| Phản hồi | `access_token`, `expires_in` (300 giây), `token_type` là `Bearer` |

> [!IMPORTANT]
> `DXOS_BASE_URL` phải là địa chỉ công khai (`GATEWAY_PUBLIC_URL`); ứng dụng cùng máy dùng được cả `localhost` và `host.docker.internal`.
> Token lấy qua địa chỉ khác bị gateway trả `401`.

> [!TIP]
> Token sống 300 giây.
> Lấy token mới khi sắp hết hạn, hoặc khi nhận `401`, rồi gọi lại.

> [!NOTE]
> Vai và đơn vị đọc từ token, nên đổi vai của client có hiệu lực sau tối đa khoảng 5 phút.

## Gọi API

- Gửi token trong header `Authorization: Bearer <token>`.
- Tạo hồ sơ và hành động nên kèm `Idempotency-Key` để gửi lại không tạo hồ sơ thứ hai (xem [API dữ liệu](./DATA.md#khóa-chống-gửi-trùng)).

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

Về các ví dụ trên:

- Python, Node.js, Java 21 và PHP đọc `DXOS_*` từ môi trường.
- `KEY` là một khóa mới cho mỗi lần chạy.
- Mỗi ví dụ in `200` và mã của hồ sơ vừa tạo.

## Khi lời gọi lỗi

| Dấu hiệu | Nghĩa là |
|---|---|
| `401` | Không có token hoặc token sai |
| `403` | Token đúng nhưng vai không được làm việc đó |

Mọi mã lỗi ở [Mã lỗi và giới hạn tốc độ](./ERRORS.md).

## Đọc tiếp

- [Nối ứng dụng vào DX-OS](../01_start/CONNECT.md): từ cài đặt đến lần gọi đầu tiên, và cách chạy ứng dụng trong Docker.
- [API](./API.md): các đường dẫn.
- [Viết phần mở rộng](./EXTENSIONS.md): giao diện ở tên miền khác đăng nhập bằng OIDC.
