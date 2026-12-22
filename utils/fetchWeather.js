const axios = require("axios");

const LAT = 36.75; // Alger
const LON = 3.06;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// API principale : Open-Meteo
async function fromOpenMeteo() {
  const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: LAT,
      longitude: LON,
      current: "temperature_2m,relative_humidity_2m",
    },
    timeout: 10000,
  });
  const c = data.current;
  if (!c) throw new Error("Réponse Open-Meteo invalide");
  return { temperature: c.temperature_2m, humidity: c.relative_humidity_2m };
}

// API de secours : MET Norway (User-Agent obligatoire)
async function fromMetNo() {
  const { data } = await axios.get(
    "https://api.met.no/weatherapi/locationforecast/2.0/compact",
    {
      params: { lat: LAT, lon: LON },
      headers: { "User-Agent": "usthb-pset5-iot-weather/1.0 (student project)" },
      timeout: 10000,
    }
  );
  const d = data.properties.timeseries[0].data.instant.details;
  return { temperature: d.air_temperature, humidity: d.relative_humidity };
}

async function fetchWeather() {
  let values;
  try {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        values = await fromOpenMeteo();
        break;
      } catch (err) {
        const status = err.response && err.response.status;
        if (attempt === 3 || (status && status !== 429 && status < 500)) throw err;
        await sleep(attempt * 2000);
      }
    }
  } catch (err) {
    console.warn("Open-Meteo indisponible, bascule sur MET Norway :", err.message);
    values = await fromMetNo();
  }
  return { ...values, timestamp: new Date() };
}

module.exports = fetchWeather;
