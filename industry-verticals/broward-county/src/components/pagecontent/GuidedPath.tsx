'use client';

import { JSX, useMemo, useState } from 'react';
import {
  Field,
  LinkField,
  Text,
  Link,
  useSitecore,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type JsonField<T> = { jsonValue?: T };

interface GuidedPathChild {
  id?: string;
  name?: string;
  Step?: JsonField<Field<string>>;
  Label?: JsonField<Field<string>>;
  Note?: JsonField<Field<string>>;
  Link?: JsonField<LinkField>;
}

interface GuidedPathDatasource {
  Title?: JsonField<Field<string>>;
  Intro?: JsonField<Field<string>>;
  children?: { results?: GuidedPathChild[] };
}

export type GuidedPathProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: GuidedPathDatasource;
    };
  };
};

const emptyHint = (
  <div className="component guided-path">
    <div className="component-content">
      <span className="is-empty-hint">GuidedPath</span>
    </div>
  </div>
);

function childValue(child: GuidedPathChild, key: keyof GuidedPathChild): string {
  const f = child[key] as JsonField<Field<string>> | undefined;
  return String(f?.jsonValue?.value ?? '').trim();
}

function childLink(child: GuidedPathChild): LinkField | undefined {
  return child.Link?.jsonValue;
}

const GuidedPathView = ({ fields, params }: GuidedPathProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();
  const datasource = fields?.data?.datasource;
  const children = datasource?.children?.results ?? [];

  const situations = useMemo(() => {
    const map = new Map<string, GuidedPathChild[]>();
    for (const child of children) {
      const step = childValue(child, 'Step') || '1';
      const list = map.get(step) ?? [];
      list.push(child);
      map.set(step, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }));
  }, [children]);

  const [situationKey, setSituationKey] = useState<string>('');
  const [needId, setNeedId] = useState<string>('');

  const situationOptions = situations[0]?.[1] ?? [];
  const needOptions = situations[1]?.[1] ?? [];
  const selectedSituation = situationOptions.find(
    (c) => (c.id || childValue(c, 'Label')) === situationKey
  );
  const selectedNeed = needOptions.find((c) => (c.id || childValue(c, 'Label')) === needId);

  if (!datasource && !isEditing) {
    return emptyHint;
  }

  return (
    <div className={`component guided-path ${styles}`} id={id || undefined}>
      <div className="container">
        <div className="guided-path__panel glass-panel">
          {(isEditing || datasource?.Title?.jsonValue?.value) && (
            <h2 className="guided-path__title">
              <Text field={datasource?.Title?.jsonValue} />
            </h2>
          )}
          {(isEditing || datasource?.Intro?.jsonValue?.value) && (
            <p className="guided-path__intro">
              <Text field={datasource?.Intro?.jsonValue} />
            </p>
          )}

          <div className="guided-path__steps">
            <div className="guided-path__step">
              <p className="guided-path__step-label">1. Your situation</p>
              <div className="guided-path__cards">
                {situationOptions.map((child) => {
                  const key = child.id || childValue(child, 'Label');
                  const active = situationKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`guided-path__card glass-card ${active ? 'is-active' : ''}`}
                      onClick={() => {
                        setSituationKey(key);
                        setNeedId('');
                      }}
                    >
                      <Text field={child.Label?.jsonValue} />
                    </button>
                  );
                })}
              </div>
            </div>

            {(situationKey || isEditing) && (
              <div className="guided-path__step">
                <p className="guided-path__step-label">2. What you need</p>
                <div className="guided-path__cards">
                  {needOptions.map((child) => {
                    const key = child.id || childValue(child, 'Label');
                    const active = needId === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`guided-path__card glass-card ${active ? 'is-active' : ''}`}
                        onClick={() => setNeedId(key)}
                      >
                        <Text field={child.Label?.jsonValue} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(selectedNeed || isEditing) && (
              <div className="guided-path__result glass-card">
                {(selectedSituation?.Note?.jsonValue || isEditing) && (
                  <p className="guided-path__note">
                    <Text field={selectedSituation?.Note?.jsonValue} />
                  </p>
                )}
                {(() => {
                  const linkField = childLink(selectedNeed || {});
                  return (linkField?.value?.href || isEditing) && linkField ? (
                    <Link field={linkField} className="button button-main guided-path__cta" />
                  ) : null;
                })()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Default = GuidedPathView;
export const BrowardCounty = GuidedPathView;
