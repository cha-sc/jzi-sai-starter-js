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

interface FaqItem {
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

interface FaqSetDatasource {
  Title?: JsonField<Field<string>>;
  Intro?: JsonField<Field<string>>;
}

interface FaqRoot {
  children?: { results?: FaqItem[] };
}

export type FaqSetProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: FaqSetDatasource;
      faqRoot?: FaqRoot;
    };
  };
};

const emptyHint = (
  <div className="component faq-set">
    <div className="component-content">
      <span className="is-empty-hint">FaqSet</span>
    </div>
  </div>
);

/** Design Styling class → QuestionCategory tag name (from Data/Tags/FAQ Categories). */
const CATEGORY_STYLE_MAP: Record<string, string> = {
  'faq-category-eligibility': 'Eligibility',
  'faq-category-scope': 'Scope',
  'faq-category-process': 'Process',
};

const resolveCategory = (item: FaqItem): string => {
  const field = item.QuestionCategory?.jsonValue;
  if (!field) return '';
  if (field.displayName) return field.displayName;
  if (field.name) return field.name;
  const value = field.value;
  if (typeof value === 'string' && value && !value.startsWith('{') && !/^[0-9a-f-]{36}$/i.test(value)) {
    return value;
  }
  return '';
};

const categoryFilterFromStyles = (styles: string): string | null => {
  const tokens = styles.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    const category = CATEGORY_STYLE_MAP[token];
    if (category) return category;
  }
  return null;
};

const FaqRow = ({ item }: { item: FaqItem }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const path = item.url?.path;

  return (
    <div className="faq-set__row glass-card">
      <button
        type="button"
        className={`faq-set__question button-clear-appearance ${open ? 'expanded' : ''}`}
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
        <div className="faq-set__answer">
          {item.Image?.jsonValue?.value?.src && (
            <div className="faq-set__image">
              <Image field={item.Image.jsonValue} />
            </div>
          )}
          <RichText field={item.Answer?.jsonValue} />
          {path && (
            <p className="faq-set__source">
              <a href={path}>Open full answer</a>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const FaqSetView = ({ fields, params }: FaqSetProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();
  const datasource = fields?.data?.datasource;
  const faqRoot = fields?.data?.faqRoot;
  const items = faqRoot?.children?.results ?? [];
  const categoryFilter = categoryFilterFromStyles(styles);
  const visible = categoryFilter
    ? items.filter((item) => resolveCategory(item).toLowerCase() === categoryFilter.toLowerCase())
    : items;

  if (!faqRoot && !datasource && !isEditing) {
    return emptyHint;
  }

  return (
    <div className={`component faq-set ${styles}`} id={id || undefined}>
      <div className="container">
        <div className="faq-set__panel glass-panel">
          {(isEditing || datasource?.Title?.jsonValue?.value) && (
            <h2 className="faq-set__title">
              <Text field={datasource?.Title?.jsonValue} />
            </h2>
          )}
          {(isEditing || datasource?.Intro?.jsonValue?.value) && (
            <p className="faq-set__intro">
              <Text field={datasource?.Intro?.jsonValue} />
            </p>
          )}
          <div className="faq-set__list">
            {visible.map((item) => (
              <FaqRow key={item.id || item.name} item={item} />
            ))}
          </div>
          {isEditing && items.length === 0 && (
            <p className="faq-set__empty">Add FAQ Page children under Home/faq to populate this list.</p>
          )}
          {isEditing && categoryFilter && visible.length === 0 && items.length > 0 && (
            <p className="faq-set__empty">
              No FAQ pages match the selected category ({categoryFilter}).
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const Default = FaqSetView;
export const BrowardCounty = FaqSetView;
