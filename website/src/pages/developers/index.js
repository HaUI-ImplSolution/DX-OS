// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import {Band, CodeWindow, Faq, PageHero, Points, Section, SitePage, Steps, Tiles, useText} from '../../components/Site';
import {developers} from '../../components/Site/content';

export default function Developers() {
  const t = useText(developers);
  return (
    <SitePage title={t.meta.title} description={t.meta.description}>
      <PageHero {...t.hero}>
        <CodeWindow name={t.codeName} tabs={t.tabs} />
      </PageHero>
      <Section {...t.quick}>
        <Steps items={t.steps} />
      </Section>
      <Section {...t.apiTitle}>
        <Tiles items={t.api} />
      </Section>
      <Section {...t.howTitle}>
        <Tiles items={t.how} columns={3} />
      </Section>
      <Section {...t.securityTitle}>
        <Points items={t.security} />
      </Section>
      <Section {...t.faqTitle}>
        <Faq items={t.faq} />
      </Section>
      <Band {...t.band} />
    </SitePage>
  );
}
