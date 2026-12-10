'use client';

import { JSX, useState } from 'react';
import {
  Field,
  RichTextField,
  Text,
  RichText,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type JsonField<T> = { jsonValue?: T };

interface FaqItem {
  id?: string;
  name?: string;
  url?: { path?: string };
  Question?: JsonField<Field<string>>;
  Answer?: JsonField<RichTextField>;
  Highlight?: JsonField<Field<boolean | string>>;
}

interface FaqHighlightsDatasource {
  Title?: JsonField<Field<string>>;
  Intro?: JsonField<Field<string>>;
}

interface FaqRoot {
  children?: { results?: FaqItem[] };
}

export type FaqHighlightsProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: FaqHighlightsDatasource;
      faqRoot?: FaqRoot;
    };
  };
};

const emptyHint = (
  <div className="component faq-highlights">
    <div className="component-content">
      <span className="is-empty-hint">FaqHighlights</span>
    </div>
  </div>
);

const isHighlighted = (item: FaqItem): boolean => {
  const value = item.Highlight?.jsonValue?.value;
  return value === true || value === '1';
};

const FaqRow = ({ item }: { item: FaqItem }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const path = item.url?.path;

  return (
    <div className="faq-highlights__row glass-card">
      <button
        type="button"
        className={`faq-highlights__question button-clear-appearance ${open ? 'expanded' : ''}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <h3>
          <Text field={item.Question?.jsonValue} />
        </h3>
        <span className="icon-wrapper" aria-hidden>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width={18} fill="currentColor">
            <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="faq-highlights__answer">
          <RichText field={item.Answer?.jsonValue} />
          {path && (
            <p className="faq-highlights__source">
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
  const faqRoot = fields?.data?.faqRoot;
  const items = faqRoot?.children?.results ?? [];
  const highlighted = items.filter(isHighlighted);

  if (!faqRoot && !datasource && !isEditing) {
    return emptyHint;
  }

  return (
    <div className={`component faq-highlights ${styles}`} id={id || undefined}>
      <div className="container">
        <div className="faq-highlights__panel glass-panel">
          {(isEditing || datasource?.Title?.jsonValue?.value) && (
            <h2 className="faq-highlights__title">
              <Text field={datasource?.Title?.jsonValue} />
            </h2>
          )}
          {(isEditing || datasource?.Intro?.jsonValue?.value) && (
            <p className="faq-highlights__intro">
              <Text field={datasource?.Intro?.jsonValue} />
            </p>
          )}
          <div className="faq-highlights__list">
            {highlighted.map((item) => (
              <FaqRow key={item.id || item.name} item={item} />
            ))}
          </div>
          {isEditing && items.length === 0 && (
            <p className="faq-highlights__empty">
              Add FAQ Page children under Home/faq to populate this list.
            </p>
          )}
          {isEditing && highlighted.length === 0 && items.length > 0 && (
            <p className="faq-highlights__empty">
              Tick Highlight on FAQ pages to show them here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const Default = FaqHighlightsView;
export const BrowardCounty = FaqHighlightsView;
