const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export function normalizeCitySlug(city) {
  if (!city) return "";

  const raw =
    typeof city === "object"
      ? city.slug || city.id || city.city_id || city.cityId || city.name || ""
      : String(city);

  return raw
    .trim()
    .toLowerCase()
    .replace(/^metro[\s-]+/i, "")
    .replace(/[\s-]+metro[\s-]+manila$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function apiRequest(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  const rawBody = await response.text();

  if (!response.ok) {
    throw new Error(`API Error ${response.status}: ${rawBody || response.statusText}`);
  }

  if (!rawBody) {
    return null;
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    throw new Error(`Invalid JSON response from ${endpoint}`);
  }
}

// GET /cities
export async function getCities() {
  const data = await apiRequest("/cities");

  if (Array.isArray(data)) {
    return data;
  }

  if (!Array.isArray(data?.cities)) {
    throw new Error("Invalid cities response: expected an array or { cities: [...] }.");
  }

  return data.cities;
}

// GET /forecast?city={city}
export async function getForecast(city) {
  const slug = normalizeCitySlug(city);
  if (!slug) {
    throw new Error("City ID is required.");
  }

  const params = new URLSearchParams({ city: slug });
  return apiRequest(`/forecast?${params.toString()}`);
}

// GET /payo?city=...&leave=...&return=...&lang=...
export async function getPayo(params) {
  const slug = normalizeCitySlug(params?.city);
  if (!slug) {
    throw new Error("City ID is required.");
  }

  const query = new URLSearchParams();
  const normalizedParams = {
    ...params,
    city: slug,
  };

  for (const [key, value] of Object.entries(normalizedParams)) {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  }

  return apiRequest(`/payo?${query.toString()}`);
}