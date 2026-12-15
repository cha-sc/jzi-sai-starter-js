'use client';

import { JSX, useEffect, useMemo, useState } from 'react';
import {
  Field,
  LinkField,
  Text,
  Link as ContentSdkLink,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type OwnField = { name?: string; jsonValue?: Field<string> | LinkField };

type DocChildRaw = {
  id?: string;
  title?: { jsonValue?: Field<string> };
  date?: { jsonValue?: Field<string> };
  link?: { jsonValue?: LinkField };
  fields?: OwnField[];
};

type DocChild = {
  id?: string;
  title?: { jsonValue?: Field<string> };
  date?: { jsonValue?: Field<string> };
  link?: { jsonValue?: LinkField };
};

type EarningsDocumentsFields = {
  title?: { jsonValue?: Field<string> };
  text?: { jsonValue?: Field<string> };
  children?: { results?: DocChildRaw[] };
};

export type EarningsDocumentsProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: EarningsDocumentsFields | null;
    };
  };
};

const mapOwnFields = (item: DocChildRaw): DocChild => {
  if (!item.fields?.length) {
    return { id: item.id, title: item.title, date: item.date, link: item.link };
  }
  const byName = Object.fromEntries(
    item.fields.filter((f) => f?.name).map((f) => [String(f.name), f.jsonValue])
  );
  return {
    id: item.id,
    title: byName.Title ? { jsonValue: byName.Title as Field<string> } : undefined,
    date: byName.Date ? { jsonValue: byName.Date as Field<string> } : undefined,
    link: byName.Link ? { jsonValue: byName.Link as LinkField } : undefined,
  };
};

const parseQuarterYear = (item: DocChild): { quarter: string; year: string } => {
  const raw = String(item.date?.jsonValue?.value || item.title?.jsonValue?.value || '');
  const year = (raw.match(/(20\d{2})/) || [])[1] || '';
  const q = (raw.match(/\b(Q[1-4])\b/i) || [])[1]?.toUpperCase() || '';
  return { quarter: q, year };
};

const EarningsDocumentsInner = (props: EarningsDocumentsProps): JSX.Element | null => {
  const id = props.params?.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const ds = props.fields?.data?.datasource;
  const items = useMemo(
    () => (ds?.children?.results || []).map(mapOwnFields),
    [ds?.children?.results]
  );

  const years = useMemo(() => {
    const set = new Set(items.map((i) => parseQuarterYear(i).year).filter(Boolean));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [items]);

  const [year, setYear] = useState('');
  const [quarter, setQuarter] = useState('Q1');

  useEffect(() => {
    if (!year && years[0]) setYear(years[0]);
  }, [year, years]);

  const filtered = useMemo(() => {
    if (isEditing) return items;
    return items.filter((item) => {
      const { quarter: q, year: y } = parseQuarterYear(item);
      if (year && y && y !== year) return false;
      if (quarter && q && q !== quarter) return false;
      return true;
    });
  }, [items, year, quarter, isEditing]);

  if (!ds) {
    return isEditing ? (
      <div className={`component earnings-documents ${sxaStyles}`} id={id || undefined}>
        EarningsDocuments: select a datasource
      </div>
    ) : null;
  }

  const title = ds.title?.jsonValue;
  const text = ds.text?.jsonValue;

  return (
    <div className={`component earnings-documents ${sxaStyles}`} id={id || undefined}>
      <div className="container">
        {(title?.value || isEditing) && (
          <h1 className="earnings-documents__title">
            <Text field={title} />
          </h1>
        )}
        {(text?.value || isEditing) && (
          <p className="earnings-documents__intro">
            <Text field={text} />
          </p>
        )}
        {!isEditing && (
          <div className="earnings-documents__filters">
            <span
              className="earnings-documents__quarter-opt"
              tabIndex={0}
              aria-label="Quarter"
              onClick={() => {
                const qs = ['Q1', 'Q2', 'Q3', 'Q4'];
                setQuarter(qs[(qs.indexOf(quarter) + 1) % qs.length]);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  const qs = ['Q1', 'Q2', 'Q3', 'Q4'];
                  setQuarter(qs[(qs.indexOf(quarter) + 1) % qs.length]);
                }
              }}
            >
              {quarter}
            </span>
            <p className="earnings-documents__year-opt" aria-label="Year">
              {year || years[0] || '2027'}
            </p>
          </div>
        )}
        <div className="earnings-documents__table">
          <div className="earnings-documents__head">
            <span>Title</span>
            <span>Download</span>
          </div>
          <ul className="earnings-documents__rows">
            {(filtered.length ? filtered : items).map((item, idx) => (
              <li key={item.id || idx} className="earnings-documents__row">
                <span className="earnings-documents__row-title">
                  {(item.link?.jsonValue?.value?.href || isEditing) && item.link?.jsonValue ? (
                    <ContentSdkLink field={item.link.jsonValue}>
                      <Text field={item.title?.jsonValue} />
                    </ContentSdkLink>
                  ) : (
                    <Text field={item.title?.jsonValue} />
                  )}
                </span>
                <span className="earnings-documents__row-download">
                  {(item.link?.jsonValue?.value?.href || isEditing) && (
                    <ContentSdkLink
                      field={item.link!.jsonValue!}
                      className="earnings-documents__icon"
                      aria-label="opens in a new window Click Here"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M12 7v8M8 11l4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </ContentSdkLink>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export const Default = EarningsDocumentsInner;
export const EsteeLauderCompanies = EarningsDocumentsInner;
