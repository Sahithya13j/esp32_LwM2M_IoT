const express = require("express");

const app = express();
const PORT = process.env.PORT || 10000;

const LESHAN =
  "https://leshan.eclipseprojects.io/api/clients/anjay-esp32-client";

app.use(express.json());
app.use(express.static(__dirname));

let latestSensorData = {
  device_id: "anjay-esp32-client",
  temperature: null,
  humidity: null,
  light: null,
  received_at: null
};

async function readValue(objectId) {
  const url = `${LESHAN}/${objectId}/0/5700`;
  const response = await fetch(url);
  const body = await response.json();

  console.log("Leshan response:", objectId, body);

  if (!response.ok) {
    throw new Error(`${objectId}: HTTP ${response.status}`);
  }

  return Number(body.value ?? body.content?.value ?? body);
}

async function updateFromLeshan() {
  try {
    latestSensorData = {
      device_id: "anjay-esp32-client",
      light: await readValue(3301),
      temperature: await readValue(3303),
      humidity: await readValue(3304),
      received_at: new Date().toISOString()
    };

    console.log("UPDATED:", latestSensorData);
  } catch (error) {
    console.log("LESHAN ERROR:", error.message);
  }
}

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.get("/api/sensor", (req, res) => {
  res.json(latestSensorData);
});

app.get("/health", (req, res) => {
  res.json({ status: "running" });
});

updateFromLeshan();
setInterval(updateFromLeshan, 5000);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Dashboard running on port ${PORT}`);
});