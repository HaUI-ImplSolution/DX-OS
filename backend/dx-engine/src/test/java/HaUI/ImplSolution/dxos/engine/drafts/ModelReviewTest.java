// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.drafts;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;
import static org.assertj.core.api.Assertions.tuple;

import HaUI.ImplSolution.dxos.model.Model;
import HaUI.ImplSolution.dxos.model.ModelParser;
import java.util.List;
import org.junit.jupiter.api.Test;

// What the review of a draft reads from the parsed files: the facts of the new one and what it no
// longer declares.
class ModelReviewTest {

  private static final Model BEFORE =
      ModelParser.parse(
          """
          format: 1
          name: stock
          roles:
            - name: CLERK
            - name: KEEPER
            - name: AUDITOR
          entities:
            item:
              label: Item
              fields:
                title: {type: text, label: Title, required: true}
                note: {type: text, label: Note}
                place: {type: text, label: Place}
              access: {CLERK: all, KEEPER: read, AUDITOR: read}
            shelf:
              label: Shelf
              fields:
                title: {type: text, required: true}
              access: {CLERK: all}
          """);

  private static final Model AFTER =
      ModelParser.parse(
          """
          format: 1
          name: stock
          roles:
            - name: CLERK
            - name: KEEPER
          entities:
            item:
              label: Item
              fields:
                title: {type: text, label: Title, required: true}
                location: {type: text, label: Location, renamed_from: place}
              access: {CLERK: own}
          """);

  @Test
  void listsWhatTheNewFileNoLongerDeclares() {
    assertThat(Removal.between(BEFORE, AFTER))
        .containsExactlyInAnyOrder(
            new Removal(Removal.Kind.ROLE, null, "AUDITOR", "", false),
            new Removal(Removal.Kind.FIELD, "item", "note", "Note", true),
            new Removal(Removal.Kind.ACCESS, "item", "KEEPER", null, false),
            new Removal(Removal.Kind.ENTITY, "shelf", "shelf", "Shelf", true));
  }

  @Test
  void aFileComparedWithItselfRemovesNothing() {
    assertThat(Removal.between(BEFORE, BEFORE)).isEmpty();
  }

  @Test
  void readsTheFieldsAndTheAccessOfEveryEntity() {
    ModelFacts facts = ModelFacts.of(AFTER);

    assertThat(facts.roles()).extracting(Model.Role::name).containsExactly("CLERK", "KEEPER");
    ModelFacts.EntityFacts item = facts.entities().get(0);
    assertThat(item.access()).containsExactly(entry("CLERK", "own"));
    assertThat(item.fields())
        .extracting(ModelFacts.FieldFacts::name, ModelFacts.FieldFacts::type)
        .containsExactly(tuple("title", "text"), tuple("location", "text"));
    assertThat(item.workingDays()).isFalse();
    assertThat(item.fields().get(0).options()).isEqualTo(List.of());
  }
}
