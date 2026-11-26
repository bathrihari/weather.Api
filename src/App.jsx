
import { useState } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  const searchWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    if (!API_KEY) {
      setError("API key missing. Check your .env file.");
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      // Step 1: Find city coordinates
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`;

      const geoResponse = await fetch(geoUrl);
      const locations = await geoResponse.json();

      if (!geoResponse.ok) {
        throw new Error(locations.message || "Location search failed");
      }

      if (!locations.length) {
        throw new Error("City not found. Try another city.");
      }

      const { lat, lon, name, country, state } = locations[0];

      // Step 2: Get current weather
      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

      const response = await fetch(weatherUrl);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Weather data unavailable");
      }

      setWeather({
        ...data,
        name,
        sys: { ...data.sys, country },
        state
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="weather-box">

        <h1>🌤️ Weather App</h1>
        <p className="subtitle">
          Find the weather in your city
        </p>

        <div className="search-box">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") searchWeather();
            }}
          />

          <button onClick={searchWeather} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {loading && (
          <p className="message">Getting weather information...</p>
        )}

        {error && (
          <p className="error">{error}</p>
        )}

        {weather && (
          <div className="weather-result">

            <h2>{weather.name}, {weather.sys.country}</h2>

            {weather.state && <p>{weather.state}</p>}

            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
            />

            <h1 className="temperature">
              {Math.round(weather.main.temp)}°C
            </h1>

            <h3 className="description">
              {weather.weather[0].description}
            </h3>

            <div className="details">

              <div className="detail-card">
                <span>💧</span>
                <p>Humidity</p>
                <strong>{weather.main.humidity}%</strong>
              </div>

              <div className="detail-card">
                <span>💨</span>
                <p>Wind Speed</p>
                <strong>{weather.wind.speed} m/s</strong>
              </div>

              <div className="detail-card">
                <span>🌡️</span>
                <p>Feels Like</p>
                <strong>
                  {Math.round(weather.main.feels_like)}°C
                </strong>
              </div>

            </div>
          </div>
        )}

        {!weather && !loading && !error && (
          <p className="welcome">
            Search for a city to see its current weather.
          </p>
        )}

      </div>
    </div>
  );
}

export default App;
