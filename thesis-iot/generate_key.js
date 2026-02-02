const fs = require("fs");
const crypto = require("crypto");

const keyDir = "./keys";
fs.mkdirSync(keyDir, { recursive: true });

// Devices are FIXED: device101 → device105
const devices = Array.from({ length: 5 }, (_, i) => `device${101 + i}`);

devices.forEach(deviceId => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: "pkcs1",
      format: "pem"
    },
    privateKeyEncoding: {
      type: "pkcs1",
      format: "pem"
    }
  });

  fs.writeFileSync(`${keyDir}/${deviceId}_public.pem`, publicKey);
  fs.writeFileSync(`${keyDir}/${deviceId}_private.pem`, privateKey);

  console.log(`🔑 Keys generated for ${deviceId}`);
});

console.log("✅ All device keys generated (device101–device105)");
