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

interface FaqFields {
  Title?: Field<string>;
  Question?: Field<string>;
  Answer?: RichTextField;
  Image?: ImageField;
  QuestionCategory?: Field<string> & {
    value?: string;
    id?: string;
    name?: string;
    displayName?: string;
  };
}

export type FaqDetailsProps = ComponentProps & {
  fields?: FaqFields;
};

const emptyHint = (
  <div className="component faq-details">
    <div className="component-content">
      <span className="is-empty-hint">FaqDetails</span>
    </div>
  </div>
);

const categoryLabel = (field?: FaqFields['QuestionCategory']): string => {
  if (!field) return '';
  if (typeof field.displayName === 'string' && field.displayName) return field.displayName;
  if (typeof field.name === 'string' && field.name) return field.name;
  const value = field.value;
  if (typeof value === 'string' && value && !value.startsWith('{')) return value;
  return '';
};

const FaqDetailsView = ({ fields, params }: FaqDetailsProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();

  const routeFields = (page.layout?.sitecore?.route?.fields || {}) as FaqFields;
  const data: FaqFields = {
    Title: fields?.Title || routeFields.Title,
    Question: fields?.Question || routeFields.Question,
    Answer: fields?.Answer || routeFields.Answer,
    Image: fields?.Image || routeFields.Image,
    QuestionCategory: fields?.QuestionCategory || routeFields.QuestionCategory,
  };

  const question = data.Question || data.Title;
  const category = categoryLabel(data.QuestionCategory);

  if (!question?.value && !data.Answer?.value && !isEditing) {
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
          {(isEditing || data.Image?.value?.src) && (
            <div className="faq-details__image">
              <Image field={data.Image} />
            </div>
          )}
          {(isEditing || data.Answer?.value) && (
            <div className="faq-details__answer">
              <RichText field={data.Answer} />
            </div>
          )}
        </article>
      </div>
    </div>
  );
};

export const Default = FaqDetailsView;
export const BrowardCounty = FaqDetailsView;
