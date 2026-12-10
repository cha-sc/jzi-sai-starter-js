/** Live weather payload for Fort Lauderdale (NWS KFLL / ZIP 33301). */
export type WeatherPayload = {
  tempF: number | null;
  condition: string | null;
  station: string;
  observedAt: string | null;
};
