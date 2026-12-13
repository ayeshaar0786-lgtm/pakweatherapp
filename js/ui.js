const $ = (id) => document.getElementById(id);

// Show or hide the loading message
export function showLoading(isLoading) {
  $("loading").classList.toggle("hidden", !isLoading);
}

// Show an error and hide the weather card
export function showError(message) {
  $("error").textContent = message;
  $("error").classList.remove("hidden");
  $("card").classList.add("hidden");
}

export function clearError() {
  $("error").textContent = "";
  $("error").classList.add("hidden");
}

// Fill the card with weather data
export function showWeather(w) {
  const dash = (value, suffix = "") =>
    value === undefined || value === null || value === "" ? "--" : `${value}${suffix}`;

  $("city").textContent = w.city;
  $("place").textContent = [w.region, w.country].filter(Boolean).join(", ");
  $("localtime").textContent = w.localtime ? `Local time: ${w.localtime}` : "";
  $("icon").src = w.icon;
  $("icon").alt = w.condition;
  $("temp").textContent = dash(w.temp, "°C");
  $("condition").textContent = w.condition;
  $("feels").textContent = dash(w.feelsLike, "°C");
  $("humidity").textContent = dash(w.humidity, "%");
  $("wind").textContent = `${dash(w.wind, " km/h")} ${w.windDir}`.trim();
  $("updated").textContent = `Updated ${new Date().toLocaleTimeString()}`;

  $("card").classList.remove("hidden");
}

// Show buttons for recently searched cities
export function renderRecent(cities, onPick) {
  const container = $("recent");
  container.innerHTML = "";

  cities.forEach((city) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = city;
    button.className =
      "rounded-full bg-white/20 px-3 py-1 text-sm transition hover:bg-white/30";
    button.addEventListener("click", () => onPick(city));
    container.appendChild(button);
  });
}