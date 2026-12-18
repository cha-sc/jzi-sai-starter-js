'use client';

import { JSX } from 'react';
import { Field, Text, Link, LinkField, useSitecore } from '@sitecore-content-sdk/nextjs';
import Head from 'next/head';

interface Fields {
  Eyebrow: Field<string>;
  Heading: Field<string>;
  Text: Field<string>;
  Link: LinkField;
  Link2?: LinkField;
  Link3?: LinkField;
  Link4?: LinkField;
  Link5?: LinkField;
  Link6?: LinkField;
  Link7?: LinkField;
  Link8?: LinkField;
  Link9?: LinkField;
}

export type HeadingCtaProps = {
  params: { [key: string]: string };
  fields: Fields;
};

export const Default = (props: HeadingCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div className={`component heading-cta ${sxaStyles}`} id={id ? id : undefined}>
      <div className="container">
        <div className="row gx-5">
          <div className="col">
            <div className="heading-content-wrapper">
              <h6 className="eyebrow-accent">
                <Text field={props.fields?.Eyebrow} />
              </h6>
              <h2 className="display-4 fw-bold">
                <Text field={props.fields?.Heading} />
              </h2>
              <p>
                <Text field={props.fields?.Text} />
              </p>
            </div>
          </div>
          <div className="col-12 pt-lg-5 col-lg-auto">
            {(isPageEditing || props.fields?.Link?.value?.href) && (
              <Link field={props.fields.Link} className="button button-main" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Compact = (props: HeadingCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div className={`component heading-cta compact ${sxaStyles}`} id={id ? id : undefined}>
      <div className="container">
        <div className="row">
          <div className="col">
            <div className="heading-content-wrapper">
              <h6 className="eyebrow-accent">
                <Text field={props.fields?.Eyebrow} />
              </h6>
              <h2 className="display-6 fw-bold">
                <Text field={props.fields?.Heading} />
              </h2>
              <p>
                <Text field={props.fields?.Text} />
              </p>
            </div>
            {(isPageEditing || props.fields?.Link?.value?.href) && (
              <Link field={props.fields.Link} className="button button-main" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PageHeading = (props: HeadingCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <>
      <Head>
        <meta property="og:description" content={props.fields?.Text.value} />
        <meta property="og:name" content={props.fields?.Heading?.value} />
        <meta property="og:title" content={props.fields?.Heading?.value} />
        <meta property="og:type" content="page" />
      </Head>
      <div className={`component heading-cta ${sxaStyles}`} id={id ? id : undefined}>
        <div className="container container-wide">
          <div className="row gx-5">
            <div className="col">
              <div className="heading-content-wrapper">
                <h6 className="eyebrow-accent">
                  <Text field={props.fields?.Eyebrow} />
                </h6>
                <h1 className="display-1 fw-bold">
                  <Text field={props.fields?.Heading} />
                </h1>
                <p>
                  <Text field={props.fields?.Text} />
                </p>
              </div>
            </div>
            <div className="col-12 pt-lg-5 col-lg-auto">
              {(isPageEditing || props.fields?.Link?.value?.href) && (
                <Link field={props.fields.Link} className="button button-main" />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export const Centered = (props: HeadingCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div className={`component heading-cta ${sxaStyles}`} id={id ? id : undefined}>
      <div className="container">
        <div className="heading-content-wrapper mx-auto text-center">
          <h6 className="eyebrow-accent">
            <Text field={props.fields?.Eyebrow} />
          </h6>
          <h2 className="display-4 fw-bold">
            <Text field={props.fields?.Heading} />
          </h2>
          <p>
            <Text field={props.fields?.Text} />
          </p>
          {(isPageEditing || props.fields?.Link?.value?.href) && (
            <Link field={props.fields.Link} className="button button-main" />
          )}
        </div>
      </div>
    </div>
  );
};

/* AspenTech heading band */
export const AspenTech = (props: HeadingCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div className={`component heading-cta variant-aspentech ${sxaStyles}`} id={id ? id : undefined}>
      {(props.fields?.Heading?.value || isPageEditing) && (
        <h2>
          <Text field={props.fields.Heading} />
        </h2>
      )}
      {(props.fields?.Text?.value || isPageEditing) && (
        <p>
          <Text field={props.fields.Text} />
        </p>
      )}
      {(isPageEditing || props.fields?.Link?.value?.href) && <Link field={props.fields.Link} />}
    </div>
  );
};

/* AspenTechBrandStrip: blue strip, single heading */
export const AspenTechBrandStrip = (props: HeadingCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div
      className={`component heading-cta variant-aspentech-brand ${sxaStyles}`}
      id={id ? id : undefined}
    >
      {(props.fields?.Heading?.value || isPageEditing) && (
        <h2>
          <Text field={props.fields.Heading} />
        </h2>
      )}
    </div>
  );
};

/* AspenTechMultiCta: heading plus capability buttons from Text + Link */
export const AspenTechMultiCta = (props: HeadingCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const chips = String(props.fields?.Text?.value || '')
    .split(/[.;]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const links = [
    props.fields?.Link,
    props.fields?.Link2,
    props.fields?.Link3,
    props.fields?.Link4,
    props.fields?.Link5,
    props.fields?.Link6,
    props.fields?.Link7,
    props.fields?.Link8,
    props.fields?.Link9,
  ].filter((l) => l?.value?.href);
  const cta = [...links].reverse().find((l) => /learn more/i.test(String(l?.value?.text || '')));
  const products = links.filter((l) => l !== cta);

  return (
    <div
      className={`component heading-cta variant-aspentech-multi ${sxaStyles}`}
      id={id ? id : undefined}
    >
      {(props.fields?.Eyebrow?.value || isPageEditing) && (
        <p className="hc-at-multi__eyebrow">
          <Text field={props.fields.Eyebrow} />
        </p>
      )}
      <div className="hc-at-multi__layout">
        <div className="hc-at-multi__row">
          {products.map((link, i) => (
            <Link
              key={i}
              field={link as LinkField}
              className={'hc-at-multi__btn' + (i === 0 ? ' is-active' : '')}
            />
          ))}
        </div>
        <div className="hc-at-multi__copy">
          {(props.fields?.Heading?.value || isPageEditing) && (
            <h2>
              <Text field={props.fields.Heading} />
            </h2>
          )}
          {chips.map((chip) => (
            <p key={chip} className="hc-at-multi__check">
              {chip}
            </p>
          ))}
          {(cta?.value?.href || isPageEditing) && cta && (
            <Link field={cta as LinkField} className="hc-at-multi__cta" />
          )}
        </div>
      </div>
    </div>
  );
};
