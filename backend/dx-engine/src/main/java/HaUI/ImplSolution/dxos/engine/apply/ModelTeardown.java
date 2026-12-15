// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.apply;

import HaUI.ImplSolution.dxos.engine.files.AttachmentCleaner;
import HaUI.ImplSolution.dxos.engine.process.ProcessDeployer;
import HaUI.ImplSolution.dxos.model.Model;
import java.util.ArrayList;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;

// What takes a model out of the database and the workflow engine; each action can run again.
// Removing a model and ending a trial run both use it.
public final class ModelTeardown {

  public record Action(String kind, String target, Runnable run) {}

  private final JdbcTemplate jdbc;
  private final ProcessDeployer processes;
  private final AttachmentCleaner attachments;

  public ModelTeardown(
      JdbcTemplate jdbc, ProcessDeployer processes, AttachmentCleaner attachments) {
    this.jdbc = jdbc;
    this.processes = processes;
    this.attachments = attachments;
  }

  // The process, the files of each entity and the schema, in the order that is safe to repeat.
  public List<Action> actions(Model model) {
    String name = model.name();
    List<Action> actions = new ArrayList<>();
    actions.add(new Action("UNDEPLOY_PROCESS", name, () -> processes.undeploy(name)));
    for (Model.Entity entity : model.entities().values()) {
      actions.add(
          new Action(
              "DROP_FILES", entity.name(), () -> attachments.purgeEntity(name, entity.name())));
    }
    return actions;
  }

  public Action dropSchema(String schema) {
    return new Action(
        "DROP_SCHEMA", schema, () -> jdbc.execute(DdlGenerator.dropSchemaCascade(schema)));
  }

  public Action dropSchema(Model model) {
    return dropSchema(model.schema());
  }
}
