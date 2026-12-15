'use client';

import { JSX } from 'react';
import { Field, ImageField, NextImage, Text, useSitecore } from '@sitecore-content-sdk/nextjs';
import { CountUp } from 'components/non-sitecore/CountUp';
import { DottedAccent } from 'components/non-sitecore/DottedAccent';

interface Fields {
  Image1: ImageField;
  Image2: ImageField;
  Value1: Field<string>;
  Symbol1: Field<string>;
  Caption1: Field<string>;
  Value2: Field<string>;
  Symbol2: Field<string>;
  Caption2: Field<string>;
  Value3: Field<string>;
  Symbol3: Field<string>;
  Caption3: Field<string>;
}

export type StatsCounterProps = {
  params: { [key: string]: string };
  fields: Fields;
};

export const Default = (props: StatsCounterProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div
      className={`component stats-counter component-spaced ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container container-wide-fluid">
        <NextImage field={props.fields?.Image1} className="image-left" width={300} height={300} />
        <div className="container">
          <DottedAccent className="dotted-accent-top" />
          <div className="row gx-0">
            <div className="col-lg-4">
              <p className="display-6 fw-bold">
                <span>
                  {isPageEditing ? (
                    <Text field={props.fields?.Value1} />
                  ) : (
                    <CountUp value={parseInt(props.fields?.Value1.value)} />
                  )}
                </span>
                <span>
                  <Text field={props.fields?.Symbol1} />
                </span>
              </p>
              <p className="fs-5 mb-0">
                <Text field={props.fields?.Caption1} />
              </p>
            </div>
            <div className="col-lg-4">
              <p className="display-6 fw-bold">
                <span>
                  {isPageEditing ? (
                    <Text field={props.fields?.Value2} />
                  ) : (
                    <CountUp value={parseInt(props.fields?.Value2.value)} />
                  )}
                </span>
                <span>
                  <Text field={props.fields?.Symbol2} />
                </span>
              </p>
              <p className="fs-5 mb-0">
                <Text field={props.fields?.Caption2} />
              </p>
            </div>
            <div className="col-lg-4">
              <p className="display-6 fw-bold">
                <span>
                  {isPageEditing ? (
                    <Text field={props.fields?.Value3} />
                  ) : (
                    <CountUp value={parseInt(props.fields?.Value3.value)} />
                  )}
                </span>
                <span>
                  <Text field={props.fields?.Symbol3} />
                </span>
              </p>
              <p className="fs-5 mb-0">
                <Text field={props.fields?.Caption3} />
              </p>
            </div>
          </div>
          <DottedAccent className="dotted-accent-bottom" />
        </div>
        <NextImage field={props.fields?.Image2} className="image-right" width={300} height={300} />
      </div>
    </div>
  );
};

/* EsteeLauderCompanies variant: ESG Highlights 3-up, or Beauty five-pillar band (no numeric values) */
export const EsteeLauderCompanies = (props: StatsCounterProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const bgSrc = props.fields?.Image1?.value?.src;
  const sectionHeading = String(props.fields?.Image1?.value?.alt || '').trim();
  const hasValues = !!(
    props.fields?.Value1?.value ||
    props.fields?.Value2?.value ||
    props.fields?.Value3?.value
  );

  // Pillar mode: Caption1–3 plus Symbol1–2 hold the five action-plan labels (no numeric values).
  const pillarLabels = !hasValues
    ? [
        props.fields?.Caption1,
        props.fields?.Caption2,
        props.fields?.Caption3,
        props.fields?.Symbol1,
        props.fields?.Symbol2,
      ].filter((f) => f?.value || isPageEditing)
    : [];

  const Stat = ({
    value,
    symbol,
    caption,
  }: {
    value: Field<string>;
    symbol: Field<string>;
    caption: Field<string>;
  }) => (
    <div className="col-lg-4 stats-col">
      {hasValues && (
        <p className="stats-value">
          <span>
            {isPageEditing ? (
              <Text field={value} />
            ) : (
              <CountUp value={parseInt(value?.value || '0', 10) || 0} />
            )}
          </span>
          {(isPageEditing || symbol?.value) && (
            <span>
              <Text field={symbol} />
            </span>
          )}
        </p>
      )}
      {(isPageEditing || caption?.value) && (
        <p className="stats-caption">
          <Text field={caption} />
        </p>
      )}
    </div>
  );

  return (
    <div
      className={`component stats-counter variant-estee-lauder-companies ${sxaStyles}${bgSrc ? ' has-bg' : ''}${!hasValues ? ' is-pillars' : ''}${/%/.test(String(sectionHeading || '')) ? ' is-pct' : ''}`}
      id={id ? id : undefined}
      style={bgSrc ? { backgroundImage: `url(${bgSrc})` } : undefined}
    >
      {(isPageEditing || bgSrc) && (
        <NextImage field={props.fields?.Image1} className="stats-bg-image" width={1600} height={600} />
      )}
      <div className="container">
        {sectionHeading && (
          <h2 className="stats-section-title">{sectionHeading}</h2>
        )}
        {pillarLabels.length > 0 ? (
          <div className="stats-pillars-band">
            <div className="row gx-0">
              {pillarLabels.map((caption, i) => (
                <div
                  key={i}
                  className={`stats-col col-6 col-md ${pillarLabels.length >= 5 ? 'col-lg' : 'col-lg-4'}`}
                >
                  <h3 className="stats-caption stats-caption--pillar">
                    <Text field={caption} />
                  </h3>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="row gx-0">
            <Stat
              value={props.fields?.Value1}
              symbol={props.fields?.Symbol1}
              caption={props.fields?.Caption1}
            />
            <Stat
              value={props.fields?.Value2}
              symbol={props.fields?.Symbol2}
              caption={props.fields?.Caption2}
            />
            <Stat
              value={props.fields?.Value3}
              symbol={props.fields?.Symbol3}
              caption={props.fields?.Caption3}
            />
          </div>
        )}
      </div>
    </div>
  );
};
