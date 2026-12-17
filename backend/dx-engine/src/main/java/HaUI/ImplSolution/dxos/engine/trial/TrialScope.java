// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.trial;

import java.util.Set;

// The role a call of a trial run plays: set around one call, read by TrialUserContext.
public final class TrialScope {

  public record Scope(String model, String role, String person, Set<String> units) {}

  private static final ThreadLocal<Scope> CURRENT = new ThreadLocal<>();

  private TrialScope() {}

  public static Scope current() {
    return CURRENT.get();
  }

  public static <T> T as(Scope scope, java.util.function.Supplier<T> call) {
    Scope before = CURRENT.get();
    CURRENT.set(scope);
    try {
      return call.get();
    } finally {
      if (before == null) {
        CURRENT.remove();
      } else {
        CURRENT.set(before);
      }
    }
  }
}
