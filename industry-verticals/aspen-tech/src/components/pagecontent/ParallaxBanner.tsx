'use client';

import {
  Field,
  Image,
  ImageField,
  RichTextField,
  Text,
  RichText,
  Link,
  LinkField,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { BannerLayer, ParallaxBanner } from 'react-scroll-parallax';

interface Fields {
  Title: Field<string>;
  Text: RichTextField;
  BackgroundImage: ImageField;
  ForegroundImage: ImageField;
  Link: LinkField;
  VideoLink?: LinkField;
  VideoPoster?: ImageField;
}

export type ParallaxBannerProps = {
  params: { [key: string]: string };
  fields: Fields;
};

export const Default = (props: ParallaxBannerProps) => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  const BannerContentBlock = (
    <div className="parallax-banner-content-inner">
      <h1 className="display-3 fw-bold text-center mb-3">
        <Text field={props.fields.Title} />
      </h1>
      <div className="fs-5 text-center">
        <RichText field={props.fields.Text} />

        {(isPageEditing || props.fields?.Link?.value?.href) && (
          <Link field={props.fields.Link} className="button button-main mt-3" />
        )}
      </div>
    </div>
  );

  const background: BannerLayer = {
    image: `${props.fields.BackgroundImage?.value?.src}`,
    translateY: [0, 50],
    opacity: [1, 0.3],
    scale: [1.05, 1, 'easeOutCubic'],
    shouldAlwaysCompleteAnimation: true,
    className: 'parallax-banner-background',
  };

  const headline: BannerLayer = {
    translateY: [-30, 20],
    scale: [1, 1.1, 'easeOutCubic'],
    shouldAlwaysCompleteAnimation: true,
    expanded: false,
    children: BannerContentBlock,
    className: 'parallax-banner-content',
  };

  const foreground: BannerLayer = {
    image: `${props.fields.ForegroundImage?.value?.src}`,
    translateY: [0, 10],
    scale: [1, 1.1, 'easeOutCubic'],
    shouldAlwaysCompleteAnimation: true,
    className: 'parallax-banner-foreground',
  };

  return (
    <div
      className={`component parallax-banner ${isPageEditing ? 'edit-mode' : ''} ${sxaStyles}`}
      id={id ? id : undefined}
    >
      {isPageEditing ? (
        <div className="parallax-banner-inner">
          <Image field={props.fields.BackgroundImage} className="parallax-banner-background" />
          <div className="parallax-banner-content">{BannerContentBlock}</div>
          <Image field={props.fields.ForegroundImage} className="parallax-banner-foreground" />
        </div>
      ) : (
        <ParallaxBanner
          layers={[background, headline, foreground]}
          className="parallax-banner-inner"
        />
      )}
    </div>
  );
};

/* AspenTech cover band: static background, optional video from VideoLink */
export const AspenTech = (props: ParallaxBannerProps) => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const bg = props.fields?.BackgroundImage?.value?.src || props.fields?.VideoPoster?.value?.src;
  const videoSrc = props.fields?.VideoLink?.value?.href || '';

  return (
    <div
      className={`component parallax-banner variant-aspentech ${sxaStyles}`}
      id={id ? id : undefined}
      style={bg ? { backgroundImage: `url("${bg}")` } : undefined}
    >
      {!isPageEditing && videoSrc ? (
        <video className="pb-at__video" autoPlay loop muted playsInline poster={bg}>
          <source src={videoSrc} />
        </video>
      ) : null}
      <div className="pb-at__inner">
        {(props.fields?.Title?.value || isPageEditing) && (
          <h1>
            {isPageEditing ? (
              <Text field={props.fields.Title} />
            ) : (
              (() => {
                const title = String(props.fields.Title?.value || '');
                const mark = 'AVA™';
                const at = title.indexOf(mark);
                if (at < 0) return title;
                return (
                  <>
                    {title.slice(0, at + mark.length)}
                    <br />
                    {title.slice(at + mark.length).trim()}
                  </>
                );
              })()
            )}
          </h1>
        )}
        {(props.fields?.Text?.value || isPageEditing) && <RichText field={props.fields.Text} />}
        {(isPageEditing || props.fields?.Link?.value?.href) && (
          <Link field={props.fields.Link} className="button button-main mt-3" />
        )}
      </div>
    </div>
  );
};

/* AspenTechLight: inner AVA bands, blue heading on white */
export const AspenTechLight = (props: ParallaxBannerProps) => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const bg = props.fields?.BackgroundImage?.value?.src || props.fields?.VideoPoster?.value?.src;

  return (
    <div
      className={`component parallax-banner variant-aspentech variant-aspentech-light ${sxaStyles}`}
      id={id ? id : undefined}
      style={bg ? { backgroundImage: `url("${bg}")` } : undefined}
    >
      <div className="pb-at__inner">
        {(props.fields?.Title?.value || isPageEditing) && (
          <h2>
            <Text field={props.fields.Title} />
          </h2>
        )}
        {(props.fields?.Text?.value || isPageEditing) && <RichText field={props.fields.Text} />}
      </div>
    </div>
  );
};

/* AspenTechVideo: heading-less video band with lead copy */
export const AspenTechVideo = (props: ParallaxBannerProps) => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const bg = props.fields?.BackgroundImage?.value?.src || props.fields?.VideoPoster?.value?.src;
  const videoSrc = props.fields?.VideoLink?.value?.href || '';

  return (
    <div
      className={`component parallax-banner variant-aspentech variant-aspentech-video ${sxaStyles}`}
      id={id ? id : undefined}
      style={bg ? { backgroundImage: `url("${bg}")` } : undefined}
    >
      <div className="pb-at__split">
        <div className="pb-at__inner">
          {(props.fields?.Title?.value || isPageEditing) && (
            <p className="pb-at__lead">
              <Text field={props.fields.Title} />
            </p>
          )}
          {(props.fields?.Text?.value || isPageEditing) && <RichText field={props.fields.Text} />}
        </div>
        {!isPageEditing && videoSrc ? (
          <video className="pb-at__video-inline" autoPlay loop muted playsInline poster={bg}>
            <source src={videoSrc} />
          </video>
        ) : isPageEditing && props.fields?.VideoPoster ? (
          <Image field={props.fields.VideoPoster} />
        ) : null}
      </div>
    </div>
  );
};
