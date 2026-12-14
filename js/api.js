const API_BASE = "https://p2pclouds.up.railway.app/v1/learn/weather";

// Calls the API and returns the raw JSON. Throws a readable error on failure.
export async function fetchWeather(city) {
  let response;
  try {
    response = await fetch(`${API_BASE}?city=${encodeURIComponent(city)}`);
  } catch {
    throw new Error("Network error. Check your internet connection or the API server.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || !data || data.error) {
    const message =
      typeof data?.error === "string"
        ? data.error
        : data?.error?.message || `Could not get weather (status ${response.status}).`;
    throw new Error(message);
  }

  return data;
}

// Picks only the fields the UI needs, with safe fallbacks
export function normalize(data) {
  const loc = data.location ?? {};
  const cur = data.current ?? {};

  // Some APIs return icons starting with "//", so add the protocol
  const icon = cur.condition?.icon ?? "";

  return {
    city: loc.name ?? "Unknown",
    region: loc.region ?? "",
    country: loc.country ?? "",
    localtime: loc.localtime ?? "",
    lat: loc.lat,
    lon: loc.lon,
    isDay: cur.is_day === 1,
    temp: cur.temp_c,
    feelsLike: cur.feelslike_c,
    condition: cur.condition?.text ?? "",
    icon: icon.startsWith("//") ? `https:${icon}` : icon,
    humidity: cur.humidity,
    wind: cur.wind_kph,
    windDir: cur.wind_dir ?? "",
    uv: cur.uv,
    visibility: cur.vis_km,
    pressure: cur.pressure_mb,
    cloud: cur.cloud,
  };
}