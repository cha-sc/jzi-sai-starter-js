'use client';

import { JSX, useState } from 'react';
import { Text, RichText, useSitecore } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

interface FaqPageItem {
  id?: string;
  name?: string;
  url?: { path?: string };
  /** Plain GraphQL `value` fields keep ComponentQuery under Edge complexity limits. */
  Question?: { value?: string };
  Answer?: { value?: string };
  Highlight?: { value?: string | boolean };
  QuestionCategory?: { value?: string };
}

interface FaqHighlightsDatasource {
  Title?: { value?: string };
  children?: { results?: FaqPageItem[] };
}

export type FaqHighlightsProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: FaqHighlightsDatasource;
    };
  };
};

const FAQ_INDEX_PATH = '/faq';

const emptyHint = (
  <div className="component faq-highlights">
    <div className="component-content">
      <span className="is-empty-hint">FaqHighlights</span>
    </div>
  </div>
);

const CATEGORY_ORDER = ['Eligibility', 'Scope', 'Process'];

/** FAQ Category tag item IDs → display name (QuestionCategory.value is a GUID). */
const CATEGORY_TAG_MAP: Record<string, string> = {
  'a7fcbbea-53de-4596-bb60-9f2a998c56d7': 'Eligibility',
  'a069c544-891b-4fc3-8e16-6adae511234f': 'Scope',
  'b729195c-8d71-413b-a5c7-4816e6ba1f79': 'Process',
};

const normalizeGuid = (token: string): string =>
  token.replace(/[{}]/g, '').trim().toLowerCase();

const resolveCategory = (item: FaqPageItem): string => {
  const raw = item.QuestionCategory?.value;
  if (!raw) return 'General';
  if (!raw.startsWith('{') && !/^[0-9a-f-]{36}$/i.test(raw)) {
    return raw;
  }
  return CATEGORY_TAG_MAP[normalizeGuid(raw)] || 'General';
};

const isHighlighted = (item: FaqPageItem): boolean => {
  const value = item.Highlight?.value;
  return value === true || value === '1';
};

const FaqRow = ({ item }: { item: FaqPageItem }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const path = item.url?.path;
  const question = item.Question?.value;
  const answerHtml = item.Answer?.value?.trim();

  return (
    <div className="faq-highlights__row glass-card">
      <button
        type="button"
        className={`faq-highlights__question button-clear-appearance ${open ? 'expanded' : ''}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <h3>{question ? <Text field={{ value: question }} /> : null}</h3>
        <span className="icon-wrapper" aria-hidden>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width={18} fill="currentColor">
            <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="faq-highlights__answer">
          {answerHtml && <RichText field={{ value: answerHtml }} />}
          {path && (
            <p className="faq-highlights__link">
              <a href={path}>Open full answer</a>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const FaqHighlightsView = ({ fields, params }: FaqHighlightsProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();
  const datasource = fields?.data?.datasource;
  const items = (datasource?.children?.results ?? []).filter(isHighlighted);
  const title = datasource?.Title?.value?.trim();

  if (!datasource && !isEditing) {
    return emptyHint;
  }

  const grouped = items.reduce<Record<string, FaqPageItem[]>>((acc, item) => {
    const key = resolveCategory(item);
    (acc[key] ||= []).push(item);
    return acc;
  }, {});

  const orderedKeys = [
    ...CATEGORY_ORDER.filter((name) => grouped[name]?.length),
    ...Object.keys(grouped)
      .filter((name) => !CATEGORY_ORDER.includes(name))
      .sort(),
  ];

  return (
    <div className={`component faq-highlights ${styles}`} id={id || undefined}>
      <div className="container">
        <div className="faq-highlights__panel glass-panel">
          <div className="faq-highlights__header">
            <h2 className="faq-highlights__title">
              {title ? <Text field={{ value: title }} /> : 'FAQs'}
            </h2>
            <a className="faq-highlights__see-all" href={FAQ_INDEX_PATH}>
              See all FAQs
            </a>
          </div>
          {orderedKeys.map((category) => (
            <section key={category} className="faq-highlights__group">
              <h3 className="faq-highlights__group-title">{category}</h3>
              <div className="faq-highlights__list">
                {(grouped[category] || []).map((item) => (
                  <FaqRow key={item.id || item.name} item={item} />
                ))}
              </div>
            </section>
          ))}
          {isEditing && !datasource && (
            <p className="faq-highlights__empty">
              FAQ data did not load. FaqHighlights should use Home/faq as its fixed data source.
            </p>
          )}
          {isEditing && datasource && items.length === 0 && (
            <p className="faq-highlights__empty">
              No highlighted FAQ pages yet. Tick Highlight on FAQ Page children under Home/faq.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const Default = FaqHighlightsView;
export const BrowardCounty = FaqHighlightsView;
