const { execSync } = require("child_process");
const fs = require("fs");

function now() {
  return process.hrtime.bigint();
}
function ms(start, end) {
  return Number(end - start) / 1e6;
}
function run(cmd) {
  execSync(cmd, { stdio: "ignore" });
}

// ---------------- Detect latest run ----------------
const runs = fs.readdirSync("./runs").sort();
const runId = runs[runs.length - 1];
const runPath = `./runs/${runId}`;

console.log(`🧪 Measuring metrics for ${runId}`);

// ---------------- Count devices ----------------
const devices = fs.readdirSync(`${runPath}/raw`)
  .map(f => f.replace(".json", ""));

const metrics = {
  run: runId,
  device_count: devices.length,

  // OPEN
  open_ms: 0,

  // TRANSFER
  transfer_iot_auth_ms: 0,
  transfer_fabric_ms: 0,
  transfer_merkle_ms: 0,
  transfer_public_anchor_ms: 0,
  transfer_end_to_end_ms: 0,

  // QUERY
  query_ms: 0,

  // Throughput
  effective_throughput: 0,
  public_chain_tx: 1
};

// ---------------- OPEN (device initialization) ----------------
let t1 = now();
run("node generate_key.js");
let t2 = now();
metrics.open_ms = ms(t1, t2);

// ---------------- TRANSFER ----------------
const t0 = now();

// IoT authentication (single representative device)
t1 = now();
run(`node gateway_verify.js ${devices[0]}`);
t2 = now();
metrics.transfer_iot_auth_ms = ms(t1, t2);

// Fabric append
t1 = now();
run(`node ../fabric-iot/fabric_append.js ${devices[0]}`);
t2 = now();
metrics.transfer_fabric_ms = ms(t1, t2);

// Merkle aggregation
t1 = now();
run("node ../fabric-iot/merkle.js");
t2 = now();
metrics.transfer_merkle_ms = ms(t1, t2);

// Public blockchain anchor
// t1 = now();
// run("node ../solana-layer/anchor_to_solana.js");
// t2 = now();
// metrics.transfer_public_anchor_ms = ms(t1, t2);

// End-to-end
metrics.transfer_end_to_end_ms = ms(t0, now());

// ---------------- QUERY (verification) ----------------
t1 = now();
run(`node ../test/verify_tx.js ${devices[0]}`);
t2 = now();
metrics.query_ms = ms(t1, t2);

// ---------------- Throughput ----------------
const fabricBlock = JSON.parse(
  fs.readFileSync("../fabric-iot/run2_block.json", "utf8")
);

metrics.effective_throughput =
  fabricBlock.transactions.length / metrics.public_chain_tx;

// ---------------- Save ----------------
fs.writeFileSync(
  `${runPath}/metrics.json`,
  JSON.stringify(metrics, null, 2)
);

console.log("📊 Metrics generated:");
console.table(metrics);
