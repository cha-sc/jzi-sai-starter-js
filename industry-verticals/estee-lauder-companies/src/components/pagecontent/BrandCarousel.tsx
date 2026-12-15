'use client';

import { JSX, useState } from 'react';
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

type BrandChild = {
  id?: string;
  title?: { jsonValue?: Field<string> };
  image?: { jsonValue?: ImageField };
  link?: { jsonValue?: LinkField };
};

type BrandCarouselFields = {
  title?: { jsonValue?: Field<string> };
  link?: { jsonValue?: LinkField };
  children?: { results?: BrandChild[] };
};

export type BrandCarouselProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: BrandCarouselFields | null;
    };
  };
};

const BrandCarouselInner = (props: BrandCarouselProps): JSX.Element | null => {
  const id = props.params?.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const ds = props.fields?.data?.datasource;
  const items = ds?.children?.results || [];
  const [active, setActive] = useState(0);

  if (!ds) {
    return isEditing ? (
      <div className={`component brand-carousel ${sxaStyles}`} id={id || undefined}>
        BrandCarousel: select a datasource
      </div>
    ) : null;
  }

  const title = ds.title?.jsonValue;
  const viewAll = ds.link?.jsonValue;
  const prev = () => setActive((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
  const next = () => setActive((i) => (items.length ? (i + 1) % items.length : 0));

  const visible = items.length
    ? [items[(active - 1 + items.length) % items.length], items[active], items[(active + 1) % items.length]]
    : [];

  return (
    <div className={`component brand-carousel ${sxaStyles}`} id={id || undefined}>
      <div className="brand-carousel__header">
        <div className="container brand-carousel__header-inner">
          {(title?.value || isEditing) && (
            <h2 className="brand-carousel__heading">
              <Text field={title} />
            </h2>
          )}
          {(viewAll?.value?.href || isEditing) && (
            <ContentSdkLink field={viewAll!} className="brand-carousel__view-all" />
          )}
        </div>
      </div>
      <div className="brand-carousel__body">
        <div className="container">
          <div className="brand-carousel__track">
            <div className="brand-carousel__slides">
              {items.map((item, idx) => {
                const key = item.id || String(idx);
                return (
                  <div key={key} className="brand-carousel__slide is-active">
                    {(item.image?.jsonValue?.value?.src || isEditing) && (
                      <div className="brand-carousel__image">
                        <ContentSdkImage field={item.image?.jsonValue} editable={isEditing} />
                      </div>
                    )}
                    {(item.title?.jsonValue?.value || isEditing) && (
                      <div className="brand-carousel__label">
                        <a
                          className="brand-carousel__label-link"
                          href={String(item.link?.jsonValue?.value?.href || '/our-brands')}
                        >
                          {String(item.title?.jsonValue?.value || 'Brand')}
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Default = BrandCarouselInner;
export const EsteeLauderCompanies = BrandCarouselInner;
