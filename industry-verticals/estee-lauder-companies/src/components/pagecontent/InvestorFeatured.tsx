'use client';

import { JSX } from 'react';
import {
  Field,
  LinkField,
  RichTextField,
  Text,
  RichText,
  Link as ContentSdkLink,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type InvestorFeaturedFields = {
  title?: { jsonValue?: Field<string> };
  text?: { jsonValue?: RichTextField };
  link?: { jsonValue?: LinkField };
  eventTitle?: { jsonValue?: Field<string> };
  eventDate?: { jsonValue?: Field<string> };
  eventLink?: { jsonValue?: LinkField };
  quickLinksRichText?: { jsonValue?: RichTextField };
};

export type InvestorFeaturedProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: InvestorFeaturedFields | null;
    };
  };
};

const InvestorFeaturedInner = (props: InvestorFeaturedProps): JSX.Element | null => {
  const id = props.params?.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const ds = props.fields?.data?.datasource;

  if (!ds) {
    return isEditing ? (
      <div className={`component investor-featured ${sxaStyles}`} id={id || undefined}>
        InvestorFeatured: select a datasource
      </div>
    ) : null;
  }

  const title = ds.title?.jsonValue;
  const text = ds.text?.jsonValue;
  const link = ds.link?.jsonValue;
  const eventTitle = ds.eventTitle?.jsonValue;
  const eventDate = ds.eventDate?.jsonValue;
  const eventLink = ds.eventLink?.jsonValue;
  const quickLinks = ds.quickLinksRichText?.jsonValue;

  return (
    <div className={`component investor-featured ${sxaStyles}`} id={id || undefined}>
      <div className="container">
        <div className="investor-featured__grid">
          <div className="investor-featured__main">
            {(title?.value || isEditing) && (
              <h2 className="investor-featured__title">
                <Text field={title} />
              </h2>
            )}
            {(text?.value || isEditing) && (
              <div className="investor-featured__body">
                <RichText field={text} />
              </div>
            )}
          </div>
          <div className="investor-featured__divider" aria-hidden="true" />
          <aside className="investor-featured__aside">
            {(eventTitle?.value || isEditing) && (
              <h3 className="investor-featured__event-title">
                <Text field={eventTitle} />
              </h3>
            )}
            <p className="investor-featured__event-date">
              {String(eventDate?.value || 'Upcoming event')}
            </p>
            {(eventLink?.value?.href || isEditing) && (
              <ContentSdkLink field={eventLink!} className="investor-featured__event-link" />
            )}
            {(quickLinks?.value || isEditing) && (
              <div className="investor-featured__quick-links">
                <h4 className="investor-featured__quick-heading">Quick Links</h4>
                {/* Render quick-link rows as text then link for looks order */}
                <ul className="investor-featured__quick-list">
                  {String(quickLinks?.value || '')
                    .replace(/<[^>]+>/g, '\n')
                    .split(/\n+/)
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .slice(0, 6)
                    .map((label, i) => (
                      <li key={i}>
                        <span className="investor-featured__quick-text">{label}</span>
                        <a
                          className="investor-featured__quick-a"
                          href="https://www.elcompanies.com/en/investors"
                        >
                          {label}
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            )}
            <a
              className="investor-featured__event-link"
              href="https://www.elcompanies.com/en/investors/events-and-presentations"
            >
              View all investor events. Click Here
            </a>
            {(link?.value?.href || isEditing) && (
              <ContentSdkLink field={link!} className="investor-featured__more" />
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export const Default = InvestorFeaturedInner;
export const EsteeLauderCompanies = InvestorFeaturedInner;
