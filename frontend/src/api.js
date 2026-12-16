const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

function normalizeCitySlug(rawCity) {
  if (!rawCity) return "";

  const cleaned = String(rawCity)
    .trim()
    .toLowerCase()
    .replace(/^metro\s+/, "")
    .replace(/-+metro-+manila$/, "")
    .replace(/\s+metro\s+manila$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleaned || String(rawCity).trim().toLowerCase();
}

async function apiRequest(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.text();

    throw new Error(
      `API Error ${response.status}: ${error}`
    );
  }

  return response.json();
}

// GET /cities
export async function getCities() {
  const data = await apiRequest("/cities");

  if (!Array.isArray(data.cities)) {
    throw new Error("Invalid cities response.");
  }

  return data.cities;
}

// GET /forecast?city={city}
export async function getForecast(city) {
  const normalizedCity = normalizeCitySlug(city);
  if (!normalizedCity) {
    throw new Error("City ID is required.");
  }

  const params = new URLSearchParams({ city: normalizedCity });

  return apiRequest(`/forecast?${params.toString()}`);
}

// GET /payo?city=...&leave=...&return=...&lang=...
export async function getPayo(params) {
  const normalizedCity = normalizeCitySlug(params?.city);
  if (!normalizedCity) {
    throw new Error("City ID is required.");
  }

  const query = new URLSearchParams();

  for (const [key, value] of Object.entries({
    ...params,
    city: normalizedCity,
  })) {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  }

  return apiRequest(`/payo?${query.toString()}`);
}