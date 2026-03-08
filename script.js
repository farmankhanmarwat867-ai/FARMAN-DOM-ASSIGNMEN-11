const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");

// Task 7: Load last searched city on page reload
window.addEventListener("load", () => {
  const lastCity = localStorage.getItem("lastCity");
  if (lastCity) getWeather(lastCity);
});

// Task 1 & 6: Event Listeners
searchBtn.addEventListener("click", () => getWeather(cityInput.value));
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") getWeather(cityInput.value);
});

async function getWeather(city) {
  if (!city) return;

  // Task 4: Loading State
  weatherResult.innerHTML = `<p class="loading">Searching for ${city}...</p>`;

  try {
    // STEP 1: Get Coordinates (Lat/Lon) from City Name
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`,
    );
    const geoData = await geoRes.json();

    // Task 5: Error Handling (City not found)
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found");
    }

    const { latitude, longitude, name } = geoData.results[0];

    // STEP 2: Fetch Weather Data using Coordinates
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relative_humidity_2m`,
    );
    const weatherData = await weatherRes.json();

    // Task 7: Save to localStorage
    localStorage.setItem("lastCity", name);

    displayWeather(name, weatherData.current_weather, weatherData.hourly);
  } catch (error) {
    weatherResult.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

// Task 3: Display Weather Information
function displayWeather(cityName, current, hourly) {
  // Note: Open-Meteo uses numeric codes for descriptions (e.g., 0 = Clear)
  const description = current.weathercode === 0 ? "Clear Sky" : "Cloudy/Rainy";
  const humidity = hourly.relative_humidity_2m[0];

  weatherResult.innerHTML = `
        <div class="weather-info">
            <h2>${cityName}</h2>
            <p class="temp">${Math.round(current.temperature)}°C</p>
            <p class="desc">${description}</p>
            <div class="details">
                <p>Humidity: ${humidity}%</p>
                <p>Wind Speed: ${current.windspeed} km/h</p>
            </div>
        </div>
    `;
}
