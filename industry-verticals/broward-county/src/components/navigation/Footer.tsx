'use client';

import { JSX } from 'react';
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

/** broward.org footer: County Links | Quick Actions | logo+socials, pencil line above copyright. */
export const BrowardCounty = (props: FooterProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;

  const countyLinks = [
    { href: 'https://www.broward.org/opengovernment/PRR', label: 'Public Records Request' },
    { href: 'https://browardcountylegalnotices.com/', label: 'Legal Notices' },
    { href: 'https://www.broward.org/ContactUs', label: 'Contact Us' },
    { href: 'https://www.broward.org/ReportAComplaint', label: 'Report A Complaint' },
    { href: 'https://www.broward.org/TermsOfUse', label: 'Terms of Use' },
    { href: 'https://www.broward.org/Accessibility', label: 'Accessibility Statement' },
    { href: 'https://www.broward.org/Subscribe', label: 'Subscribe' },
  ];

  return (
    <div
      className={`component component-spaced footer broward-county-footer ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container">
        <div className="broward-county-footer__grid">
          <div className="broward-county-footer__col broward-county-footer__links">
            <h2 className="broward-county-footer__heading">
              {props.fields?.Title1?.value ? <Text field={props.fields.Title1} /> : 'County Links'}
            </h2>
            <ul>
              {countyLinks.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noreferrer">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="broward-county-footer__col broward-county-footer__actions">
            <h2 className="broward-county-footer__heading">
              {props.fields?.Title2?.value ? <Text field={props.fields.Title2} /> : 'Quick Actions'}
            </h2>
            <div className="broward-county-footer__pills">
              <a
                className="broward-county-footer__pill"
                href="https://broward.granicus.com/ViewPublisher.php?view_id=19"
                target="_blank"
                rel="noreferrer"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M4 20h2v-7H4v7zm4 0h2V9H8v11zm4 0h2V4h-2v16zm4 0h2v-9h-2v9zm4 0h2V7h-2v13z"
                  />
                </svg>
                <span>Watch Meetings</span>
              </a>
              <a
                className="broward-county-footer__pill"
                href="https://browardcountyfl.qscend.com/311/"
                target="_blank"
                rel="noreferrer"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M12 1a9 9 0 0 0-9 9v4a3 3 0 0 0 3 3h1v-6H5v-1a7 7 0 0 1 14 0v1h-2v6h1a3 3 0 0 0 3-3v-4a9 9 0 0 0-9-9zm-3 18h6v1a3 3 0 0 1-6 0v-1z"
                  />
                </svg>
                <span>311</span>
              </a>
            </div>
          </div>

          <div className="broward-county-footer__col broward-county-footer__brand">
            <div className="broward-county-footer__logo">
              <NextImage
                field={props.fields?.Image1}
                width={176}
                height={79}
                className="img-fluid"
              />
            </div>
            <div className="broward-county-footer__socials" aria-label="Social media">
              <a href="https://www.facebook.com/BrowardCounty" target="_blank" rel="noreferrer" aria-label="Facebook">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path fill="currentColor" d="M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H8v3h3v7h3v-7h3l1-3h-4V9c0-.6.4-1 1-1z" />
                </svg>
              </a>
              <a href="https://www.instagram.com/browardcounty" target="_blank" rel="noreferrer" aria-label="Instagram">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 4.5A4.5 4.5 0 1 0 16.5 12 4.5 4.5 0 0 0 12 7.5zm0 7.2A2.7 2.7 0 1 1 14.7 12 2.7 2.7 0 0 1 12 14.7zM17.8 6.8a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1z"
                  />
                </svg>
              </a>
              <a href="https://www.youtube.com/user/BrowardCounty" target="_blank" rel="noreferrer" aria-label="YouTube">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M23 7.5a3 3 0 0 0-2.1-2.1C19.2 5 12 5 12 5s-7.2 0-8.9.4A3 3 0 0 0 1 7.5 31.6 31.6 0 0 0 1 12a31.6 31.6 0 0 0 .1 4.5 3 3 0 0 0 2.1 2.1C4.8 19 12 19 12 19s7.2 0 8.9-.4a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 23 12a31.6 31.6 0 0 0 0-4.5zM10 15.2V8.8L16 12z"
                  />
                </svg>
              </a>
              <a href="https://x.com/BrowardCounty" target="_blank" rel="noreferrer" aria-label="X">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M18.2 3H21l-6.6 7.6L22 21h-6.2l-4.3-5.6L6 21H3.2l7-8L2 3h6.3l3.9 5.2L18.2 3zm-1.1 16.2h1.7L7 4.7H5.2l11.9 14.5z"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <hr className="broward-county-footer__rule" />
        <div className="broward-county-footer__footnote">
          {props.fields?.Copyright?.value ? (
            <Text field={props.fields.Copyright} />
          ) : (
            '© Copyright 2026, Broward County Government'
          )}
        </div>
      </div>
    </div>
  );
};
