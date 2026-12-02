// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.monitor.gateway;

import static org.assertj.core.api.Assertions.assertThat;

import HaUI.ImplSolution.dxos.monitor.config.MonitorProperties;
import HaUI.ImplSolution.dxos.monitor.config.MonitorProperties.Gateway;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

// A held-open stream must not read as a slow response, while a genuinely slow request still does.
class GatewayEventFilterTest {

  private static final double SEVEN_MINUTES = 420.0;

  private final GatewayEventFilter filter =
      new GatewayEventFilter(
          new MonitorProperties(
              null,
              new Gateway("key", 10, List.of("/inbox/stream"), 100),
              null,
              null,
              0,
              null,
              null));

  private java.util.Optional<GatewayEvent> classify(String uri) {
    return filter.classify(
        Map.of(
            "status",
            200,
            "remote_addr",
            "203.0.113.7",
            "uri",
            uri,
            "request_time",
            SEVEN_MINUTES));
  }

  @Test
  void inboxStreamIsNotSlow() {
    assertThat(classify("/api/v1/inbox/stream")).isEmpty();
  }

  @Test
  void otherSlowPathIsStillSlow() {
    assertThat(classify("/api/v1/data/report"))
        .get()
        .extracting(GatewayEvent::kind)
        .isEqualTo(GatewayEventKind.SLOW);
  }
}
