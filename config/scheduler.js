import dotenv from "dotenv";
dotenv.config();

import { storeHistoricalData } from "../controllers/ecu.controller.js";


const HISTORICAL_INTERVAL_MIN = process.env.HISTORICAL_INTERVAL_MIN || 1;

setInterval(() => {
  storeHistoricalData();
  console.log(`🕒 Historical data stored (every ${HISTORICAL_INTERVAL_MIN} min)`);
}, HISTORICAL_INTERVAL_MIN * 60 * 1000);
