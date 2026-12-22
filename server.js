require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");
const readingRoutes = require("./routes/readingRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";

app.use(express.json());
app.use(express.static("public"));
app.use("/api", readingRoutes);

async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    await Reading.create(data);
    console.log("Mesure stockée :", data);
  } catch (err) {
    console.error("Erreur de collecte :", err.message);
  }
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("MongoDB connecté");
    app.listen(PORT, () => console.log(`Serveur sur le port ${PORT}`));
    fetchAndStore(); // première mesure au démarrage
    setInterval(fetchAndStore, 60 * 60 * 1000); // puis toutes les heures
  })
  .catch((err) => {
    console.error("Connexion MongoDB échouée :", err.message);
    process.exit(1);
  });
