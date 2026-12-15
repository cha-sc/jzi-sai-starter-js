'use client';

import { JSX } from 'react';
import {
  Field,
  LinkField,
  Text,
  Link as ContentSdkLink,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type DualPromoFields = {
  leftTitle?: { jsonValue?: Field<string> };
  leftLink?: { jsonValue?: LinkField };
  rightTitle?: { jsonValue?: Field<string> };
  rightText?: { jsonValue?: Field<string> };
  rightLink?: { jsonValue?: LinkField };
};

export type DualPromoProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: DualPromoFields | null;
    };
  };
};

const DualPromoInner = (props: DualPromoProps): JSX.Element | null => {
  const id = props.params?.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const ds = props.fields?.data?.datasource;

  if (!ds) {
    return isEditing ? (
      <div className={`component dual-promo ${sxaStyles}`} id={id || undefined}>
        DualPromo: select a datasource
      </div>
    ) : null;
  }

  const leftTitle = ds.leftTitle?.jsonValue;
  const leftLink = ds.leftLink?.jsonValue;
  const rightTitle = ds.rightTitle?.jsonValue;
  const rightText = ds.rightText?.jsonValue;
  const rightLink = ds.rightLink?.jsonValue;

  return (
    <div className={`component dual-promo ${sxaStyles}`} id={id || undefined}>
      <div className="container">
        <div className="dual-promo__grid">
          <div className="dual-promo__col">
            {(leftTitle?.value || isEditing) && (
              <h2 className="dual-promo__title">
                <Text field={leftTitle} />
              </h2>
            )}
            {(leftLink?.value?.href || isEditing) && (
              <ContentSdkLink field={leftLink!} className="dual-promo__link" />
            )}
          </div>
          <div className="dual-promo__divider" aria-hidden="true" />
          <div className="dual-promo__col">
            {(rightTitle?.value || isEditing) && (
              <h2 className="dual-promo__title">
                <Text field={rightTitle} />
              </h2>
            )}
            {(rightText?.value || isEditing) && (
              <p className="dual-promo__text">
                <Text field={rightText} />
              </p>
            )}
            {(rightLink?.value?.href || isEditing) && (
              <ContentSdkLink field={rightLink!} className="dual-promo__link" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Default = DualPromoInner;
export const EsteeLauderCompanies = DualPromoInner;
