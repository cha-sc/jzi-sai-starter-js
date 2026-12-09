'use client';

import { JSX, useState } from 'react';
import {
  Field,
  ImageField,
  RichTextField,
  Text,
  RichText,
  Image,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type JsonField<T> = { jsonValue?: T };

interface FaqPageItem {
  id?: string;
  name?: string;
  url?: { path?: string };
  Question?: JsonField<Field<string>>;
  Answer?: JsonField<RichTextField>;
  Image?: JsonField<ImageField>;
  QuestionCategory?: JsonField<
    Field<string> & { id?: string; name?: string; displayName?: string }
  >;
}

interface FaqListingDatasource {
  Title?: JsonField<Field<string>>;
  children?: { results?: FaqPageItem[] };
}

export type FaqListingProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: FaqListingDatasource;
    };
  };
};

const emptyHint = (
  <div className="component faq-listing">
    <div className="component-content">
      <span className="is-empty-hint">FaqListing</span>
    </div>
  </div>
);

const CATEGORY_ORDER = ['Eligibility', 'Scope', 'Process'];

const resolveCategory = (item: FaqPageItem): string => {
  const field = item.QuestionCategory?.jsonValue;
  if (!field) return 'General';
  if (field.displayName) return field.displayName;
  if (field.name) return field.name;
  const value = field.value;
  if (typeof value === 'string' && value && !value.startsWith('{') && !/^[0-9a-f-]{36}$/i.test(value)) {
    return value;
  }
  return 'General';
};

const FaqRow = ({ item }: { item: FaqPageItem }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const path = item.url?.path;

  return (
    <div className="faq-listing__row glass-card">
      <button
        type="button"
        className={`faq-listing__question button-clear-appearance ${open ? 'expanded' : ''}`}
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
        <div className="faq-listing__answer">
          {(item.Image?.jsonValue?.value?.src) && (
            <div className="faq-listing__image">
              <Image field={item.Image.jsonValue} />
            </div>
          )}
          <RichText field={item.Answer?.jsonValue} />
          {path && (
            <p className="faq-listing__link">
              <a href={path}>Open full answer</a>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const FaqListingView = ({ fields, params }: FaqListingProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();
  const datasource = fields?.data?.datasource;
  const items = datasource?.children?.results ?? [];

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
    <div className={`component faq-listing ${styles}`} id={id || undefined}>
      <div className="container">
        <div className="faq-listing__panel glass-panel">
          {(isEditing || datasource?.Title?.jsonValue?.value) && (
            <h2 className="faq-listing__title">
              <Text field={datasource?.Title?.jsonValue} />
            </h2>
          )}
          {orderedKeys.map((category) => (
            <section key={category} className="faq-listing__group">
              <h3 className="faq-listing__group-title">{category}</h3>
              <div className="faq-listing__list">
                {(grouped[category] || []).map((item) => (
                  <FaqRow key={item.id || item.name} item={item} />
                ))}
              </div>
            </section>
          ))}
          {isEditing && items.length === 0 && (
            <p className="faq-listing__empty">Add FAQ Page children under this page to populate the list.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export const Default = FaqListingView;
export const BrowardCounty = FaqListingView;
