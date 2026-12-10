'use client';

import React, { useCallback, useEffect, useRef, useState, JSX } from 'react';
import { Link, LinkField, Text, TextField, useSitecore } from '@sitecore-content-sdk/nextjs';
import { useRouter } from 'next/navigation';

interface Fields {
  Id: string;
  DisplayName: string;
  Title: TextField;
  NavigationTitle: TextField;
  Href: string;
  Querystring: string;
  Children: Array<Fields>;
  Styles: string[];
}

type NavigationProps = {
  params?: { [key: string]: string };
  fields: Fields;
  handleClick: (event?: React.MouseEvent<HTMLElement>) => void;
  relativeLevel: number;
};

const getNavigationText = function (props: NavigationProps): JSX.Element | string {
  let text;

  if (props.fields.NavigationTitle) {
    text = <Text field={props.fields.NavigationTitle} />;
  } else if (props.fields.Title) {
    text = <Text field={props.fields.Title} />;
  } else {
    text = props.fields.DisplayName;
  }

  return text;
};

const getLinkField = (props: NavigationProps): LinkField => ({
  value: {
    href: props.fields.Href,
    title: getLinkTitle(props),
    querystring: props.fields.Querystring,
  },
});

export const Default = (props: NavigationProps): JSX.Element => {
  const [isPreviewSearchOpen, setIsPreviewSearchOpen] = useState(false);
  const [isOpenMenu, openMenu] = useState(false);
  const { page } = useSitecore();
  const containerRef = useRef(null);
  const router = useRouter();

  const onRedirect = useCallback(
    (url: string) => {
      router.push(url);
    },
    [router]
  );

  const onSearchIconClick = useCallback(() => {
    setIsPreviewSearchOpen((isPreviewSearchOpen) => {
      return !isPreviewSearchOpen;
    });

    // Focus on element with ID search-input
    setTimeout(() => {
      const searchInput = document.getElementById('search-input');
      if (searchInput) {
        searchInput.focus();
      }
    }, 0);
  }, []);


  const styles =
    props.params != null
      ? `${props.params.GridParameters ?? ''} ${props.params.Styles ?? ''}`.trimEnd()
      : '';
  const id = props.params != null ? props.params.RenderingIdentifier : null;

  if (!Object.values(props.fields).length) {
    return (
      <div
        className={`component navigation col-12 position-right navigation-horizontal ${styles}`}
        id={id ? id : undefined}
      >
        <div className="component-content">[Navigation]</div>
      </div>
    );
  }

  const handleToggleMenu = (event?: React.MouseEvent<HTMLElement>, flag?: boolean): void => {
    if (event && page?.mode.isEditing) {
      event.preventDefault();
    }

    if (flag !== undefined) {
      return openMenu(flag);
    }

    openMenu(!isOpenMenu);
  };

  const list = Object.values(props.fields)
    .filter((element) => element)
    .map((element: Fields, key: number) => (
      <NavigationList
        key={`${key}${element.Id}`}
        fields={element}
        handleClick={(event: React.MouseEvent<HTMLElement>) => handleToggleMenu(event, false)}
        relativeLevel={1}
      />
    ));

//  if (isSearchSDKEnabled) {
  //  list.push(
    //  <li className="	d-none d-lg-block" key="search-icon">
      //  <PreviewSearchIcon
        //  className="search-play-icon"
          //onClick={onSearchIconClick}
//          keyphrase={''}
  //      />
    //  </li>
    //);
  //}

  return (
    <div
      className={`component navigation col-12 position-right navigation-horizontal ${styles}`}
      id={id ? id : undefined}
    >
      {!isPreviewSearchOpen && (
        <label className="menu-mobile-navigate-wrapper">
          <input
            type="checkbox"
            className="menu-mobile-navigate"
            checked={isOpenMenu}
            onChange={() => handleToggleMenu()}
          />
          {/* DEMO TEAM CUSTOMIZATION */}
          <div className="menu-humburger">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div className="component-content">
            <nav>
              {/* DEMO TEAM CUSTOMIZATION */}
              <ul>{list}</ul>
            </nav>
          </div>
        </label>
      )}
{/*      {isSearchSDKEnabled && (
  //      <div ref={containerRef} className={`search-input-container ${!isPreviewSearchOpen ? 'search-input-container-hidden' : ''}`}>
    //      <PreviewSearchWidget rfkId="rfkid_6" itemRedirectionHandler={onRedirect} />
      //  </div>
//      )}*/}
    </div>
  );
};

const NavigationList = (props: NavigationProps) => {
  const { page } = useSitecore();
  const [active, setActive] = useState(false);
  const classNameList = `${props.fields.Styles.concat('rel-level' + props.relativeLevel).join(
    ' '
  )}`;

  let children: JSX.Element[] = [];
  if (props.fields.Children && props.fields.Children.length) {
    children = props.fields.Children.map((element: Fields, index: number) => (
      <NavigationList
        key={`${index}${element.Id}`}
        fields={element}
        handleClick={props.handleClick}
        relativeLevel={props.relativeLevel + 1}
      />
    ));
  }

  return (
    <li className={`${classNameList} ${active ? 'active' : ''}`} key={props.fields.Id} tabIndex={0}>
      <div
        className={`navigation-title ${children.length ? 'child' : ''}`}
        onClick={() => setActive(() => !active)}
      >
        <Link
          field={getLinkField(props)}
          editable={page.mode.isEditing}
          onClick={props.handleClick}
        >
          {getNavigationText(props)}
        </Link>
      </div>
      {children.length > 0 ? <ul className="clearfix">{children}</ul> : null}
    </li>
  );
};

const getLinkTitle = (props: NavigationProps): string | undefined => {
  let title;
  if (props.fields.NavigationTitle?.value) {
    title = props.fields.NavigationTitle.value.toString();
  } else if (props.fields.Title?.value) {
    title = props.fields.Title.value.toString();
  } else {
    title = props.fields.DisplayName;
  }

  return title;
};

// harness:header-kit:start Navigation BrowardCounty
/* BrowardCounty: MENU toggles a full-width roll-down of top-level nav pages (SXA filter applied). */
const isNavItem = (value: unknown): value is Fields => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Fields;
  return Boolean(item.Id || item.Href || item.DisplayName);
};

/** Top-level items from the Navigation contents resolver (same shape as Default). */
const topLevelItems = (fields: Fields | Record<string, Fields> | undefined): Fields[] =>
  Object.values(fields || {}).filter(isNavItem);

export const BrowardCounty = (props: NavigationProps): JSX.Element => {
  const id = props.params?.RenderingIdentifier;
  const styles = `${props.params?.Styles ?? ''} variant-broward-county`.trim();
  const [open, setOpen] = useState(false);
  const { page } = useSitecore();
  const items = topLevelItems(props.fields as unknown as Record<string, Fields>);

  // Pin the fixed roll-down just under #header so it always spans the viewport.
  useEffect(() => {
    if (!open) return;

    const syncTop = () => {
      const header = document.getElementById('header');
      const bottom = header?.getBoundingClientRect().bottom ?? 66;
      document.documentElement.style.setProperty('--broward-nav-top', `${Math.round(bottom)}px`);
    };

    syncTop();
    window.addEventListener('resize', syncTop);
    window.addEventListener('scroll', syncTop, { passive: true });
    return () => {
      window.removeEventListener('resize', syncTop);
      window.removeEventListener('scroll', syncTop);
    };
  }, [open]);

  if (!items.length) {
    return (
      <div className={`component navigation ${styles}`} id={id || undefined}>
        <div className="component-content">[Navigation]</div>
      </div>
    );
  }

  return (
    <div className={`component navigation ${styles}`} id={id || undefined}>
      <nav className={`broward-menu${open ? ' is-open' : ''}`} aria-label="Main">
        <button
          type="button"
          className="broward-menu__toggle"
          aria-expanded={open}
          aria-controls="broward-menu-panel"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="broward-menu__icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="broward-menu__label">MENU</span>
        </button>
        <div className="broward-menu__panel-wrap" id="broward-menu-panel">
          <ul className="broward-menu__panel" style={{ ['--broward-nav-count' as string]: items.length }}>
            {items.map((item, i) => {
              const itemProps = {
                fields: item,
                handleClick: () => setOpen(false),
                relativeLevel: 1,
              } as NavigationProps;
              return (
                <li key={item.Id || item.Href || i}>
                  <Link
                    field={getLinkField(itemProps)}
                    editable={page.mode.isEditing}
                    onClick={() => setOpen(false)}
                  >
                    {getNavigationText(itemProps)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </div>
  );
};
// harness:header-kit:end Navigation BrowardCounty
