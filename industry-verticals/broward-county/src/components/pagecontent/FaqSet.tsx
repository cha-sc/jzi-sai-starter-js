'use client';

import { JSX, useState } from 'react';
import {
  Field,
  LinkField,
  RichTextField,
  Text,
  RichText,
  Link,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type JsonField<T> = { jsonValue?: T };

interface FaqItem {
  id?: string;
  name?: string;
  Question?: JsonField<Field<string>>;
  Answer?: JsonField<RichTextField>;
  SourceLink?: JsonField<LinkField>;
  Approved?: JsonField<Field<boolean>>;
}

interface FaqSetDatasource {
  Title?: JsonField<Field<string>>;
  Intro?: JsonField<Field<string>>;
  children?: { results?: FaqItem[] };
}

export type FaqSetProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: FaqSetDatasource;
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

const isApproved = (item: FaqItem): boolean => {
  const value = item.Approved?.jsonValue?.value as boolean | string | undefined;
  return value === true || value === '1' || value === 'true';
};

const FaqRow = ({ item, isEditing }: { item: FaqItem; isEditing: boolean }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const approved = isApproved(item);

  return (
    <div className={`faq-set__row glass-card ${approved ? '' : 'is-pending'}`}>
      <button
        type="button"
        className={`faq-set__question button-clear-appearance ${open ? 'expanded' : ''}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <h3>
          <Text field={item.Question?.jsonValue} />
          {isEditing && !approved && <span className="faq-set__badge">Awaiting approval</span>}
        </h3>
        <span className="icon-wrapper" aria-hidden>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width={18} fill="currentColor">
            <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="faq-set__answer">
          <RichText field={item.Answer?.jsonValue} />
          {item.SourceLink?.jsonValue &&
            (isEditing || item.SourceLink.jsonValue.value?.href) && (
              <p className="faq-set__source">
                <Link field={item.SourceLink.jsonValue} />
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
  const items = datasource?.children?.results ?? [];
  const visible = isEditing ? items : items.filter(isApproved);

  if (!datasource && !isEditing) {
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
              <FaqRow key={item.id || item.name} item={item} isEditing={isEditing} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Default = FaqSetView;
export const BrowardCounty = FaqSetView;
