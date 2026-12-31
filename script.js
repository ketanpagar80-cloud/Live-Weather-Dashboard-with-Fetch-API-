const form = document.getElementById("form");
const input = document.getElementById("city");
const status = document.getElementById("status");
const weatherSection = document.getElementById("weather");
const forecast = document.getElementById("forecast");

const GEO_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

// Find city coordinates
async function findCity(name) {

    const url = GEO_API
        + "?count=1&name="
        + encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City search service is unavailable.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
    }

    return data.results[0];
}

// Fetch weather
async function getWeather(lat, lon) {

    const url = WEATHER_API
        + "?latitude=" + lat
        + "&longitude=" + lon
        + "&current=temperature_2m,weather_code"
        + "&daily=weather_code,temperature_2m_max,"
        + "temperature_2m_min"
        + "&forecast_days=5"
        + "&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load weather data.");
    }

    return await response.json();
}

// Weather conditions
function getCondition(code) {

    if (code === 0) {
        return ["☀️", "Clear Sky"];
    }

    if (code <= 3) {
        return ["⛅", "Partly Cloudy"];
    }

    if (code <= 48) {
        return ["🌫️", "Foggy"];
    }

    if (code <= 67) {
        return ["🌧️", "Rainy"];
    }

    if (code <= 77) {
        return ["❄️", "Snowy"];
    }

    if (code <= 82) {
        return ["🌦️", "Rain Showers"];
    }

    if (code <= 86) {
        return ["🌨️", "Snow Showers"];
    }

    if (code >= 95) {
        return ["⛈️", "Thunderstorm"];
    }

    return ["🌡️", "Unknown"];
}

// Show weather on page
function renderWeather(city, data) {

    document.getElementById("cityName")
        .textContent = city.name + ", " + city.country;

    document.getElementById("temperature")
        .textContent = data.current.temperature_2m + "°C";

    const condition = getCondition(
        data.current.weather_code
    );

    document.getElementById("weatherIcon")
        .textContent = condition[0];

    document.getElementById("condition")
        .textContent = condition[1];

    forecast.replaceChildren();

    // Create five forecast cards
    for (let i = 0; i < data.daily.time.length; i++) {

        const card = document.createElement("div");

        card.className = "day";

        const date = document.createElement("p");

        date.textContent = data.daily.time[i];

        const icon = document.createElement("span");

        icon.textContent = getCondition(
            data.daily.weather_code[i]
        )[0];

        const max = document.createElement("p");

        max.textContent =
            "Max: " + data.daily.temperature_2m_max[i] + "°";

        const min = document.createElement("p");

        min.textContent =
            "Min: " + data.daily.temperature_2m_min[i] + "°";

        card.append(date, icon, max, min);

        forecast.append(card);
    }

    weatherSection.hidden = false;
}

// Search city
async function searchWeather(name) {

    if (!name) {

        weatherSection.hidden = true;

        status.textContent = "Please enter a city name.";

        return;
    }

    weatherSection.hidden = true;

    status.textContent = "Loading weather...";

    try {

        const city = await findCity(name);

        const data = await getWeather(
            city.latitude,
            city.longitude
        );

        renderWeather(city, data);

        localStorage.setItem("lastCity", name);

        status.textContent = "";

    } catch (error) {

        if (error instanceof TypeError) {

            status.textContent =
                "Network error. Check your internet connection.";

        } else {

            status.textContent = error.message;
        }
    }
}

// Form submit event
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = input.value.trim();

    searchWeather(name);
});

// Load last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {

    input.value = lastCity;

    searchWeather(lastCity);
}
