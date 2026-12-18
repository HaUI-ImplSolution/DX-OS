// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.trial;

import HaUI.ImplSolution.dxos.core.api.scheduling.JobLock;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

// Ends the trial runs whose time has passed, and those that a restart left behind.
@Component
public class TrialSweep {

  private final TrialService trials;
  private final JobLock lock;

  public TrialSweep(TrialService trials, JobLock lock) {
    this.trials = trials;
    this.lock = lock;
  }

  @EventListener(ApplicationReadyEvent.class)
  public void atStart() {
    lock.runIfFree("engine-trial-start", trials::closeAll);
  }

  @Scheduled(fixedDelayString = "${engine.trial.sweep-ms:60000}")
  public void run() {
    lock.runIfFree("engine-trial", trials::closeExpired);
  }
}
