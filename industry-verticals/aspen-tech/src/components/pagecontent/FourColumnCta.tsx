'use client';

import { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  Text,
  Link,
  useSitecore,
  NextImage,
} from '@sitecore-content-sdk/nextjs';
import useVisibility from 'src/hooks/useVisibility';

interface Fields {
  Title1: Field<string>;
  Text1: Field<string>;
  Image1: ImageField;
  Link1: LinkField;
  Title2: Field<string>;
  Text2: Field<string>;
  Image2: ImageField;
  Link2: LinkField;
  Title3: Field<string>;
  Text3: Field<string>;
  Image3: ImageField;
  Link3: LinkField;
  Title4: Field<string>;
  Text4: Field<string>;
  Image4: ImageField;
  Link4: LinkField;
  Title5?: Field<string>;
  Text5?: Field<string>;
  Image5?: ImageField;
  Link5?: LinkField;
  Title6?: Field<string>;
  Text6?: Field<string>;
  Image6?: ImageField;
  Link6?: LinkField;
}

export type FourColumnCtaProps = {
  params: { [key: string]: string };
  fields: Fields;
};

export const Default = (props: FourColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  const Column = ({
    image,
    title,
    text,
    link,
    delay,
  }: {
    image: ImageField;
    title: Field<string>;
    text: Field<string>;
    link: LinkField;
    delay?: number;
  }) => {
    const [isVisible, domRef] = useVisibility(delay);
    return (
      <div
        className={`col-sm-12 col-lg-3 ${
          !isPageEditing ? `fade-section ${isVisible ? 'is-visible' : ''}` : ''
        }`}
        ref={domRef}
      >
        <Link field={link}>
          <div className="content-wrapper">
            <NextImage field={image} width={300} height={300} />
            <div className="text-wrapper">
              <h2>
                <Text field={title} />
              </h2>
              <p>
                <Text field={text} />
              </p>
            </div>
          </div>
        </Link>
      </div>
    );
  };

  return (
    <div
      className={`component component-spaced four-column-cta ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container">
        <div className="row">
          <Column
            image={props.fields.Image1}
            title={props.fields.Title1}
            text={props.fields.Text1}
            link={props.fields.Link1}
          />
          <Column
            image={props.fields.Image2}
            title={props.fields.Title2}
            text={props.fields.Text2}
            link={props.fields.Link2}
            delay={500}
          />
          <Column
            image={props.fields.Image3}
            title={props.fields.Title3}
            text={props.fields.Text3}
            link={props.fields.Link3}
            delay={1000}
          />
          <Column
            image={props.fields.Image4}
            title={props.fields.Title4}
            text={props.fields.Text4}
            link={props.fields.Link4}
            delay={1500}
          />
        </div>
      </div>
    </div>
  );
};

const fourCols = (fields: Fields) =>
  [
    { image: fields.Image1, title: fields.Title1, text: fields.Text1, link: fields.Link1 },
    { image: fields.Image2, title: fields.Title2, text: fields.Text2, link: fields.Link2 },
    { image: fields.Image3, title: fields.Title3, text: fields.Text3, link: fields.Link3 },
    { image: fields.Image4, title: fields.Title4, text: fields.Text4, link: fields.Link4 },
    { image: fields.Image5, title: fields.Title5, text: fields.Text5, link: fields.Link5 },
    { image: fields.Image6, title: fields.Title6, text: fields.Text6, link: fields.Link6 },
  ].filter((c) => c.title?.value || c.image?.value?.src);

/* AspenTech: In Action photo+heading cards, first title as the section heading */
export const AspenTech = (props: FourColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const fields = props.fields || ({} as Fields);
  const rightCards = [
    { image: fields.Image1, title: fields.Title2, link: fields.Link2 },
    { image: fields.Image3, title: fields.Title4, link: fields.Link4 },
  ].filter((c) => c.title?.value || c.image?.value?.src);

  return (
    <div
      className={`component four-column-cta variant-aspentech ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="fcc-at__layout">
        <div className="fcc-at__left">
          {(fields.Title1?.value || isPageEditing) && (
            <h2 className="fcc-at__title">
              <Text field={fields.Title1} />
            </h2>
          )}
          {(fields.Image2?.value?.src || isPageEditing) && (
            <NextImage field={fields.Image2} width={538} height={160} />
          )}
          {(fields.Title3?.value || isPageEditing) && (
            <h2 className="fcc-at__title fcc-at__title--sub">
              <Text field={fields.Title3} />
            </h2>
          )}
        </div>
        <div className="fcc-at__grid">
          {rightCards.map((card, i) => (
            <div className="fcc-at__card" key={i}>
              {(card.image?.value?.src || isPageEditing) && (
                <NextImage field={card.image} width={460} height={242} />
              )}
              {(card.link?.value?.href || isPageEditing) && <Link field={card.link} />}
              {(card.title?.value || isPageEditing) && (
                <h3>
                  <Text field={card.title} />
                </h3>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* AspenTechStacked: Artificial Intelligence stacked photo + text rows */
export const AspenTechStacked = (props: FourColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const fields = props.fields || ({} as Fields);
  const rows = [
    { image: fields.Image1, kicker: fields.Title1, title: fields.Title2, text: fields.Text2, link: fields.Link2 },
    { image: fields.Image2, kicker: fields.Title3, title: fields.Title3, text: fields.Text3, link: fields.Link3 },
    { image: fields.Image3, kicker: fields.Title4, title: fields.Title4, text: fields.Text4, link: fields.Link4 },
  ].filter((c) => c.title?.value || c.kicker?.value || c.image?.value?.src);

  return (
    <div
      className={`component four-column-cta variant-aspentech-stacked ${sxaStyles}`}
      id={id ? id : undefined}
    >
      {rows.map((row, i) => {
        const mediaSrc = row.image?.value?.src;
        const body = (
          <>
            {(mediaSrc || isPageEditing) && (
              <div
                className="fcc-at-stacked__media"
                style={mediaSrc ? { backgroundImage: `url("${mediaSrc}")` } : undefined}
              />
            )}
            <div>
              {(row.kicker?.value || isPageEditing) && (
                <h2 className="fcc-at-stacked__heading">
                  <Text field={row.kicker} />
                </h2>
              )}
              {(row.title?.value || isPageEditing) && row.title?.value !== row.kicker?.value && (
                <h2 className="fcc-at-stacked__sub">
                  <Text field={row.title} />
                </h2>
              )}
            </div>
          </>
        );
        return row.link && (row.link.value?.href || isPageEditing) ? (
          <div className="fcc-at-stacked__row" key={i}>
            <Link field={row.link} className="fcc-at-stacked__hit">
              {body}
            </Link>
            {(row.text?.value || isPageEditing) && (
              <Link field={row.link} className="fcc-at-stacked__more">
                <Text field={row.text} />
              </Link>
            )}
          </div>
        ) : (
          <div className="fcc-at-stacked__row" key={i}>
            {body}
          </div>
        );
      })}
    </div>
  );
};

/* AspenTechTrendingBlue: brand-blue Trending band, 4 resource cards */
export const AspenTechTrendingBlue = (props: FourColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const fields = props.fields || ({} as Fields);
  const cards = [
    { image: fields.Image1, kicker: fields.Title2, title: fields.Text1, link: fields.Link1 },
    { image: fields.Image2, kicker: fields.Title3, title: fields.Text2, link: fields.Link2 },
    { image: fields.Image3, kicker: fields.Title4, title: fields.Text3, link: fields.Link3 },
    { image: fields.Image4, kicker: fields.Title4, title: fields.Text4, link: fields.Link4 },
  ].filter((c) => c.title?.value || c.image?.value?.src);

  return (
    <div
      className={`component four-column-cta variant-aspentech-trending ${sxaStyles}`}
      id={id ? id : undefined}
    >
      {(fields.Title1?.value || isPageEditing) && (
        <h2 className="fcc-at-trend__title">
          <Text field={fields.Title1} />
        </h2>
      )}
      <div className="fcc-at-trend__grid">
        {cards.map((card, i) => (
          <div className="fcc-at-trend__card" key={i}>
            {(card.image?.value?.src || isPageEditing) && (
              <NextImage field={card.image} width={400} height={220} />
            )}
            {(card.link?.value?.href || isPageEditing) && (
              <Link field={card.link} className="fcc-at-trend__hit">
                {(card.kicker?.value || isPageEditing) && (
                  <h3>
                    <Text field={card.kicker} />
                  </h3>
                )}
                {(card.title?.value || isPageEditing) && (
                  <span>
                    <Text field={card.title} />
                  </span>
                )}
              </Link>
            )}
          </div>
        ))}
      </div>
      <svg className="fcc-at-trend__bar" viewBox="0 0 1440 80" aria-hidden="true">
        <rect width="1440" height="80" fill="#0078c9" />
      </svg>
    </div>
  );
};

/* AspenTechRelated: Related Content tile row */
export const AspenTechRelated = (props: FourColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;
  const fields = props.fields || ({} as Fields);
  const cards = [
    { image: fields.Image1, title: fields.Title2, text: fields.Text1 },
    { image: fields.Image2, title: fields.Title3, text: fields.Text2 },
    { image: fields.Image3, title: fields.Title4, text: fields.Text3 },
    { image: fields.Image4, title: fields.Title5, text: fields.Text4 },
    { image: fields.Image5, title: fields.Title6, text: fields.Text5 },
    { image: fields.Image6, title: fields.Text6, text: fields.Text6 },
  ].filter((c) => c.image?.value?.src || c.text?.value);

  return (
    <div
      className={`component four-column-cta variant-aspentech-related ${sxaStyles}`}
      id={id ? id : undefined}
    >
      {(fields.Title1?.value || isPageEditing) && (
        <p className="fcc-at-rel__title">
          <Text field={fields.Title1} />
        </p>
      )}
      <div className="fcc-at-rel__grid">
        {cards.map((card, i) => (
          <div className="fcc-at-rel__card" key={i}>
            {(card.image?.value?.src || isPageEditing) && (
              <NextImage field={card.image as ImageField} width={400} height={220} />
            )}
            {(card.text?.value || isPageEditing) && (
              <p>
                <Text field={card.text} />
              </p>
            )}
          </div>
        ))}
        {(fields.Link1?.value?.href || isPageEditing) && (
          <Link field={fields.Link1} className="fcc-at-rel__more button" />
        )}
      </div>
    </div>
  );
};
