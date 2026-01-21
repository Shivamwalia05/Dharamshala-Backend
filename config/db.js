import dotenv from "dotenv";
dotenv.config(); 

import { InfluxDB } from "@influxdata/influxdb-client";

const influxDB = new InfluxDB({
  url: process.env.INFLUX_URL,
  token: process.env.INFLUX_TOKEN,
});

export const writeApi = influxDB.getWriteApi(
  process.env.INFLUX_ORG,
  process.env.INFLUX_BUCKET,
  "ms"
);


export const queryApi = influxDB.getQueryApi(process.env.INFLUX_ORG);


setInterval(() => {
  writeApi.flush().catch(console.error);
}, 10000);