'use client';

import { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  RichTextField,
  Text,
  RichText,
  Link,
  useSitecore,
  NextImage,
} from '@sitecore-content-sdk/nextjs';

interface Fields {
  Title: Field<string>;
  Text: RichTextField;
  Image: ImageField;
  Link?: LinkField;
  Link2?: LinkField;
  Link3?: LinkField;
}

export type AppPromoProps = {
  params: { [key: string]: string };
  fields: Fields;
};

export const Default = (props: AppPromoProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div className={`component app-promo ${sxaStyles}`} id={id ? id : undefined}>
      <div className="container">
        <div className="row row-gap-5 align-items-center g-5">
          <div className="col-lg-6 text-center text-lg-start">
            <h1 className="display-6 fw-bold mb-3">
              <Text field={props.fields.Title} />
            </h1>
            <div className="col-lg-10 fs-5">
              <RichText field={props.fields.Text} />
            </div>
          </div>
          <div className="col-md-10 mx-auto col-lg-6 image-wrapper">
            <NextImage
              field={props.fields.Image}
              className={`${isPageEditing ? 'd-block' : 'd-none'} mx-lg-auto img-fluid`}
              width={700}
              height={700}
            />
            <img
              src={props.fields.Image.value?.src}
              alt={props.fields.Image.value?.alt as string}
              loading="lazy"
              className={`${isPageEditing ? 'd-none' : 'd-block'} mx-lg-auto img-fluid`}
              style={{ transformOrigin: 'bottom' }}
            ></img>
          </div>
        </div>
      </div>
    </div>
  );
};

const AppPromoAspen = (
  props: AppPromoProps,
  imageSide: 'left' | 'right',
  titleAsHeading = true
): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const variantClass =
    imageSide === 'left' ? 'variant-aspentech-image-left' : 'variant-aspentech-image-right';
  const TitleTag = titleAsHeading ? 'h2' : 'p';
  const text = (
    <div>
      {(props.fields?.Title?.value || isPageEditing) && (
        <TitleTag className={titleAsHeading ? undefined : 'ap-at__title'}>
          <Text field={props.fields.Title} />
        </TitleTag>
      )}
      {(props.fields?.Text?.value || isPageEditing) && (
        <div className="ap-at__text">
          <RichText field={props.fields.Text} />
        </div>
      )}
      {(props.fields?.Link?.value?.href || isPageEditing) && props.fields?.Link && (
        <Link field={props.fields.Link} />
      )}
      {(props.fields?.Link2?.value?.href || isPageEditing) && props.fields?.Link2 && (
        <Link field={props.fields.Link2} />
      )}
      {(props.fields?.Link3?.value?.href || isPageEditing) && props.fields?.Link3 && (
        <Link field={props.fields.Link3} />
      )}
    </div>
  );
  const media = (props.fields?.Image?.value?.src || isPageEditing) && (
    <NextImage field={props.fields.Image} width={700} height={480} />
  );

  return (
    <div className={`component app-promo variant-aspentech ${variantClass} ${sxaStyles}`} id={id ? id : undefined}>
      <div className="ap-at">
        {imageSide === 'left' ? (
          <>
            {media}
            {text}
          </>
        ) : (
          <>
            {text}
            {media}
          </>
        )}
      </div>
    </div>
  );
};

/* AspenTech App Promo: text left, photo right */
export const AspenTech = (props: AppPromoProps): JSX.Element => AppPromoAspen(props, 'right');

/* AspenTechImageLeft: photo left */
export const AspenTechImageLeft = (props: AppPromoProps): JSX.Element => AppPromoAspen(props, 'left');

/* AspenTechImageRight: photo right */
export const AspenTechImageRight = (props: AppPromoProps): JSX.Element => AppPromoAspen(props, 'right');

/* AspenTechAction: AVA heading-less split, photo right */
export const AspenTechAction = (props: AppPromoProps): JSX.Element =>
  AppPromoAspen(props, 'right', false);

/* AspenTechDifference: AVA heading-less split, photo left */
export const AspenTechDifference = (props: AppPromoProps): JSX.Element =>
  AppPromoAspen(props, 'left', false);

/* AspenTechAdvisors: AVA advisors band with photo and links */
export const AspenTechAdvisors = (props: AppPromoProps): JSX.Element =>
  AppPromoAspen(props, 'right', false);
