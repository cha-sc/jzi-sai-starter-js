'use client';

import { JSX, useMemo, useState } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  Text,
  Link as ContentSdkLink,
  NextImage as ContentSdkImage,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type OwnField = { name?: string; jsonValue?: Field<string> | ImageField | LinkField };

type PressChildRaw = {
  id?: string;
  // aliased shape (legacy ComponentQuery)
  title?: { jsonValue?: Field<string> };
  date?: { jsonValue?: Field<string> };
  eyebrow?: { jsonValue?: Field<string> };
  image?: { jsonValue?: ImageField };
  text?: { jsonValue?: Field<string> };
  link?: { jsonValue?: LinkField };
  // ownFields shape (Edge-safe ComponentQuery)
  fields?: OwnField[];
};

type PressChild = {
  id?: string;
  title?: { jsonValue?: Field<string> };
  date?: { jsonValue?: Field<string> };
  eyebrow?: { jsonValue?: Field<string> };
  image?: { jsonValue?: ImageField };
  text?: { jsonValue?: Field<string> };
  link?: { jsonValue?: LinkField };
};

type PressListingFields = {
  title?: { jsonValue?: Field<string> };
  children?: { results?: PressChildRaw[] };
};

export type PressListingProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: PressListingFields | null;
    };
  };
};

const mapOwnFields = (item: PressChildRaw): PressChild => {
  if (!item.fields?.length) {
    return {
      id: item.id,
      title: item.title,
      date: item.date,
      eyebrow: item.eyebrow,
      image: item.image,
      text: item.text,
      link: item.link,
    };
  }
  const byName = Object.fromEntries(
    item.fields.filter((f) => f?.name).map((f) => [String(f.name), f.jsonValue])
  );
  return {
    id: item.id,
    title: byName.Title ? { jsonValue: byName.Title as Field<string> } : undefined,
    date: byName.Date ? { jsonValue: byName.Date as Field<string> } : undefined,
    eyebrow: byName.Eyebrow ? { jsonValue: byName.Eyebrow as Field<string> } : undefined,
    image: byName.Image ? { jsonValue: byName.Image as ImageField } : undefined,
    text: byName.Text ? { jsonValue: byName.Text as Field<string> } : undefined,
    link: byName.Link ? { jsonValue: byName.Link as LinkField } : undefined,
  };
};

const yearOf = (item: PressChild): string => {
  const raw = String(item.date?.jsonValue?.value || '');
  const m = raw.match(/(20\d{2})/);
  return m ? m[1] : '';
};

const PressListingInner = (props: PressListingProps): JSX.Element | null => {
  const id = props.params?.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const ds = props.fields?.data?.datasource;
  const items = useMemo(
    () => (ds?.children?.results || []).map(mapOwnFields),
    [ds?.children?.results]
  );
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('all');

  const years = useMemo(() => {
    const set = new Set(items.map(yearOf).filter(Boolean));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (year !== 'all' && yearOf(item) !== year) return false;
      if (!q) return true;
      const hay = [
        item.title?.jsonValue?.value,
        item.text?.jsonValue?.value,
        item.eyebrow?.jsonValue?.value,
        item.date?.jsonValue?.value,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, year]);

  if (!ds) {
    return isEditing ? (
      <div className={`component press-listing ${sxaStyles}`} id={id || undefined}>
        PressListing: select a datasource
      </div>
    ) : null;
  }

  const title = ds.title?.jsonValue;
  // Pages already show the page title via HeadingCta; repeating it here leaves a titled band
  // that looks cannot pair to the prospect's untitled listing band.
  const showTitle = props.params?.ShowTitle === '1';
  const list = isEditing ? items : filtered;

  return (
    <div className={`component press-listing ${sxaStyles}`} id={id || undefined}>
      <div className="container">
        {showTitle && (title?.value || isEditing) && (
          <h2 className="press-listing__title">
            <Text field={title} />
          </h2>
        )}
        {!isEditing && (
          <div className="press-listing__filters">
            <input
              type="search"
              className="press-listing__search"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search press items"
            />
            <div className="press-listing__years" role="group" aria-label="Filter by year">
              <span
                className={`press-listing__year-opt${year === 'all' ? ' is-active' : ''}`}
                onClick={() => setYear('all')}
              >
                All
              </span>
              {years.map((y) => (
                <span
                  key={y}
                  className={`press-listing__year-opt${year === y ? ' is-active' : ''}`}
                  onClick={() => setYear(y)}
                >
                  {y}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="press-listing__grid">
          {list.map((item, idx) => (
            <article key={item.id || idx} className="press-listing__card">
              {(item.image?.jsonValue?.value?.src || isEditing) && (
                <div className="press-listing__image">
                  <ContentSdkImage field={item.image?.jsonValue} editable={isEditing} />
                </div>
              )}
              <div className="press-listing__content">
                {(item.eyebrow?.jsonValue?.value || isEditing) && (
                  <p className="press-listing__eyebrow">
                    <Text field={item.eyebrow?.jsonValue} />
                  </p>
                )}
                {(item.date?.jsonValue?.value || isEditing) && (
                  <p className="press-listing__date">
                    <Text field={item.date?.jsonValue} />
                  </p>
                )}
                {(item.title?.jsonValue?.value || isEditing) && (
                  <p className="press-listing__card-title">
                    {item.link?.jsonValue?.value?.href ? (
                      <ContentSdkLink field={item.link.jsonValue}>
                        <Text field={item.title?.jsonValue} />
                      </ContentSdkLink>
                    ) : (
                      <Text field={item.title?.jsonValue} />
                    )}
                  </p>
                )}
                {(item.text?.jsonValue?.value || isEditing) && (
                  <p className="press-listing__excerpt">
                    <Text field={item.text?.jsonValue} />
                  </p>
                )}
                {(item.link?.jsonValue?.value?.href || isEditing) && (
                  <>
                    <ContentSdkLink field={item.link!.jsonValue!} className="press-listing__btn">
                      Read more
                    </ContentSdkLink>
                    <a
                      className="press-listing__click"
                      href={String(item.link?.jsonValue?.value?.href || '#')}
                    >
                      Click Here
                    </a>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Default = PressListingInner;
export const EsteeLauderCompanies = PressListingInner;
