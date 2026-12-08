
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

/**
 * Shared GET request handler.
 */
async function apiRequest(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();

    throw new Error(
      `API Error ${response.status}: ${errorBody || response.statusText}`
    );
  }

  return response.json();
}

/**
 * Get all supported Philippine cities.
 * GET /cities
 */
export async function getCities() {
  const data = await apiRequest("/cities");

  if (!Array.isArray(data.cities)) {
    throw new Error("Invalid cities response from backend.");
  }

  return data.cities;
}

/**
 * Get a city's weather forecast.
 * GET /forecast?city={city}
 */
export async function getForecast(city) {
  if (!city) {
    throw new Error("A city ID is required.");
  }

  const params = new URLSearchParams({ city });

  return apiRequest(`/forecast?${params.toString()}`);
}

/**
 * Get weather advice.
 * GET /payo?city=...&leave=...&return=...&lang=...
 */
export async function getPayo(params) {
  if (!params?.city) {
    throw new Error("A city ID is required.");
  }

  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });

  return apiRequest(`/payo?${query.toString()}`);
}
