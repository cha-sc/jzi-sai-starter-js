'use client';

import { JSX, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import {
  Field,
  ImageField,
  LinkField,
  Link,
  Text,
  RichTextField,
  RichText,
  NextImage,
} from '@sitecore-content-sdk/nextjs';

interface Fields {
  Image1: ImageField;
  Title1: Field<string>;
  Text1: RichTextField;
  Title2: Field<string>;
  Text2: RichTextField;
  Title3: Field<string>;
  Text3: RichTextField;
  Title4: Field<string>;
  Text4: RichTextField;
  Copyright: Field<string>;
  Link1: LinkField;
  Link2: LinkField;
  SocialsTitle: Field<string>;
  SocialLink1: LinkField;
  SocialIcon1: ImageField;
  SocialLink2: LinkField;
  SocialIcon2: ImageField;
  SocialLink3: LinkField;
  SocialIcon3: ImageField;
}

export type FooterProps = {
  params: { [key: string]: string };
  fields: Fields;
};

export const Default = (props: FooterProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div className={`component component-spaced footer ${sxaStyles}`} id={id ? id : undefined}>
      <div className="container">
        <div className="content">
          <div className="logo">
            <NextImage
              field={props.fields?.Image1}
              width={200}
              height={200}
              className="img-fluid"
            />
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 row-gap-5 gx-5">
            <div className="col">
              <div className="title">
                <Text field={props.fields?.Title1} />
              </div>
              <div className="links">
                <RichText field={props.fields?.Text1} />
              </div>
            </div>
            <div className="col">
              <div className="title">
                <Text field={props.fields?.Title2} />
              </div>
              <div className="links">
                <RichText field={props.fields?.Text2} />
              </div>
            </div>
            <div className="col">
              <div className="title">
                <Text field={props.fields?.Title3} />
              </div>
              <div className="links">
                <RichText field={props.fields?.Text3} />
              </div>
            </div>
            <div className="col">
              <div className="title">
                <Text field={props.fields?.Title4} />
              </div>
              <div className="links">
                <RichText field={props.fields?.Text4} />
              </div>
            </div>
          </div>
        </div>
        <hr />
        <div className="footnote">
          <Text field={props.fields?.Copyright} />
          <div className="privacy-links">
            <Link field={props.fields?.Link1} />
            <Link field={props.fields?.Link2} />
          </div>
        </div>
      </div>
    </div>
  );
};

export const WithSocials = (props: FooterProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div
      className={`component component-spaced footer with-socials ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container">
        <div className="content">
          <div className="logo">
            <NextImage
              field={props.fields?.Image1}
              width={200}
              height={200}
              className="img-fluid"
            />
          </div>
          <div className="row row-cols-1 row-cols-md-3 row-gap-5 gx-5">
            <div className="col">
              <div className="title eyebrow-accent">
                <Text field={props.fields?.Title1} />
              </div>
              <div className="links">
                <RichText field={props.fields?.Text1} />
              </div>
            </div>
            <div className="col">
              <div className="title eyebrow-accent">
                <Text field={props.fields?.Title2} />
              </div>
              <div className="links">
                <RichText field={props.fields?.Text2} />
              </div>
            </div>
            <div className="col">
              <div className="title eyebrow-accent">
                <Text field={props.fields?.SocialsTitle} />
              </div>
              <div className="links links-socials">
                <Link field={props.fields?.SocialLink1}>
                  <NextImage field={props.fields?.SocialIcon1} width={16} height={16} />
                </Link>
                <Link field={props.fields?.SocialLink2}>
                  <NextImage field={props.fields?.SocialIcon2} width={16} height={16} />
                </Link>
                <Link field={props.fields?.SocialLink3}>
                  <NextImage field={props.fields?.SocialIcon3} width={16} height={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
        <hr />
        <div className="footnote">
          <Text field={props.fields?.Copyright} />
          <div className="privacy-links">
            <Link field={props.fields?.Link1} />
            <Link field={props.fields?.Link2} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* EsteeLauderCompanies variant: dark centered nav row + socials + legal (measured footer) */
export const EsteeLauderCompanies = (props: FooterProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const pathname = usePathname() || '';
  const isHome = pathname === '/' || /\/en\/?$/.test(pathname);
  // Live investors footer omits the Investors column; other pages keep all seven.
  const navHtml = useMemo(() => {
    const html = String(props.fields?.Text1?.value || '');
    // Only the investors hub omits Investors; nested investor pages keep all seven.
    const endsWithInvestorsHub = /(?:^|\/)investors\/?$/i.test(pathname);
    if (!endsWithInvestorsHub) return html;
    return html.replace(/<p>\s*<a[^>]*>\s*Investors\s*<\/a>\s*<\/p>/gi, '');
  }, [pathname, props.fields?.Text1?.value]);

  return (
    <div
      className={`component footer variant-estee-lauder-companies ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container">
        {!isHome && (
          <button type="button" className="footer-share">
            Share
          </button>
        )}
        {/* Top row: seven main nav labels as links (authored in Text1 Rich Text) */}
        <nav className="footer-nav" aria-label="Footer">
          {navHtml ? (
            <div dangerouslySetInnerHTML={{ __html: navHtml }} />
          ) : (
            <RichText field={props.fields?.Text1} />
          )}
        </nav>

        <hr className="footer-rule" />

        <div className="footer-socials">
          {(props.fields?.SocialsTitle?.value) && (
            <span className="footer-socials-label">
              {String(props.fields.SocialsTitle.value || '')}
            </span>
          )}
          <a
            className="footer-follow"
            href={String(props.fields?.SocialLink3?.value?.href || 'https://www.linkedin.com')}
          >
            Follow
          </a>
          <div className="footer-socials-icons">
            {props.fields?.SocialIcon3?.value?.src && (
              <NextImage field={props.fields?.SocialIcon3} width={16} height={16} />
            )}
          </div>
          <a
            className="footer-follow"
            href={String(props.fields?.SocialLink3?.value?.href || 'https://www.linkedin.com')}
          >
            LinkedIn
          </a>
          {props.fields?.Link1?.value?.href && (
            <button
              type="button"
              className="footer-alerts"
              onClick={() => {
                window.location.href = String(props.fields?.Link1?.value?.href || '#');
              }}
            >
              {props.fields.Link1.value.text || 'Email Alerts'}
            </button>
          )}
        </div>

        <hr className="footer-rule" />

        <div className="footer-legal">
          {props.fields?.Text2?.value && (
            <div className="footer-legal-links">
              <RichText field={props.fields.Text2} />
            </div>
          )}
          {props.fields?.Copyright?.value && (
            <p className="footer-copyright">
              {String(props.fields.Copyright.value || '')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
