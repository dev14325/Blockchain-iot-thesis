const fs = require("fs");
const crypto = require("crypto");

// 🔍 Find latest run automatically
const runs = fs.readdirSync("./runs").sort();
const runId = runs[runs.length - 1];

const rawDir = `./runs/${runId}/raw`;
const verifiedDir = `./runs/${runId}/verified`;
const hashDir = `./runs/${runId}/hashes`;

fs.mkdirSync(verifiedDir, { recursive: true });
fs.mkdirSync(hashDir, { recursive: true });

const files = fs.readdirSync(rawDir);

files.forEach(file => {
  const packet = JSON.parse(fs.readFileSync(`${rawDir}/${file}`, "utf8"));
  const deviceId = packet.device_id;

  const publicKey = fs.readFileSync(`./keys/${deviceId}_public.pem`, "utf8");
  const payloadString = JSON.stringify(packet.payload);

  const verify = crypto.createVerify("SHA256");
  verify.update(payloadString);
  verify.end();

  if (!verify.verify(publicKey, packet.signature, "hex")) {
    console.error(`❌ Invalid signature for ${deviceId}`);
    return;
  }

  fs.writeFileSync(
    `${verifiedDir}/${deviceId}_verified.json`,
    JSON.stringify(packet.payload, null, 2)
  );

  const hash = crypto
    .createHash("sha256")
    .update(payloadString)
    .digest("hex");

  fs.writeFileSync(
    `${hashDir}/${deviceId}_hash.json`,
    JSON.stringify(
      { run: runId, device_id: deviceId, hash },
      null,
      2
    )
  );

  console.log(`✅ ${deviceId} verified & hashed`);
});

console.log(`🎯 Gateway completed for ${runId}`);
