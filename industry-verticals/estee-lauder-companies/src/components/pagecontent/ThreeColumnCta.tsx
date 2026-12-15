'use client';

import { JSX } from 'react';
import {
  Field,
  ImageField,
  Text,
  LinkField,
  Link,
  useSitecore,
  NextImage,
} from '@sitecore-content-sdk/nextjs';
import useVisibility from 'src/hooks/useVisibility';

interface Fields {
  Text1: Field<string>;
  SubText1: Field<string>;
  Image1: ImageField;
  Link1: LinkField;
  Text2: Field<string>;
  SubText2: Field<string>;
  Image2: ImageField;
  Link2: LinkField;
  Text3: Field<string>;
  SubText3: Field<string>;
  Image3: ImageField;
  Link3: LinkField;
}

export type ThreeColumnCtaProps = {
  params: { [key: string]: string };
  fields: Fields;
};

export const Default = (props: ThreeColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  const Column = ({
    image,
    text,
    subText,
    link,
    delay,
  }: {
    image: ImageField;
    text: Field<string>;
    subText: Field<string>;
    link: LinkField;
    delay?: number;
  }) => {
    const [isVisible, domRef] = useVisibility(delay);
    const buttonStyle = props.params?.ButtonStyle
      ? `button-${props.params.ButtonStyle.toLowerCase()}`
      : 'button-main';

    return (
      <div
        className={`col-sm-12 col-lg-4 ${
          !isPageEditing ? `fade-section ${isVisible ? 'is-visible' : ''}` : ''
        } `}
        ref={domRef}
      >
        <div className="content-wrapper">
          <NextImage field={image} width={400} height={400} />
          <h2>
            <Text field={text} />
          </h2>
          <p>
            <Text field={subText} />
          </p>
          {(isPageEditing || link?.value?.href) && (
            <Link field={link} className={`button ${buttonStyle}`} />
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`component component-spaced three-column-cta ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container">
        <div className="row">
          <Column
            image={props.fields.Image1}
            text={props.fields.Text1}
            subText={props.fields.SubText1}
            link={props.fields.Link1}
          />
          <Column
            image={props.fields.Image2}
            text={props.fields.Text2}
            subText={props.fields.SubText2}
            link={props.fields.Link2}
            delay={500}
          />
          <Column
            image={props.fields.Image3}
            text={props.fields.Text3}
            subText={props.fields.SubText3}
            link={props.fields.Link3}
            delay={1000}
          />
        </div>
      </div>
    </div>
  );
};

export const WithIcons = (props: ThreeColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  const Column = ({
    image,
    text,
    subText,
    link,
    delay,
  }: {
    image: ImageField;
    text: Field<string>;
    subText: Field<string>;
    link: LinkField;
    delay?: number;
  }) => {
    const [isVisible, domRef] = useVisibility(delay);
    return (
      <div
        className={`col-sm-12 col-lg-4 ${
          !isPageEditing ? `fade-section ${isVisible ? 'is-visible' : ''}` : ''
        } `}
        ref={domRef}
      >
        <Link field={link} className="wrapper-link">
          <div className="content-wrapper">
            <div className="image-wrapper mb-5">
              <NextImage field={image} width={32} height={32} />
            </div>
            <h2>
              <Text field={text} />
            </h2>
            <p>
              <Text field={subText} />
            </p>
          </div>
        </Link>
      </div>
    );
  };

  return (
    <div
      className={`component component-spaced three-column-cta with-icons ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container">
        <div className="row gx-0">
          <Column
            image={props.fields.Image1}
            text={props.fields.Text1}
            subText={props.fields.SubText1}
            link={props.fields.Link1}
          />
          <Column
            image={props.fields.Image2}
            text={props.fields.Text2}
            subText={props.fields.SubText2}
            link={props.fields.Link2}
            delay={500}
          />
          <Column
            image={props.fields.Image3}
            text={props.fields.Text3}
            subText={props.fields.SubText3}
            link={props.fields.Link3}
            delay={1000}
          />
        </div>
      </div>
    </div>
  );
};

export const WithIconsCompact = (props: ThreeColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  const Column = ({
    image,
    text,
    subText,
    link,
    delay,
  }: {
    image: ImageField;
    text: Field<string>;
    subText: Field<string>;
    link: LinkField;
    delay?: number;
  }) => {
    const [isVisible, domRef] = useVisibility(delay);
    return (
      <div
        className={`col-sm-12 col-lg-4 ${
          !isPageEditing ? `fade-section ${isVisible ? 'is-visible' : ''}` : ''
        } `}
        ref={domRef}
      >
        <Link field={link} className="wrapper-link">
          <div className="content-wrapper">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="image-wrapper">
                <NextImage field={image} width={32} height={32} />
              </div>
              <h2 className="eyebrow-accent mb-0 mt-2">
                <Text field={text} />
              </h2>
            </div>
            <p>
              <Text field={subText} />
            </p>
          </div>
        </Link>
      </div>
    );
  };

  return (
    <div
      className={`component component-spaced three-column-cta with-icons with-icons-compact ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container">
        <div className="row gx-0">
          <Column
            image={props.fields.Image1}
            text={props.fields.Text1}
            subText={props.fields.SubText1}
            link={props.fields.Link1}
          />
          <Column
            image={props.fields.Image2}
            text={props.fields.Text2}
            subText={props.fields.SubText2}
            link={props.fields.Link2}
            delay={500}
          />
          <Column
            image={props.fields.Image3}
            text={props.fields.Text3}
            subText={props.fields.SubText3}
            link={props.fields.Link3}
            delay={1000}
          />
        </div>
      </div>
    </div>
  );
};

/* EsteeLauderCompanies variant: Latest News 3-up cards (image, title, excerpt, text link) */
export const EsteeLauderCompanies = (props: ThreeColumnCtaProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const { page } = useSitecore();
  const isPageEditing = page.mode.isEditing;
  const sxaStyles = `${props.params?.styles || ''}`;

  // Shared template has no Title; Home Latest News opts in via ShowSectionHeader=1 (already set on Home).
  const showSectionHeader = String(props.params?.ShowSectionHeader || '') === '1';
  // Investors carousel-style cards use bordered “button” links (ShowButtons=1).
  const showButtons = String(props.params?.ShowButtons || '') === '1';

  const ColumnEl = ({
    image,
    text,
    subText,
    link,
  }: {
    image: ImageField;
    text: Field<string>;
    subText: Field<string>;
    link: LinkField;
  }) => (
    <div className="col-sm-12 col-lg-4">
      <div className="content-wrapper">
        {(isPageEditing || image?.value?.src) && (
          <div className="image-wrapper">
            <NextImage field={image} width={516} height={412} />
          </div>
        )}
        {(isPageEditing || text?.value) && (
          <p className="card-title">
            {link?.value?.href ? (
              <Link field={link}>
                <Text field={text} />
              </Link>
            ) : (
              <Text field={text} />
            )}
          </p>
        )}
        {(isPageEditing || subText?.value) && (
          <p className="card-excerpt card-excerpt--eyebrow">{String(subText?.value || '')}</p>
        )}
        {(isPageEditing || link?.value?.href) && (
          <Link field={link} className="card-link">
            {link?.value?.text || 'Read more'}
          </Link>
        )}
      </div>
    </div>
  );

  const buttonCols = [
    { text: props.fields.Text1, subText: props.fields.SubText1, link: props.fields.Link1 },
    { text: props.fields.Text2, subText: props.fields.SubText2, link: props.fields.Link2 },
    { text: props.fields.Text3, subText: props.fields.SubText3, link: props.fields.Link3 },
  ];

  return (
    <div
      className={`component three-column-cta variant-estee-lauder-companies ${sxaStyles}${showButtons ? ' is-buttons' : ''}`}
      id={id ? id : undefined}
    >
      <div className="container">
        {showButtons && (
          <>
            <p className="card-results-title">Latest Results &amp; Reports</p>
            <a
              className="card-plain-link"
              href="https://www.elcompanies.com/en/investors/investor-resources/investor-toolkit"
            >
              View all latest reports &amp; results
            </a>
            <div className="is-results-buttons">
              {buttonCols.map((col, i) =>
                isPageEditing || col.link?.value?.href ? (
                  <Link key={`b-${i}`} field={col.link} className="card-btn">
                    {String(col.text?.value || col.link?.value?.text || 'Report')}
                  </Link>
                ) : null
              )}
              <p className="card-excerpt card-excerpt--eyebrow">
                {String(buttonCols[0]?.subText?.value || 'Reports')}
              </p>
              {(isPageEditing || buttonCols[2]?.link?.value?.href) && (
                <Link field={buttonCols[2].link} className="card-btn card-btn--secondary">
                  {String(buttonCols[2]?.link?.value?.text || 'More')}
                </Link>
              )}
            </div>
          </>
        )}
        {!showButtons && showSectionHeader && (
          <div className="three-column-cta__section-header">
            <h2 className="three-column-cta__section-title">Latest News View all News Click Here</h2>
            <a className="section-view-all" href="/news-and-media/newsroom">
              View all News Click Here
            </a>
          </div>
        )}
        {!showButtons && (
          <div className="row g-4 g-lg-5">
            <ColumnEl
              image={props.fields.Image1}
              text={props.fields.Text1}
              subText={props.fields.SubText1}
              link={props.fields.Link1}
            />
            <ColumnEl
              image={props.fields.Image2}
              text={props.fields.Text2}
              subText={props.fields.SubText2}
              link={props.fields.Link2}
            />
            <ColumnEl
              image={props.fields.Image3}
              text={props.fields.Text3}
              subText={props.fields.SubText3}
              link={props.fields.Link3}
            />
          </div>
        )}
        {!showButtons && showSectionHeader && (
          <p className="three-column-cta__more-news">
            <a href="/news-and-media/newsroom">View all News Click Here</a>
          </p>
        )}
      </div>
    </div>
  );
};
