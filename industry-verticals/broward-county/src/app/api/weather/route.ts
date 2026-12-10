import { NextResponse } from 'next/server';
import type { WeatherPayload } from 'lib/weather';

/** Fort Lauderdale / Hollywood Intl — covers downtown 33301. */
const NWS_STATION = 'KFLL';
const NWS_URL = `https://api.weather.gov/stations/${NWS_STATION}/observations/latest`;
const USER_AGENT = 'BrowardCountyDemo/1.0 (XM Cloud demo; weather header)';

type NwsObservation = {
  properties?: {
    timestamp?: string;
    textDescription?: string | null;
    temperature?: { value?: number | null; unitCode?: string };
  };
};

const celsiusToFahrenheit = (celsius: number): number => Math.round((celsius * 9) / 5 + 32);

export async function GET(): Promise<NextResponse> {
  try {
    const response = await fetch(NWS_URL, {
      headers: {
        Accept: 'application/geo+json',
        'User-Agent': USER_AGENT,
      },
      // Revalidate every 20 minutes — NWS observations update infrequently.
      next: { revalidate: 1200 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `NWS responded ${response.status}` },
        { status: 502, headers: { 'Cache-Control': 'public, max-age=60' } }
      );
    }

    const data = (await response.json()) as NwsObservation;
    const props = data.properties;
    const tempC = props?.temperature?.value;
    const tempF =
      typeof tempC === 'number' && Number.isFinite(tempC) ? celsiusToFahrenheit(tempC) : null;

    const payload: WeatherPayload = {
      tempF,
      condition: props?.textDescription?.trim() || null,
      station: NWS_STATION,
      observedAt: props?.timestamp ?? null,
    };

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=1200, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Weather fetch failed';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
