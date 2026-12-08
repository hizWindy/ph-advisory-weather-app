
export interface BackendCity {
  id: string;
  name: string;
  province: string | null;
  region: string | null;
  postal_code: string | null;
  latitude: number;
  longitude: number;
  timezone: string | null;
}

export interface PayoParams {
  city: string;
  leave?: string;
  return?: string;
  lang?: string;
}

export function getCities(): Promise<BackendCity[]>;

export function getForecast(city: string): Promise<unknown>;

export function getPayo(
  params: PayoParams
): Promise<unknown>;
