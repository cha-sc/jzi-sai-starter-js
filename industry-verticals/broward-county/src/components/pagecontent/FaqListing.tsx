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
  RelatedService?: JsonField<Field<string>> & {
    value?: string;
    targetItems?: { id?: string }[];
  };
}

interface FaqListingDatasource {
  id?: string;
  Title?: JsonField<Field<string>>;
  children?: { results?: FaqPageItem[] };
}

export type FaqListingProps = ComponentProps & {
  fields?: {
    data?: {
      /** Context page (`$contextItem`) — Title for RelatedByService headings. */
      datasource?: FaqListingDatasource | null;
      /** Home/faq tree — shared by Default and RelatedByService. */
      faqRoot?: FaqListingDatasource | null;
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

const normalizeId = (value?: string | null): string =>
  (value || '').replace(/[{}-]/g, '').trim().toLowerCase();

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

/**
 * Edge integrated GraphQL rejects selecting the RelatedService multilist on FAQ Page
 * (any subfield fails the whole ComponentQuery). Keep the authored links here until
 * that field is queryable; prefer live GraphQL data when present.
 */
const RELATED_SERVICE_BY_FAQ_ID: Record<string, string[]> = {
  // Heart-and-cancer-only → heart-screening | cancer-screening
  '731613703bb14254a03f633313f2300d': [
    'fa9c1c5ec3e04630ba6ab5c5ee2c0cbb',
    '0cb88f681a8d4cb7834ef844bdd98aef',
  ],
  // What-is-covered → heart-screening | cancer-screening
  '94af8911deee42d892ea544abbeffc71': [
    'fa9c1c5ec3e04630ba6ab5c5ee2c0cbb',
    '0cb88f681a8d4cb7834ef844bdd98aef',
  ],
  // Who-qualifies-heart-screening → heart-screening
  'b244d17c0b244e619cd5ceda884d4130': ['fa9c1c5ec3e04630ba6ab5c5ee2c0cbb'],
  // Cancer-screening-start → cancer-screening
  'f8cd269ad3d94758a796a7528c72e971': ['0cb88f681a8d4cb7834ef844bdd98aef'],
};

/** RelatedService multilist — GraphQL when available, else authored id map. */
const relatedServiceIds = (item: FaqPageItem): string[] => {
  const fromTargets = (item.RelatedService?.targetItems ?? [])
    .map((t) => normalizeId(t.id))
    .filter(Boolean);
  if (fromTargets.length) return fromTargets;

  const raw = item.RelatedService?.value ?? item.RelatedService?.jsonValue?.value;
  if (typeof raw === 'string' && raw) {
    return raw
      .split('|')
      .map((part) => normalizeId(part))
      .filter(Boolean);
  }

  return RELATED_SERVICE_BY_FAQ_ID[normalizeId(item.id)] ?? [];
};

const relatesToService = (item: FaqPageItem, serviceItemId: string): boolean => {
  const target = normalizeId(serviceItemId);
  if (!target) return false;
  return relatedServiceIds(item).includes(target);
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
          {item.Image?.jsonValue?.value?.src && (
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

type FaqListingMode = 'children' | 'relatedByService';

const FaqListingView = ({
  fields,
  params,
  mode,
}: FaqListingProps & { mode: FaqListingMode }): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();

  // Same id Sitecore injects as $contextItem for the ComponentQuery.
  const contextItemId = page?.layout?.sitecore?.route?.itemId;
  const datasource = contextItemId ? fields?.data?.datasource ?? undefined : undefined;
  const faqRoot = fields?.data?.faqRoot ?? undefined;
  const faqItems = faqRoot?.children?.results ?? [];

  // One faqRoot tree (Home/faq) keeps Edge GraphQL under the complexity limit.
  // Default: all FAQ Pages. RelatedByService: those whose RelatedService includes the current page.
  const items: FaqPageItem[] =
    mode === 'relatedByService'
      ? contextItemId
        ? faqItems.filter((item) => relatesToService(item, contextItemId))
        : []
      : faqItems;

  const titleField =
    mode === 'relatedByService'
      ? datasource?.Title?.jsonValue
      : (faqRoot?.Title?.jsonValue ?? datasource?.Title?.jsonValue);

  const hasData =
    mode === 'relatedByService' ? Boolean(faqRoot && contextItemId) : Boolean(faqRoot);

  if (!hasData && !isEditing) {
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
          {(isEditing || titleField?.value) && (
            <h2 className="faq-listing__title">
              <Text field={titleField} />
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
            <p className="faq-listing__empty">
              {mode === 'relatedByService'
                ? 'No FAQ Pages under Home/faq tag this service via RelatedService.'
                : 'Add FAQ Page children under this page to populate the list.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const Default = (props: FaqListingProps): JSX.Element => (
  <FaqListingView {...props} mode="children" />
);

export const BrowardCounty = (props: FaqListingProps): JSX.Element => (
  <FaqListingView {...props} mode="children" />
);

/** Service pages: list Home/faq children whose RelatedService includes the current page. */
export const RelatedByService = (props: FaqListingProps): JSX.Element => (
  <FaqListingView {...props} mode="relatedByService" />
);
