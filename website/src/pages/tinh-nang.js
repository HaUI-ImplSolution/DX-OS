// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import {Band, FeatureGroups, PageHero, Pills, Section, SitePage, useText} from '../components/Site';
import {features} from '../components/Site/content';

export default function Features() {
  const t = useText(features);
  return (
    <SitePage title={t.meta.title} description={t.meta.description}>
      <PageHero {...t.hero} />
      <Section {...t.groupsTitle}>
        <FeatureGroups items={t.groups} more={t.more} />
      </Section>
      <Section {...t.templates}>
        <Pills items={t.templates.items} />
      </Section>
      <Band {...t.band} />
    </SitePage>
  );
}
