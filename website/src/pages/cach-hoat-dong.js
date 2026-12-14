// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import {Band, PageHero, Section, SitePage, Steps, Tiles, useText} from '../components/Site';
import {how} from '../components/Site/content';

export default function How() {
  const t = useText(how);
  return (
    <SitePage title={t.meta.title} description={t.meta.description}>
      <PageHero {...t.hero} />
      <Section {...t.layersTitle}>
        <div className="layers">
          {t.layers.map((l, i) => (
            <div key={l.name} className="layer reveal" style={{'--d': `${i * 0.1}s`}}>
              <h3>{l.name}</h3>
              <p>{l.p}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section {...t.stepsTitle}>
        <Steps items={t.steps} />
      </Section>
      <Section {...t.partsTitle}>
        <Tiles items={t.parts} />
      </Section>
      <Band {...t.band} />
    </SitePage>
  );
}
