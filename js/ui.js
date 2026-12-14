const $ = (id) => document.getElementById(id);

const dash = (value, suffix = "") =>
  value === undefined || value === null || value === "" ? "--" : `${value}${suffix}`;

// Show or hide the loading message
export function showLoading(isLoading) {
  $("loading").classList.toggle("hidden", !isLoading);
  $("searchBtn").disabled = isLoading;
}

// Show an error and hide the weather card
export function showError(message) {
  $("error").textContent = message;
  $("error").classList.remove("hidden");
  $("card").classList.add("hidden");
  clearCityPhoto();
}

export function clearError() {
  $("error").textContent = "";
  $("error").classList.add("hidden");
}

export function clearCityPhoto() {
  const bg = $("bgPhoto");
  bg.style.backgroundImage = "";
  bg.classList.remove("is-visible");
  $("cityPhotoWrap").classList.add("hidden");
  $("cityPhoto").removeAttribute("src");
  $("photoCaption").textContent = "";
  $("photoCredit").classList.add("hidden");
}

export function showCityPhoto(photo, cityName) {
  if (!photo?.url) {
    clearCityPhoto();
    return;
  }

  const bg = $("bgPhoto");
  const image = $("cityPhoto");

  bg.style.backgroundImage = `url("${photo.url}")`;
  bg.classList.add("is-visible");

  image.onload = () => {
    $("cityPhotoWrap").classList.remove("hidden");
  };
  image.onerror = () => {
    $("cityPhotoWrap").classList.add("hidden");
  };
  image.src = photo.url;
  image.alt = photo.caption ? `${cityName}: ${photo.caption}` : `Photo of ${cityName}`;

  $("photoCaption").textContent = photo.caption || `A view of ${cityName}`;

  const credit = $("photoCredit");
  if (photo.pageUrl) {
    credit.href = photo.pageUrl;
    credit.classList.remove("hidden");
  } else {
    credit.classList.add("hidden");
  }
}

// Fill the card with weather data
export function showWeather(w) {
  $("city").textContent = w.city;
  $("place").textContent = [w.region, w.country].filter(Boolean).join(", ");
  $("localtime").textContent = w.localtime ? `Local time ${w.localtime}` : "";
  $("icon").src = w.icon;
  $("icon").alt = w.condition;
  $("temp").textContent = dash(w.temp, "°");
  $("tempUnit").textContent = "C";
  $("condition").textContent = w.condition;
  $("dayNight").textContent = w.isDay ? "Day" : "Night";
  $("feels").textContent = dash(w.feelsLike, "°C");
  $("humidity").textContent = dash(w.humidity, "%");
  $("wind").textContent = `${dash(w.wind, " km/h")} ${w.windDir}`.trim();
  $("uv").textContent = dash(w.uv);
  $("visibility").textContent = dash(w.visibility, " km");
  $("pressure").textContent = dash(w.pressure, " mb");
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
    button.className = "chip";
    button.addEventListener("click", () => onPick(city));
    container.appendChild(button);
  });
}
