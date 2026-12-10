'use client';

import { JSX } from 'react';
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

interface FaqDetailsDatasource {
  id?: string;
  Title?: JsonField<Field<string>>;
  Question?: JsonField<Field<string>>;
  Answer?: JsonField<RichTextField>;
  Image?: JsonField<ImageField>;
  QuestionCategory?: JsonField<
    Field<string> & {
      id?: string;
      name?: string;
      displayName?: string;
    }
  >;
}

export type FaqDetailsProps = ComponentProps & {
  fields?: {
    data?: {
      /** Resolved from `$contextItem` (current page) via ComponentQuery. */
      datasource?: FaqDetailsDatasource | null;
    };
  };
};

const emptyHint = (
  <div className="component faq-details">
    <div className="component-content">
      <span className="is-empty-hint">FaqDetails</span>
    </div>
  </div>
);

/** FAQ Category tag item IDs → display name (QuestionCategory jsonValue may be a GUID). */
const CATEGORY_TAG_MAP: Record<string, string> = {
  'a7fcbbea-53de-4596-bb60-9f2a998c56d7': 'Eligibility',
  'a069c544-891b-4fc3-8e16-6adae511234f': 'Scope',
  'b729195c-8d71-413b-a5c7-4816e6ba1f79': 'Process',
};

const normalizeGuid = (token: string): string =>
  token.replace(/[{}]/g, '').trim().toLowerCase();

const categoryLabel = (
  field?: FaqDetailsDatasource['QuestionCategory']
): string => {
  const json = field?.jsonValue;
  if (!json) return '';
  if (typeof json.displayName === 'string' && json.displayName) return json.displayName;
  if (typeof json.name === 'string' && json.name) return json.name;
  const value = json.value;
  if (typeof value === 'string' && value) {
    if (!value.startsWith('{') && !/^[0-9a-f-]{36}$/i.test(value)) return value;
    return CATEGORY_TAG_MAP[normalizeGuid(value)] || '';
  }
  return '';
};

const FaqDetailsView = ({ fields, params }: FaqDetailsProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();

  // Route item id — same value Sitecore injects as $contextItem for the ComponentQuery.
  const contextItemId = page?.layout?.sitecore?.route?.itemId;
  const datasource = contextItemId ? fields?.data?.datasource ?? undefined : undefined;

  const question = datasource?.Question?.jsonValue || datasource?.Title?.jsonValue;
  const answer = datasource?.Answer?.jsonValue;
  const image = datasource?.Image?.jsonValue;
  const category = categoryLabel(datasource?.QuestionCategory);

  if (!datasource && !isEditing) {
    return emptyHint;
  }

  if (!question?.value && !answer?.value && !isEditing) {
    return emptyHint;
  }

  return (
    <div className={`component faq-details ${styles}`} id={id || undefined}>
      <div className="container">
        <article className="faq-details__panel glass-panel">
          {(isEditing || category) && (
            <p className="faq-details__category">{category || 'Select a question category'}</p>
          )}
          {(isEditing || question?.value) && (
            <h1 className="faq-details__question">
              <Text field={question} />
            </h1>
          )}
          {(isEditing || image?.value?.src) && (
            <div className="faq-details__image">
              <Image field={image} />
            </div>
          )}
          {(isEditing || answer?.value) && (
            <div className="faq-details__answer">
              <RichText field={answer} />
            </div>
          )}
        </article>
      </div>
    </div>
  );
};

export const Default = FaqDetailsView;
export const BrowardCounty = FaqDetailsView;
