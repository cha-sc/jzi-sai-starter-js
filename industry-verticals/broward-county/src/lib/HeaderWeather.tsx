'use client';

import { JSX, useEffect, useState } from 'react';
import type { WeatherPayload } from 'lib/weather';

type WeatherState =
  | { status: 'loading' }
  | { status: 'ready'; data: WeatherPayload }
  | { status: 'error' };

type WeatherGlyph =
  | 'sunny'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'storm'
  | 'wind';

const glyphFromCondition = (condition: string | null | undefined): WeatherGlyph => {
  const text = (condition || '').toLowerCase();

  if (/thunder|t-?storm|lightning/.test(text)) return 'storm';
  if (/rain|shower|drizzle|sprinkle/.test(text)) return 'rain';
  if (/fog|mist|haze|smoke/.test(text)) return 'fog';
  if (/wind|breez|gust/.test(text)) return 'wind';
  if (/partly|mostly cloudy|few clouds|scattered clouds/.test(text)) return 'partly-cloudy';
  if (/overcast|cloudy|cloud/.test(text)) return 'cloudy';
  if (/sunny|clear|fair/.test(text)) return 'sunny';

  return 'partly-cloudy';
};

const WeatherIcon = ({ glyph }: { glyph: WeatherGlyph }): JSX.Element => {
  const common = { viewBox: '0 0 24 24', width: 18, height: 18, 'aria-hidden': true, focusable: false } as const;

  switch (glyph) {
    case 'sunny':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.2 5.2l1.8 1.8M17 17l1.8 1.8M18.8 5.2 17 7M7 17l-1.8 1.8" />
          </g>
        </svg>
      );
    case 'partly-cloudy':
      return (
        <svg {...common}>
          <circle cx="8.5" cy="9" r="3.25" fill="currentColor" opacity="0.9" />
          <path
            fill="currentColor"
            d="M18.2 18H8.8a3.4 3.4 0 1 1 .35-6.78A4.6 4.6 0 0 1 19.2 14a2.9 2.9 0 0 1-1 4z"
          />
        </svg>
      );
    case 'cloudy':
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M17.5 17H7.5a3.5 3.5 0 1 1 .35-6.98A5 5 0 0 1 18.5 12a3 3 0 0 1-1 5z"
          />
        </svg>
      );
    case 'fog':
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M16.5 11H8a2.75 2.75 0 1 1 .28-5.48A4 4 0 0 1 17 8.25 2.4 2.4 0 0 1 16.5 11z"
          />
          <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M5 14.5h14M6.5 17.5h11M8 20.5h8" />
          </g>
        </svg>
      );
    case 'rain':
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M16.8 12.5H8.2a2.9 2.9 0 1 1 .3-5.78A4.1 4.1 0 0 1 17.5 9.2a2.5 2.5 0 0 1-.7 3.3z"
          />
          <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M9 15.5v3M12 16.5v3M15 15.5v3" />
          </g>
        </svg>
      );
    case 'storm':
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M16.8 11.5H8.2a2.9 2.9 0 1 1 .3-5.78A4.1 4.1 0 0 1 17.5 8.2a2.5 2.5 0 0 1-.7 3.3z"
          />
          <path fill="currentColor" d="M11.2 12.2 9.5 17.5h2.1l-.9 4.3 4.2-6.5h-2.3l1.6-3.1z" />
        </svg>
      );
    case 'wind':
      return (
        <svg {...common}>
          <g fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d="M3.5 9.5h11.5a2.25 2.25 0 1 0-2.25-2.25" />
            <path d="M3.5 13h14a2.5 2.5 0 1 0-2.5-2.5" />
            <path d="M3.5 16.5h9a1.75 1.75 0 1 1-1.75 1.75" />
          </g>
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M17.5 15H8a4 4 0 1 1 .4-7.98A5.5 5.5 0 0 1 19 10.5a3.5 3.5 0 0 1-1.5 6.5z"
          />
        </svg>
      );
  }
};

/**
 * Live header weather for Fort Lauderdale (NWS station KFLL / ZIP 33301),
 * served via `/api/weather`.
 */
export const HeaderWeather = (): JSX.Element => {
  const [state, setState] = useState<WeatherState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch('/api/weather');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as WeatherPayload;
        if (!cancelled) setState({ status: 'ready', data });
      } catch {
        if (!cancelled) setState({ status: 'error' });
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === 'loading') {
    return (
      <span className="broward-header__weather broward-header__weather--loading" aria-busy="true">
        <WeatherIcon glyph="partly-cloudy" />
        <span>—</span>
      </span>
    );
  }

  if (state.status !== 'ready' || state.data.tempF == null) {
    return (
      <span className="broward-header__weather" title="Weather unavailable">
        <WeatherIcon glyph="cloudy" />
        <span>—</span>
      </span>
    );
  }

  const { tempF, condition, station, observedAt } = state.data;
  const glyph = glyphFromCondition(condition);
  const titleParts = [
    condition || 'Current conditions',
    `${station} (ZIP 33301)`,
    observedAt ? `Observed ${new Date(observedAt).toLocaleString()}` : null,
  ].filter(Boolean);

  return (
    <a
      className="broward-header__weather"
      href="https://www.weather.gov/mfl/"
      target="_blank"
      rel="noreferrer"
      title={titleParts.join(' · ')}
      aria-label={`${tempF} degrees Fahrenheit${condition ? `, ${condition}` : ''} at Fort Lauderdale`}
      data-weather-glyph={glyph}
    >
      <WeatherIcon glyph={glyph} />
      <span>{tempF}°</span>
    </a>
  );
};
