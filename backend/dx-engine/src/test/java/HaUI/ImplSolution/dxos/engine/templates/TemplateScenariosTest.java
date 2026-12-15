// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.templates;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import HaUI.ImplSolution.dxos.engine.trial.ScenarioRunner;
import HaUI.ImplSolution.dxos.model.ModelParser;
import HaUI.ImplSolution.dxos.model.ScenarioParser;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

// The scenario kept beside a template reads and fits the template.
class TemplateScenariosTest {

  private static final Path TEMPLATES = Path.of("src/main/resources/templates");

  @Test
  void everyScenarioFitsItsTemplate() throws IOException {
    try (Stream<Path> files = Files.list(TEMPLATES.resolve("scenarios"))) {
      List<Path> scenarios = files.toList();
      assertTrue(!scenarios.isEmpty());
      for (Path file : scenarios) {
        String name = file.getFileName().toString().replace(".arazzo.yaml", "");
        var model =
            ModelParser.parse(
                Files.readString(TEMPLATES.resolve(name + ".yaml"), StandardCharsets.UTF_8));
        var scenario = ScenarioParser.parse(Files.readString(file, StandardCharsets.UTF_8));
        assertEquals(List.of(), ScenarioRunner.problems(model, scenario), name);
      }
    }
  }
}
