'use client';

import { useState, JSX } from 'react';
import {
  ComponentParams,
  ComponentRendering,
  Field,
  ImageField,
  RichTextField,
  LinkField,
  Text,
  Link,
  RichText,
  useSitecore,
  NextImage,
} from '@sitecore-content-sdk/nextjs';

interface Fields {
  Title: Field<string>;
  Text: RichTextField;
  Image: ImageField;
  Link: LinkField;
  Video: ImageField;
}

export type CarouselItemProps = {
  id: string;
  fields: Fields;
};

interface CarouselComponentProps {
  rendering: ComponentRendering & { params: ComponentParams };
  params: ComponentParams;
  fields: {
    items: CarouselItemProps[];
  };
}

export const Default = (props: CarouselComponentProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const [index, setIndex] = useState(0);
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;

  const handleNext = () => {
    setIndex((prevIndex) => (prevIndex < props.fields.items.length - 1 ? prevIndex + 1 : 0));
  };

  const handlePrev = () => {
    setIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : props.fields.items.length - 1));
  };

  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <section className={`component carousel ${sxaStyles}`} id={id ? id : undefined}>
      <div className="carousel-inner">
        {props.fields.items.map((item, i) => (
          <div key={i} className={'carousel-item ' + (i == index ? 'active' : '')}>
            {!isPageEditing && item.fields?.Video?.value?.src ? (
              <video
                className="object-fit-cover d-block w-100 h-100"
                key={item.id}
                autoPlay={true}
                loop={true}
                muted
                playsInline
                poster={item.fields.Image?.value?.src}
              >
                <source src={item.fields.Video.value.src} type="video/webm" />
              </video>
            ) : (
              <NextImage
                field={item.fields.Image}
                className="object-fit-cover d-block w-100 h-100"
                width={1920}
                height={800}
              />
            )}

            <div className="side-content">
              <div className="container">
                <div className="col-lg-5 col-md-6 offset-md-6 offset-lg-7">
                  <h1 className="display-6 fw-bold">
                    <Text field={item.fields.Title}></Text>
                  </h1>
                  <RichText field={item.fields.Text}></RichText>
                  {!isPageEditing && item.fields?.Link?.value?.href && (
                    <Link field={item.fields.Link} className="button button-accent"></Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <ol className="carousel-indicators">
        {props.fields.items.map((_item, i) => (
          <li
            key={i}
            aria-label="Slide"
            className={i == index ? 'active' : ''}
            onClick={() => setIndex(i)}
          ></li>
        ))}
      </ol>
      <button
        className="carousel-control-prev"
        type="button"
        data-bs-target="#carouselExampleCaptions"
        data-bs-slide="prev"
        onClick={handlePrev}
      >
        <span className="carousel-control-prev-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor">
            <path d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
          </svg>
        </span>
        <span className="visually-hidden">Previous</span>
      </button>
      <button
        className="carousel-control-next"
        type="button"
        data-bs-target="#carouselExampleCaptions"
        data-bs-slide="next"
        onClick={handleNext}
      >
        <span className="carousel-control-next-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z" />
          </svg>
        </span>
        <span className="visually-hidden">Next</span>
      </button>
    </section>
  );
};

/** AspenTech home hero: dark full-bleed video/slider, left copy, right slide tabs, yellow accent. */
export const AspenTech = (props: CarouselComponentProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const [index, setIndex] = useState(0);
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const seen = new Set<string>();
  const items = (props.fields?.items || []).filter((item) => {
    const title = item.fields?.Title?.value || item.id;
    if (seen.has(title)) return false;
    seen.add(title);
    return true;
  });
  const sxaStyles = `${props.params?.styles || ''}`;
  const paragraphsOf = (html?: string) =>
    String(html || '')
      .split(/<\/p>/i)
      .map((chunk) => chunk.replace(/<[^>]+>/g, '').trim())
      .filter(Boolean);

  return (
    <section
      className={`component carousel carousel-aspentech ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="carousel-aspentech__stage">
        <div
          className="carousel-aspentech__track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {items.map((item, i) => {
            const poster = item.fields?.Image?.value?.src;
            const videoSrc = item.fields?.Video?.value?.src;
            const ctaText = item.fields?.Link?.value?.text || '';
            const ctaIsButton = /explore/i.test(ctaText);
            return (
              <div
                key={item.id || i}
                className={'carousel-aspentech__slide' + (i === index ? ' is-active' : '')}
                style={!videoSrc && poster ? { backgroundImage: `url("${poster}")` } : undefined}
              >
                {!isPageEditing && videoSrc ? (
                  <video
                    className="carousel-aspentech__media"
                    key={item.id}
                    autoPlay={i === index}
                    loop
                    muted
                    playsInline
                    poster={poster}
                  >
                    <source src={videoSrc} type="video/webm" />
                    <source src={videoSrc} type="video/mp4" />
                  </video>
                ) : isPageEditing ? (
                  <NextImage
                    field={item.fields.Image}
                    className="carousel-aspentech__media"
                    width={1920}
                    height={900}
                  />
                ) : null}
                <div className="carousel-aspentech__copy">
                  <h1 className="carousel-aspentech__title">
                    <Text field={item.fields.Title} />
                  </h1>
                  <div className="carousel-aspentech__body">
                    <RichText field={item.fields.Text} />
                  </div>
                  {(item.fields?.Link?.value?.href || isPageEditing) && (
                    <Link
                      field={item.fields.Link}
                      className={ctaIsButton ? 'carousel-aspentech__cta' : 'carousel-aspentech__more'}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <ul className="carousel-aspentech__tabs" role="tablist">
          {items.map((item, i) => {
            const paras = paragraphsOf(item.fields?.Text?.value);
            const tabTitle = paras[0] || item.fields?.Title?.value || '';
            const tabText =
              i === 0
                ? item.fields?.Title?.value || paras[1] || ''
                : paras[1] || item.fields?.Title?.value || '';
            return (
            <li key={item.id || i} role="presentation">
              <div
                role="tab"
                tabIndex={0}
                aria-selected={i === index}
                className={'carousel-aspentech__tab' + (i === index ? ' is-active' : '')}
                onClick={() => setIndex(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setIndex(i);
                }}
              >
                <h2 className="carousel-aspentech__tab-title">{tabTitle}</h2>
                <div className="carousel-aspentech__tab-text">
                  <p>{tabText}</p>
                </div>
              </div>
            </li>
            );
          })}
        </ul>
        <p className="carousel-aspentech__ticker">
          Emerson Advances Industrial AI Platform with New Agentic Capabilities{' '}
          <a
            className="carousel-aspentech__more"
            href="https://www.emerson.com/en/corporate/news/2026/emerson-advances-industrial-ai-platform-new-agentic-capabilities"
          >
            Learn more.
          </a>
        </p>
        <ol className="carousel-aspentech__dots">
          {items.map((_item, i) => (
            <li key={i}>
              <button
                type="button"
                aria-label={`Slide ${i + 1}`}
                className={i === index ? 'is-active' : ''}
                onClick={() => setIndex(i)}
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
