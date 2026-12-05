'use client';

import { JSX } from 'react';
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

interface ServiceFields {
  Title?: Field<string>;
  ServiceSummary?: Field<string>;
  WhatItCovers?: RichTextField;
  WhoQualifies?: RichTextField;
  HowToGetIt?: RichTextField;
  ServiceStatus?: Field<string>;
  PrimaryLink?: LinkField;
}

export type ServiceDetailsProps = ComponentProps & {
  fields?: ServiceFields;
};

const emptyHint = (
  <div className="component service-details">
    <div className="component-content">
      <span className="is-empty-hint">ServiceDetails</span>
    </div>
  </div>
);

const ServiceDetailsView = ({ fields, params }: ServiceDetailsProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();

  // Context component: prefer props.fields; fall back to route fields when empty.
  const routeFields = (page.layout?.sitecore?.route?.fields || {}) as ServiceFields;
  const data: ServiceFields = {
    Title: fields?.Title || routeFields.Title,
    ServiceSummary: fields?.ServiceSummary || routeFields.ServiceSummary,
    WhatItCovers: fields?.WhatItCovers || routeFields.WhatItCovers,
    WhoQualifies: fields?.WhoQualifies || routeFields.WhoQualifies,
    HowToGetIt: fields?.HowToGetIt || routeFields.HowToGetIt,
    ServiceStatus: fields?.ServiceStatus || routeFields.ServiceStatus,
    PrimaryLink: fields?.PrimaryLink || routeFields.PrimaryLink,
  };

  if (!data.Title && !data.ServiceSummary && !isEditing) {
    return emptyHint;
  }

  const cards = [
    { key: 'covers', title: 'What it covers', field: data.WhatItCovers },
    { key: 'qualifies', title: 'Who qualifies', field: data.WhoQualifies },
    { key: 'howto', title: 'How to get it', field: data.HowToGetIt },
  ];

  return (
    <div className={`component service-details ${styles}`} id={id || undefined}>
      <div className="container">
        <div className="service-details__hero glass-panel">
          {(isEditing || data.ServiceStatus?.value) && (
            <p className="service-details__status">
              <Text field={data.ServiceStatus} />
            </p>
          )}
          {(isEditing || data.Title?.value) && (
            <h1 className="service-details__title">
              <Text field={data.Title} />
            </h1>
          )}
          {(isEditing || data.ServiceSummary?.value) && (
            <p className="service-details__summary">
              <Text field={data.ServiceSummary} />
            </p>
          )}
          {data.PrimaryLink && (isEditing || data.PrimaryLink.value?.href) && (
            <Link field={data.PrimaryLink} className="button button-main" />
          )}
        </div>

        <div className="service-details__cards row row-gap-4">
          {cards.map((card) =>
            isEditing || card.field?.value ? (
              <div key={card.key} className="col-12 col-lg-4">
                <div className="service-details__card glass-card">
                  <h2>{card.title}</h2>
                  <RichText field={card.field} />
                </div>
              </div>
            ) : null
          )}
        </div>
      </div>
    </div>
  );
};

export const Default = ServiceDetailsView;
export const BrowardCounty = ServiceDetailsView;
