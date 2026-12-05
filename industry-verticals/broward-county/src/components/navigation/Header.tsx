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

// harness:header-kit:start Header BrowardCounty
/* BrowardCounty: broward.org chrome — logo | weather+a11y | SEARCH | MENU, with pencil-line dividers. Mega menu not built. */
export const BrowardCounty = (props: HeaderProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const { page } = useSitecore();

  return (
    <div className={`component header variant-broward-county ${sxaStyles}`} id={id ? id : undefined}>
      <div className="broward-header">
        <div className="broward-header__cell broward-header__logo">
          <a href="/" aria-label="Broward.org home">
            <NextImage field={props.fields.LogoImage} width={169} height={65} />
          </a>
        </div>

        <div className="broward-header__cell broward-header__tools" aria-label="Weather and accessibility">
          <span className="broward-header__weather" title="Current conditions (illustrative)">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
              <path
                fill="currentColor"
                d="M17.5 15H8a4 4 0 1 1 .4-7.98A5.5 5.5 0 0 1 19 10.5a3.5 3.5 0 0 1-1.5 6.5z"
              />
            </svg>
            <span>77°</span>
          </span>
          <a
            className="broward-header__a11y"
            href="https://www.broward.org/"
            target="_blank"
            rel="noreferrer"
            aria-label="Accessibility and language options"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
              <circle cx="12" cy="4.5" r="2" fill="currentColor" />
              <path
                fill="currentColor"
                d="M12 7c-2.2 0-4 1.2-4 3v2h2v8h2.5v-5h1V20H16v-8h2v-2c0-1.8-1.8-3-4-3z"
              />
            </svg>
            <span className="broward-header__a11y-sep" aria-hidden="true">
              /
            </span>
            <span className="broward-header__a11y-lang" aria-hidden="true">
              文A
            </span>
          </a>
        </div>

        <div className="broward-header__spacer" aria-hidden="true" />

        <div className="broward-header__cell broward-header__search">
          <a
            className="broward-header__search-link"
            href="https://www.broward.org/search"
            target="_blank"
            rel="noreferrer"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#c9a227" strokeWidth="2" />
              <path d="M15.5 15.5 21 21" fill="none" stroke="#c9a227" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span>SEARCH</span>
          </a>
        </div>

        <div className="broward-header__cell broward-header__menu">
          <AppPlaceholder
            name="header-right"
            rendering={props.rendering}
            page={page}
            componentMap={props.componentMap}
          />
        </div>
      </div>
    </div>
  );
};
// harness:header-kit:end Header BrowardCounty
