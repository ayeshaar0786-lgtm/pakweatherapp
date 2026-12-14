import { fetchWeather, normalize } from "./api.js";
import { fetchCityPhoto } from "./photo.js";
import {
  showLoading,
  showError,
  clearError,
  showWeather,
  showCityPhoto,
  clearCityPhoto,
  renderRecent,
} from "./ui.js";

const $ = (id) => document.getElementById(id);

const RECENT_KEY = "weather:recent";
const MAX_RECENT = 6;
const REFRESH_EVERY_MS = 10 * 60 * 1000; // refresh the current city every 10 minutes
const POPULAR_CITIES = ["Lahore", "Karachi", "Islamabad", "Dubai", "London", "Tokyo", "Paris", "New York"];

let currentCity = null;
let searchToken = 0;

// ---------- Recent searches (saved in localStorage) ----------

function getRecent() {
  return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
}

function saveRecent(city) {
  const list = getRecent().filter((c) => c.toLowerCase() !== city.toLowerCase());
  list.unshift(city);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
  paintCityChips();
}

function paintCityChips() {
  const recent = getRecent();
  const extras = POPULAR_CITIES.filter(
    (city) => !recent.some((item) => item.toLowerCase() === city.toLowerCase())
  );
  renderRecent([...recent, ...extras].slice(0, 8), (picked) => {
    $("cityInput").value = picked;
    search(picked);
  });
}

// ---------- Main search ----------

async function search(city) {
  const cleanCity = city.trim();
  if (!cleanCity) return;

  const token = ++searchToken;
  clearError();
  showLoading(true);

  try {
    const raw = await fetchWeather(cleanCity);
    if (token !== searchToken) return;

    const weather = normalize(raw);
    currentCity = cleanCity;
    showWeather(weather);
    saveRecent(cleanCity);

    const photo = await fetchCityPhoto(weather);
    if (token !== searchToken) return;
    showCityPhoto(photo, weather.city);
  } catch (error) {
    if (token !== searchToken) return;
    showError(error.message);
  } finally {
    if (token === searchToken) showLoading(false);
  }
}

// ---------- Events ----------

$("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  search($("cityInput").value);
});

$("refresh").addEventListener("click", () => {
  if (currentCity) search(currentCity);
});

// ---------- Start ----------

clearCityPhoto();
paintCityChips();

setInterval(() => {
  if (currentCity) search(currentCity);
}, REFRESH_EVERY_MS);
