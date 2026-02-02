const fs = require("fs");
const crypto = require("crypto");
const generateSensorData = require("./data");

// 🔥 SINGLE SOURCE OF TRUTH
const runId = "run2";   // change to run2, run3 manually when needed

// Random devices: 3–5
const deviceCount = Math.floor(Math.random() * 3) + 3;
const devices = Array.from({ length: deviceCount }, (_, i) => `device${101 + i}`);

const rawDir = `./runs/${runId}/raw`;
fs.mkdirSync(rawDir, { recursive: true });

devices.forEach(deviceId => {
  const privateKey = fs.readFileSync(`./keys/${deviceId}_private.pem`, "utf8");

  const reading = generateSensorData(deviceId);
  const payloadString = JSON.stringify(reading);

  const sign = crypto.createSign("SHA256");
  sign.update(payloadString);
  sign.end();

  const signature = sign.sign(privateKey, "hex");

  fs.writeFileSync(
    `${rawDir}/${deviceId}.json`,
    JSON.stringify(
      { device_id: deviceId, payload: reading, signature },
      null,
      2
    )
  );
});

console.log(`📡 Generated ${deviceCount} devices for ${runId}`);
