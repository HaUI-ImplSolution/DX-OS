// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useLocation} from '@docusaurus/router';
import {useAlternatePageUtils} from '@docusaurus/theme-common/internal';
import styles from './styles.module.css';

// Two buttons side by side; the current language is the filled one. The target keeps the path, query and hash.
export default function LocaleSwitch() {
  const {i18n} = useDocusaurusContext();
  const {createUrl} = useAlternatePageUtils();
  const {search, hash} = useLocation();
  return (
    <div className={styles.switch} role="group" aria-label="Language / Ngôn ngữ">
      {i18n.locales.map((locale) => {
        const current = locale === i18n.currentLocale;
        const label = locale.toUpperCase();
        const lang = i18n.localeConfigs[locale].label;
        return current ? (
          <span key={locale} className={`${styles.option} ${styles.active}`} aria-current="true" title={lang}>{label}</span>
        ) : (
          <a key={locale} className={styles.option} href={`${createUrl({locale, fullyQualified: false})}${search}${hash}`} lang={locale} hrefLang={locale} title={lang}>{label}</a>
        );
      })}
    </div>
  );
}
