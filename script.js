const apiKey = "b06cbb8be20af49dc8b8cb57bb7a288f";



const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const weatherResult = document.getElementById("weatherResult");
const forecastResult = document.getElementById("forecastResult");
const recentCities = document.getElementById("recentCities");
const unitToggle = document.getElementById("unitToggle");

let isCelsius = true;

// ------------------ SEARCH BY CITY ------------------
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) {
        showError("Please enter a city name");
        return;
    }

    saveCity(city);
    fetchWeather(city);      // today + forecast handled inside
});


// ------------------ CURRENT LOCATION ------------------
locationBtn.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(position => {
        fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
    });
});
// Commit 7: optimize geolocation handling

// ------------------ FETCH WEATHER ------------------
function fetchWeather(city) {
    fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    )
        .then(res => res.json())
        .then(data => {
            if (data.cod !== 200) {
                showError("City not found");
                return;
            }
            renderToday(data);
            fetchForecast(city);
        });
}

function fetchWeatherByCoords(lat, lon) {
    fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    )
        .then(res => res.json())
        .then(data => {
            renderToday(data);
            fetchForecast(data.name);
        });
}
function getWeatherIcon(condition) {
    if (condition.includes("Rain")) return "🌧";
    if (condition.includes("Cloud")) return "☁️";
    if (condition.includes("Clear")) return "☀️";
    if (condition.includes("Snow")) return "❄️";
    return "🌡";
}
// ------------------ TODAY WEATHER ------------------
function renderToday(data) {
    const temp = isCelsius ? data.main.temp : (data.main.temp * 9) / 5 + 32;
    document.body.classList.remove("sunny", "rainy", "cloudy");

    if (data.weather[0].main.includes("Rain")) {
        document.body.classList.add("rainy");
    } else if (data.weather[0].main.includes("Cloud")) {
        document.body.classList.add("cloudy");
    } else {
        document.body.classList.add("sunny");
    }

    weatherResult.innerHTML = `
  <div class="fade-in bg-white/80 backdrop-blur p-5 rounded-xl shadow-md">
    <h3 class="text-2xl font-bold mb-2">${data.name}</h3>

    <div class="flex justify-center items-center gap-2 text-xl">
      <span>${getWeatherIcon(data.weather[0].main)}</span>
      <span>${temp.toFixed(1)} ${isCelsius ? "°C" : "°F"}</span>
    </div>

    <div class="mt-3 text-sm space-y-1">
      <p>💧 Humidity: ${data.main.humidity}%</p>
      <p>🌬 Wind: ${data.wind.speed} m/s</p>
      <p>🌥 Condition: ${data.weather[0].description}</p>
    </div>
  </div>
`;



    if (data.main.temp > 40) {
        showError("⚠ Extreme Heat Alert!");
    }
}


// ------------------ FORECAST ------------------
function fetchForecast(city) {
    forecastResult.innerHTML = "";

    fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
    )
        .then(res => res.json())
        .then(data => {
            // 🔍 DEBUG CHECK
            console.log("Forecast API data:", data);

            // Forecast API error handling
            if (data.cod !== "200") {
                forecastResult.innerHTML =
                    "<p class='text-red-600'>Forecast API error</p>";
                return;
            }

            if (!data.list) {
                forecastResult.innerHTML =
                    "<p class='text-red-600'>Forecast data unavailable</p>";
                return;
            }
            // Commit 9: forecast section structure



            // Clear forecast
            forecastResult.innerHTML = "";

            // Loop every 24 hours (8 × 3-hour slots)
            for (let i = 0; i < data.list.length; i += 8) {
                const day = data.list[i];

                forecastResult.innerHTML += `
                    <div class="fade-in bg-white/80 backdrop-blur rounded-xl p-3 shadow-lg text-center hover:scale-105 transition">
                        <p class="font-semibold">${day.dt_txt.split(" ")[0]}</p>
                        <p class="text-2xl">${getWeatherIcon(day.weather[0].main)}</p>
                        <p class="mt-1">🌡 ${day.main.temp} °C</p>
                        <p>💧 ${day.main.humidity}%</p>
                        <p>🌬 ${day.wind.speed} m/s</p>
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error("Forecast error:", error);
            forecastResult.innerHTML =
                "<p class='text-red-600'>Error loading forecast</p>";
        });
}


// ------------------ ERRORS ------------------
function showError(msg) {
    weatherResult.innerHTML = `<p class="text-red-600 font-bold">${msg}</p>`;
}
// Commit 8: improve error handling messages
// ------------------ RECENT CITIES ------------------
function saveCity(city) {
    let cities = JSON.parse(localStorage.getItem("cities")) || [];
    if (!cities.includes(city)) {
        cities.unshift(city);
        localStorage.setItem("cities", JSON.stringify(cities.slice(0, 5)));
    }
    renderDropdown();
}

function renderDropdown() {
    const cities = JSON.parse(localStorage.getItem("cities")) || [];

    if (cities.length === 0) {
        recentCities.classList.add("hidden");
        return;
    }

    recentCities.classList.remove("hidden");
    recentCities.innerHTML = `<option value="">Select recent city</option>`;

    cities.forEach(city => {
        const option = document.createElement("option");
        option.value = city;
        option.textContent = city;
        recentCities.appendChild(option);
    });
}


recentCities.addEventListener("change", e => {
    const city = e.target.value;
    if (!city || city === "Select recent city") return;

    fetchWeather(city);   //  this will also fetch forecast
});


// ------------------ UNIT TOGGLE ------------------
unitToggle.addEventListener("click", () => {
    isCelsius = !isCelsius;

    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
    }
});
// Code refactoring notes for future enhancements

// Load recent cities on refresh
renderDropdown();
//  improve city search readability