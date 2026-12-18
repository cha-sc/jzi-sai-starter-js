'use client';

import { JSX } from 'react';
import { Field, ImageField, Link, LinkField, NextImage, Text } from '@sitecore-content-sdk/nextjs';

interface Fields {
  Title: Field<string>;
  EmailLabel: Field<string>;
  SubjectLabel: Field<string>;
  MessageLabel: Field<string>;
  ButtonLabel: Field<string>;
  BackgroundImage: ImageField;
  Link1?: LinkField;
  Link2?: LinkField;
}

export type ContactFormProps = {
  params: { [key: string]: string };
  fields: Fields;
};

export const Default = (props: ContactFormProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;

  return (
    <div
      className={`component contact-form component-spaced ${sxaStyles}`}
      id={id ? id : undefined}
    >
      <div className="container container-widest-fluid">
        <NextImage
          field={props.fields.BackgroundImage}
          className="img-fluid"
          width={1920}
          height={800}
        />
        <div className="container">
          <div className="contact-form-inner">
            <form>
              <h2 className="mb-4">
                <Text field={props.fields?.Title} />
              </h2>
              <input type="text" placeholder={props.fields.EmailLabel.value} />
              <input type="text" placeholder={props.fields.SubjectLabel.value} />
              <textarea placeholder={props.fields.MessageLabel.value} />
              <input
                type="submit"
                value={props.fields.ButtonLabel.value}
                className="button button-main mt-3"
              />
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

/* AspenTech Let’s Connect: large heading, lead line, form fields, no side image */
export const AspenTech = (props: ContactFormProps): JSX.Element => {
  const id = props.params.RenderingIdentifier;
  const sxaStyles = `${props.params?.styles || ''}`;
  const bg = props.fields?.BackgroundImage?.value?.src;

  return (
    <div
      className={`component contact-form variant-aspentech ${sxaStyles}`}
      id={id ? id : undefined}
      style={bg ? { backgroundImage: `url("${bg}")`, backgroundSize: 'cover' } : undefined}
    >
      <div className="cf-at">
        <h2>
          <Text field={props.fields?.Title} />
        </h2>
        {props.fields?.MessageLabel?.value && (
          <p className="cf-at__lead">{props.fields.MessageLabel.value}</p>
        )}
        <form
          className="cf-at__actions"
          action="https://www.aspentech.com/en/software-trial"
          onSubmit={(event) => {
            event.preventDefault();
            window.location.href = 'https://www.aspentech.com/en/software-trial';
          }}
        >
          <input
            className="cf-at__btn"
            type="button"
            value="Contact Us"
            onClick={() => {
              window.location.href = '/contact-us';
            }}
          />
          <input className="cf-at__btn" type="submit" value="Request Trial" />
        </form>
        <div className="cf-at__contacts">
          {props.fields?.EmailLabel?.value && (
            <p className="cf-at__label">{props.fields.EmailLabel.value}</p>
          )}
          {props.fields?.Link1?.value?.href && <Link field={props.fields.Link1} />}
          {props.fields?.SubjectLabel?.value && (
            <p className="cf-at__label">{props.fields.SubjectLabel.value}</p>
          )}
          {props.fields?.Link2?.value?.href && <Link field={props.fields.Link2} />}
        </div>
      </div>
    </div>
  );
};
