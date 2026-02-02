const fs = require("fs");
const crypto = require("crypto");

// 🔍 Detect latest run automatically
const files = fs.readdirSync(".");
const runBlockFiles = files.filter(f => f.endsWith("_block.json"));

if (runBlockFiles.length === 0) {
  console.error("❌ No Fabric block found");
  process.exit(1);
}

// Pick latest run block (run1_block.json, run2_block.json, ...)
runBlockFiles.sort();
const latestBlockFile = runBlockFiles[runBlockFiles.length - 1];
const runId = latestBlockFile.replace("_block.json", "");

// Load Fabric block
const block = JSON.parse(
  fs.readFileSync(`./${latestBlockFile}`, "utf8")
);

// Extract hashes
let hashes = block.transactions.map(tx => tx.data_hash);

if (hashes.length === 0) {
  console.error("❌ No transactions in Fabric block");
  process.exit(1);
}

// Helper: hash two values
function hashPair(a, b) {
  return crypto
    .createHash("sha256")
    .update(a + b)
    .digest("hex");
}

// Build Merkle Tree
while (hashes.length > 1) {
  let temp = [];
  for (let i = 0; i < hashes.length; i += 2) {
    if (i + 1 < hashes.length) {
      temp.push(hashPair(hashes[i], hashes[i + 1]));
    } else {
      temp.push(hashes[i]); // odd node
    }
  }
  hashes = temp;
}

const merkleRoot = hashes[0];

// Anchor payload (per run)
const anchorPayload = {
  run: runId,
  merkle_root: merkleRoot,
  tx_count: block.transactions.length,
  fabric_block: latestBlockFile,
  timestamp: block.timestamp
};

fs.writeFileSync(
  `./${runId}_anchor_payload.json`,
  JSON.stringify(anchorPayload, null, 2)
);

console.log("🌳 Merkle Root generated");
console.log(anchorPayload);
