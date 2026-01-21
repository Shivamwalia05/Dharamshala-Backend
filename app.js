import dotenv from "dotenv";
dotenv.config();
import express from "express";
import mqtt from "mqtt";

import { connectMongo } from "./config/mongo.js";
import authRouter from "./routes/auth.router.js";

// InfluxDB
import "./config/scheduler.js";
import { storeLiveData, getLatestData } from "./controllers/ecu.controller.js";
import ecuRouter from "./routes/ecu.routes.js"; 

const app = express();
app.use(express.json());

connectMongo();

app.get("/", (req, res) => {
  res.send("SCADA Backend (MQTT → InfluxDB + MongoDB Login) Running 🚀");
});

app.use("/auth", authRouter); 
app.use("/ecu", ecuRouter); 

app.get("/ecu/latest", async (req, res) => {
  try {
    const latestData = await getLatestData();
    res.json(latestData);
  } catch (error) {
    console.error("❌ Error fetching latest data:", error);
    res.status(500).json({ error: "Failed to fetch latest data" });
  }
});

const mqttClient = mqtt.connect(`mqtt://${process.env.MQTT_HOST}:${process.env.MQTT_PORT}`);

mqttClient.on("connect", () => {
  console.log("onnected to MQTT broker");
  mqttClient.subscribe(process.env.MQTT_TOPIC, (err) => {
    if (err) console.log("MQTT subscription error:", err);
    else console.log("📡 Subscribed to topic:", process.env.MQTT_TOPIC);
  });
});

mqttClient.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    storeLiveData(data); 
  } catch (err) {
    console.error("MQTT message parse error:", err.message);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});