const axios = require("axios");

// Alger : 36.75, 3.06
const URL =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=36.75&longitude=3.06" +
  "&current=temperature_2m,relative_humidity_2m";

async function fetchWeather() {
  const { data } = await axios.get(URL, { timeout: 10000 });
  const c = data.current;
  if (!c) throw new Error("Réponse Open-Meteo invalide");
  return {
    temperature: c.temperature_2m,
    humidity: c.relative_humidity_2m,
    timestamp: new Date(), // heure de la collecte
  };
}

module.exports = fetchWeather;
