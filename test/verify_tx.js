const fs = require("fs");
const crypto = require("crypto");

const deviceId = process.argv[2];

if (!deviceId) {
  console.error("❌ Usage: node verify_tx.js <deviceId>");
  process.exit(1);
}

// 🔍 Detect latest run automatically
const runs = fs.readdirSync("../thesis-iot/runs").sort();
const runId = runs[runs.length - 1];

const verifiedPath = `../thesis-iot/runs/${runId}/verified/${deviceId}_verified.json`;
const hashPath = `../thesis-iot/runs/${runId}/hashes/${deviceId}_hash.json`;

if (!fs.existsSync(verifiedPath) || !fs.existsSync(hashPath)) {
  console.error(`❌ Data not found for ${deviceId} in ${runId}`);
  process.exit(1);
}

// Load verified payload
const payload = JSON.parse(fs.readFileSync(verifiedPath, "utf8"));

// Load stored hash
const storedObj = JSON.parse(fs.readFileSync(hashPath, "utf8"));
const storedHash = storedObj.hash;

// Recompute hash from payload
const recomputedHash = crypto
  .createHash("sha256")
  .update(JSON.stringify(payload))
  .digest("hex");

// 🔎 DISPLAY EVERYTHING CLEARLY
console.log("────────────────────────────────────────");
console.log("🧪 VERIFICATION DETAILS");
console.log("────────────────────────────────────────");
console.log("📌 Run ID      :", runId);
console.log("📟 Device ID   :", deviceId);

console.log("\n📄 Verified Payload (input to hash):");
console.log(JSON.stringify(payload, null, 2));

console.log("\n🔁 Recomputed Hash (now):");
console.log(recomputedHash);

console.log("\n📦 Stored Hash (generated earlier):");
console.log(storedHash);

console.log("\n🔍 RESULT:");
if (recomputedHash === storedHash) {
  console.log("✅ HASH MATCH — Data integrity VERIFIED");
} else {
  console.log("❌ HASH MISMATCH — Data integrity FAILED");
}
console.log("────────────────────────────────────────");
