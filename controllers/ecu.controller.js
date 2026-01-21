import { Point } from "@influxdata/influxdb-client";
import { writeApi, queryApi } from "../config/db.js";

let lastEcuData = null;

export const storeLiveData = (data) => {
  lastEcuData = data;

  const point = new Point("dharamshala_live");

  if (data.project) point.tag("project", data.project);
  if (data.device_id) point.tag("device_id", data.device_id);

  for (const key in data) {
    if (key !== "project" && key !== "device_id") {
      const value = parseFloat(data[key]);
      if (!isNaN(value)) point.floatField(key, value);
    }
  }

  point.timestamp(new Date());
  
  try {
    writeApi.writePoint(point);
    console.log("[LIVE] Stored data:", data);
  } catch (error) {
    console.error("❌ Error writing to InfluxDB:", error);
  }
};

export const storeHistoricalData = () => {
  if (!lastEcuData) {
    console.log("[HISTORICAL] No data to store");
    return;
  }

  const point = new Point("dharamshala_history");

  if (lastEcuData.project) point.tag("project", lastEcuData.project);
  if (lastEcuData.device_id) point.tag("device_id", lastEcuData.device_id);

  for (const key in lastEcuData) {
    if (key !== "project" && key !== "device_id") {
      const value = parseFloat(lastEcuData[key]);
      if (!isNaN(value)) point.floatField(key, value);
    }
  }

  point.timestamp(new Date());
  
  try {
    writeApi.writePoint(point);
    console.log("[HISTORICAL] Stored data:", lastEcuData);
  } catch (error) {
    console.error("Error writing historical data:", error);
  }
};

export const getLatestData = async () => {
  return new Promise((resolve, reject) => {
    const query = `
      from(bucket: "${process.env.INFLUX_BUCKET}")
        |> range(start: -1h)
        |> filter(fn: (r) => r._measurement == "dharamshala_live")
        |> last()
    `;

    const results = {};
    let hasData = false;

    queryApi.queryRows(query, {
      next(row, tableMeta) {
        hasData = true;
        const o = tableMeta.toObject(row);
       
        console.log("Row data:", o);

        if (o._field && o._value !== undefined) {
          const numValue = parseFloat(o._value);
          results[o._field] = isNaN(numValue) ? o._value : numValue;
        }
        
        if (o.project) results.project = o.project;
        if (o.device_id) results.device_id = o.device_id;
        

        results.timestamp = o._time;
      },
      error(error) {
        console.error("Query error:", error);
        reject(error);
      },
      complete() {
        console.log("Query complete, results:", results);

        if (!hasData || Object.keys(results).length === 0) {
          console.log("No data from query, using lastEcuData:", lastEcuData);
          resolve(lastEcuData || { message: "No data available" });
        } else {
          resolve(results);
        }
      },
    });
  });
};


export const getLatestDataSimple = async () => {
  try {
    const query = `
      from(bucket: "${process.env.INFLUX_BUCKET}")
        |> range(start: -1h)
        |> filter(fn: (r) => r._measurement == "dharamshala_live")
        |> last()
    `;

    const results = {};
    
   
    const rows = await queryApi.collectRows(query);
    
    console.log("Raw rows from InfluxDB:", rows);
    
    if (rows.length === 0) {
      console.log("No data found, returning lastEcuData");
      return lastEcuData || { message: "No data available" };
    }
    
    // Group by field
    rows.forEach(row => {
      if (row._field && row._value !== undefined) {
        const numValue = parseFloat(row._value);
        results[row._field] = isNaN(numValue) ? row._value : numValue;
      }
      if (row.project) results.project = row.project;
      if (row.device_id) results.device_id = row.device_id;
      results.timestamp = row._time;
    });
    
    return results;
  } catch (error) {
    console.error("❌ Error in getLatestDataSimple:", error);
    return lastEcuData || { error: "Failed to fetch data" };
  }
};