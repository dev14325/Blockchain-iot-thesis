const fs = require("fs");

// Detect latest run
const runs = fs.readdirSync("../thesis-iot/runs").sort();
const runId = runs[runs.length - 1];

const hashDir = `../thesis-iot/runs/${runId}/hashes`;
const blockPath = `./${runId}_block.json`;

if (!fs.existsSync(blockPath)) {
  fs.writeFileSync(
    blockPath,
    JSON.stringify(
      {
        fabric_channel: "mychannel",
        run: runId,
        block_number: 1024,
        transactions: [],
        timestamp: new Date().toISOString()
      },
      null,
      2
    )
  );
}

const block = JSON.parse(fs.readFileSync(blockPath));
const hashFiles = fs.readdirSync(hashDir);

hashFiles.forEach(file => {
  const hashData = JSON.parse(fs.readFileSync(`${hashDir}/${file}`));

  if (block.transactions.find(tx => tx.device_id === hashData.device_id)) {
    return;
  }

  block.transactions.push({
    tx_id: `T${block.transactions.length + 1}`,
    device_id: hashData.device_id,
    data_hash: hashData.hash
  });
});

fs.writeFileSync(blockPath, JSON.stringify(block, null, 2));
console.log(`✅ Fabric block created for ${runId}`);
