'use client';

import { AppPlaceholder, ComponentMap, ImageField, NextImage, useSitecore } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import { JSX } from 'react';

export type HeaderProps = ComponentProps & {
  fields: {
    LogoImage: ImageField;
  };
  componentMap: ComponentMap;
};

export const Default = (props: HeaderProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();

  return (
    <div className={`component header ${props.params.styles?.trimEnd()}`} id={id ? id : undefined}>
      <div className={`container container-${props.params?.ContainerWidth?.toLowerCase()}-fluid`}>
        <div className="row align-items-center">
          <div className="col-auto">
            <AppPlaceholder name="header-left" rendering={props.rendering} page={page} componentMap={props.componentMap} />
          </div>
          <div className="col">
            <AppPlaceholder name="header-right" rendering={props.rendering} page={page} componentMap={props.componentMap} />
          </div>
        </div>
      </div>
    </div>
  );
};



export const WithLogoImage = (props: HeaderProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const { page } = useSitecore();
  
  return (
    <div className={`component header ${sxaStyles}`} id={id ? id : undefined}>
      <div className={`container container-${props.params?.ContainerWidth?.toLowerCase()}-fluid`}>
        <div className="row align-items-center">
          <div className="col-auto">
            <a href="/"><NextImage field={props.fields.LogoImage} width={200} height={50} /></a>
          </div>
          <div className="col">
            <AppPlaceholder name="header-right" rendering={props.rendering} page={page} componentMap={props.componentMap} />
          </div>
        </div>
      </div>
    </div>
  );
};

// harness:header-kit:start Header AspenTech
/* AspenTech variant: desktop header for 1400px+ demos — wordmark row + split main nav. */
export const AspenTech = (props: HeaderProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const { page } = useSitecore();
  const isEditing = page?.mode?.isEditing;

  return (
    <div className={`component header variant-aspen-tech ${sxaStyles}`} id={id ? id : undefined}>
      <div className="aspen-tech-header-logo-row">
        <a href="/" aria-label="AspenTech">
          {/* Collected wordmark: the Header LogoImage field currently holds a section still, not the brand mark. */}
          <img className="aspen-tech-header-logo" src="/aspentech-logo.svg" alt="AspenTech" width={222} height={47} />
          {isEditing ? (
            <span className="aspen-tech-header-logo-img">
              <NextImage field={props.fields.LogoImage} width={200} height={50} />
            </span>
          ) : null}
        </a>
      </div>
      <div className="aspen-tech-header-nav-band">
        <AppPlaceholder
          name="header-right"
          rendering={props.rendering}
          page={page}
          componentMap={props.componentMap}
        />
      </div>
    </div>
  );
};
// harness:header-kit:end Header AspenTech
