'use client';

import { JSX } from 'react';
import { Field, Text, useSitecore } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type JsonField<T> = { jsonValue?: T };

interface ServicePageItem {
  id?: string;
  name?: string;
  url?: { path?: string };
  Title?: JsonField<Field<string>>;
  ServiceSummary?: JsonField<Field<string>>;
  ServiceStatus?: JsonField<Field<string>>;
}

interface ServicesListingDatasource {
  id?: string;
  Title?: JsonField<Field<string>>;
  children?: { results?: ServicePageItem[] };
}

export type ServicesListingProps = ComponentProps & {
  fields?: {
    data?: {
      /** Resolved from `$contextItem` (current page) via ComponentQuery. */
      datasource?: ServicesListingDatasource | null;
    };
  };
};

const emptyHint = (
  <div className="component services-listing">
    <div className="component-content">
      <span className="is-empty-hint">ServicesListing</span>
    </div>
  </div>
);

/** Design → Styles “Tiles per row” class or style item id → column count. */
const TILES_PER_ROW_MAP: Record<string, number> = {
  'tiles-per-row-1': 1,
  'tiles-per-row-2': 2,
  'tiles-per-row-3': 3,
  'tiles-per-row-4': 4,
  // Style item IDs (Page Builder may pass these before CSS class resolution)
  '92229ab7-b225-4ed1-905e-f44a2a505725': 1,
  'c98bef2d-9ed3-4a31-9a26-7c78483e419e': 2,
  '177d9265-f240-4e7b-8a8f-3822dea4282f': 3,
  '3e7abffc-0dde-46cd-98ca-18d04111472a': 4,
};

const normalizeToken = (token: string): string =>
  token.replace(/[{}]/g, '').trim().toLowerCase();

const tilesPerRowFromStyles = (styles: string): number => {
  const tokens = styles.split(/[|\s]+/).map(normalizeToken).filter(Boolean);
  for (const token of tokens) {
    const count = TILES_PER_ROW_MAP[token];
    if (count) return count;
  }
  return 2;
};

const colClassForCount = (count: number): string => {
  switch (count) {
    case 1:
      return 'col-12';
    case 3:
      return 'col-12 col-sm-12 col-lg-4';
    case 4:
      return 'col-12 col-sm-6 col-lg-3';
    case 2:
    default:
      return 'col-12 col-md-6';
  }
};

const ServiceTile = ({
  item,
  colClass,
}: {
  item: ServicePageItem;
  colClass: string;
}): JSX.Element => {
  const path = item.url?.path || '#';
  const title = item.Title?.jsonValue;
  const summary = item.ServiceSummary?.jsonValue;
  const status = item.ServiceStatus?.jsonValue;

  return (
    <div className={colClass}>
      <a href={path} className="services-listing__card-link">
        <div className="glass-card broward-county-threecol__card services-listing__card h-100">
          {status?.value && (
            <p className="services-listing__status">
              <Text field={status} />
            </p>
          )}
          <h2>{title?.value ? <Text field={title} /> : item.name}</h2>
          {summary?.value && (
            <p>
              <Text field={summary} />
            </p>
          )}
          <span className="button button-main">Learn more</span>
        </div>
      </a>
    </div>
  );
};

const ServicesListingView = ({ fields, params }: ServicesListingProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();

  // Route item id — same value Sitecore injects as $contextItem for the ComponentQuery.
  const contextItemId = page?.layout?.sitecore?.route?.itemId;
  const datasource = contextItemId ? fields?.data?.datasource ?? undefined : undefined;
  const items = datasource?.children?.results ?? [];
  const tilesPerRow = tilesPerRowFromStyles(styles);
  const colClass = colClassForCount(tilesPerRow);

  if (!datasource && !isEditing) {
    return emptyHint;
  }

  return (
    <div
      className={`component component-spaced services-listing three-column-cta broward-county-threecol ${styles}`}
      id={id || undefined}
      data-tiles-per-row={tilesPerRow}
    >
      <div className="container">
        {(isEditing || datasource?.Title?.jsonValue?.value) && (
          <h2 className="services-listing__title">
            <Text field={datasource?.Title?.jsonValue} />
          </h2>
        )}
        <div className="row g-4">
          {items.map((item) => (
            <ServiceTile key={item.id || item.name} item={item} colClass={colClass} />
          ))}
        </div>
        {isEditing && items.length === 0 && (
          <p className="services-listing__empty">
            Add Service Page children under Home/services to populate this listing.
          </p>
        )}
      </div>
    </div>
  );
};

export const Default = ServicesListingView;
export const BrowardCounty = ServicesListingView;
