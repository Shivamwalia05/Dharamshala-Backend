import express from "express";
import { storeLiveData, getLatestData } from "../controllers/ecu.controller.js";

const router = express.Router();

// POST endpoint for manual data storage
router.post("/data", (req, res) => {
  const data = req.body;
  storeLiveData(data);
  res.json({ 
    success: true, 
    message: "Data stored dynamically",
    data: data 
  });
});

// GET endpoint for latest data (optional, already in app.js)
router.get("/latest", async (req, res) => {
  try {
    const latestData = await getLatestData();
    res.json(latestData);
  } catch (error) {
    console.error("❌ Error fetching latest data:", error);
    res.status(500).json({ error: "Failed to fetch latest data" });
  }
});

export default router;