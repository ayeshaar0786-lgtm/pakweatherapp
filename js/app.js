import { fetchWeather, normalize } from "./api.js";
import { showLoading, showError, clearError, showWeather, renderRecent } from "./ui.js";

const $ = (id) => document.getElementById(id);

const RECENT_KEY = "weather:recent";
const MAX_RECENT = 5;
const REFRESH_EVERY_MS = 10 * 60 * 1000; // refresh the current city every 10 minutes

let currentCity = null;

// ---------- Recent searches (saved in localStorage) ----------

function getRecent() {
  return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
}

function saveRecent(city) {
  const list = getRecent().filter((c) => c.toLowerCase() !== city.toLowerCase());
  list.unshift(city);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
  renderRecent(list.slice(0, MAX_RECENT), (picked) => {
    $("cityInput").value = picked;
    search(picked);
  });
}

// ---------- Main search ----------

async function search(city) {
  const cleanCity = city.trim();
  if (!cleanCity) return;

  clearError();
  showLoading(true);

  try {
    const raw = await fetchWeather(cleanCity);
    currentCity = cleanCity;
    showWeather(normalize(raw));
    saveRecent(cleanCity);
  } catch (error) {
    showError(error.message);
  } finally {
    showLoading(false);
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

renderRecent(getRecent(), (picked) => {
  $("cityInput").value = picked;
  search(picked);
});

setInterval(() => {
  if (currentCity) search(currentCity);
}, REFRESH_EVERY_MS);