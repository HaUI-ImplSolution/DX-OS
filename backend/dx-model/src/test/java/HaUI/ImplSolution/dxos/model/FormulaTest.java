// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.util.Map;
import org.junit.jupiter.api.Test;

class FormulaTest {

  private static FieldType typeOf(String name) {
    return switch (name) {
      case "qty", "price" -> FieldType.NUMBER;
      case "starts", "ends" -> FieldType.DATE;
      default -> null;
    };
  }

  private static BigDecimal run(String text, Map<String, Object> record) {
    return Formula.parse(text, FormulaTest::typeOf).evaluate(record);
  }

  @Test
  void worksOutArithmeticAndRoundsHalfUp() {
    Map<String, Object> record = Map.of("qty", 3, "price", "2.505");
    assertEquals(new BigDecimal("7.515"), run("qty * price", record));
    assertEquals(new BigDecimal("7.52"), run("round(qty * price, 2)", record));
    assertEquals(new BigDecimal("-4.5"), run("-(qty + 1.5)", record));
  }

  @Test
  void countsTheDaysBetweenTwoDates() {
    assertEquals(
        new BigDecimal("4"),
        run("ends - starts", Map.of("starts", "2026-12-01", "ends", "2026-12-05")));
  }

  @Test
  void aRecordWithoutAValueOrDividingByZeroHasNoResult() {
    assertNull(run("qty * price", Map.of("qty", 3)));
    assertNull(run("qty / price", Map.of("qty", 3, "price", 0)));
  }

  @Test
  void refusesAnUnknownFieldADateResultAndAnUnreadableFormula() {
    assertThrows(IllegalArgumentException.class, () -> run("qty * ghost", Map.of()));
    assertThrows(IllegalArgumentException.class, () -> run("starts", Map.of()));
    assertThrows(IllegalArgumentException.class, () -> run("qty +", Map.of()));
  }
}
