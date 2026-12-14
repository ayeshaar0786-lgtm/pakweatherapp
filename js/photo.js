const WIKI_SUMMARY = "https://en.wikipedia.org/api/rest_v1/page/summary/";
const WIKI_API = "https://en.wikipedia.org/w/api.php";

function cleanImageUrl(url) {
  if (!url) return "";
  return url.split("?")[0];
}

function toRadians(value) {
  return (value * Math.PI) / 180;
}

function distanceKm(lat1, lon1, lat2, lon2) {
  const earthKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * earthKm * Math.asin(Math.sqrt(a));
}

function photoFromSummary(data) {
  const url = cleanImageUrl(data?.originalimage?.source || data?.thumbnail?.source);
  if (!url) return null;

  return {
    url,
    title: data.title || "",
    caption: data.description || data.title || "",
    pageUrl: data.content_urls?.desktop?.page || "",
    lat: data.coordinates?.lat,
    lon: data.coordinates?.lon,
  };
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

async function fetchSummary(title) {
  if (!title) return null;
  const data = await fetchJson(`${WIKI_SUMMARY}${encodeURIComponent(title)}`);
  if (!data || data.type === "disambiguation" || data.type === "https://mediawiki.org/wiki/HyperSwitch/errors/not_found") {
    return null;
  }
  return data;
}

function isCloseEnough(photo, lat, lon) {
  if (lat == null || lon == null || photo?.lat == null || photo?.lon == null) return true;
  return distanceKm(lat, lon, photo.lat, photo.lon) <= 80;
}

async function fetchByName(weather) {
  const titles = [
    weather.city,
    weather.region ? `${weather.city}, ${weather.region}` : "",
    weather.country ? `${weather.city}, ${weather.country}` : "",
    weather.country ? `${weather.city} (${weather.country})` : "",
  ].filter(Boolean);

  const seen = new Set();
  for (const title of titles) {
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const summary = await fetchSummary(title);
    const photo = photoFromSummary(summary);
    if (photo && isCloseEnough(photo, weather.lat, weather.lon)) {
      return photo;
    }
  }

  return null;
}

async function fetchByLocation(weather) {
  if (weather.lat == null || weather.lon == null) return null;

  const params = new URLSearchParams({
    action: "query",
    generator: "geosearch",
    ggscoord: `${weather.lat}|${weather.lon}`,
    ggsradius: "10000",
    ggslimit: "12",
    prop: "pageimages|coordinates|description",
    piprop: "original|thumbnail",
    pithumbsize: "1600",
    format: "json",
    origin: "*",
  });

  const data = await fetchJson(`${WIKI_API}?${params.toString()}`);
  const pages = Object.values(data?.query?.pages || {});
  if (!pages.length) return null;

  const cityName = (weather.city || "").toLowerCase();
  const ranked = pages
    .map((page) => {
      const url = cleanImageUrl(page.original?.source || page.thumbnail?.source);
      const title = page.title || "";
      const pageLat = page.coordinates?.[0]?.lat;
      const pageLon = page.coordinates?.[0]?.lon;
      const titleScore = title.toLowerCase() === cityName ? 0 : title.toLowerCase().includes(cityName) ? 1 : 2;
      const dist =
        pageLat != null && pageLon != null
          ? distanceKm(weather.lat, weather.lon, pageLat, pageLon)
          : 99;
      return { page, url, title, titleScore, dist };
    })
    .filter((item) => item.url)
    .sort((a, b) => a.titleScore - b.titleScore || a.dist - b.dist);

  const best = ranked[0];
  if (!best) return null;

  return {
    url: best.url,
    title: best.title,
    caption: best.page.description || best.title,
    pageUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(best.title.replaceAll(" ", "_"))}`,
    lat: best.page.coordinates?.[0]?.lat,
    lon: best.page.coordinates?.[0]?.lon,
  };
}

// Finds a real photo of the searched city from Wikipedia / Wikimedia.
export async function fetchCityPhoto(weather) {
  try {
    return (await fetchByName(weather)) || (await fetchByLocation(weather));
  } catch {
    return null;
  }
}
