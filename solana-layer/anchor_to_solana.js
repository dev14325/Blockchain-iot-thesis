const {
  Connection,
  Keypair,
  Transaction,
  sendAndConfirmTransaction,
  clusterApiUrl,
  PublicKey
} = require("@solana/web3.js");

const fs = require("fs");

// 🔍 Detect latest anchor payload automatically
const files = fs.readdirSync("../fabric-iot");
const anchorFiles = files.filter(f => f.endsWith("_anchor_payload.json"));

if (anchorFiles.length === 0) {
  console.error("❌ No anchor payload found");
  process.exit(1);
}

// Sort and pick latest run (run1, run2, ...)
anchorFiles.sort();
const latestAnchorFile = anchorFiles[anchorFiles.length - 1];
const runId = latestAnchorFile.replace("_anchor_payload.json", "");

// Load anchor payload
const anchorData = JSON.parse(
  fs.readFileSync(`../fabric-iot/${latestAnchorFile}`, "utf8")
);

// Connect to Solana Devnet
const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
const payer = Keypair.generate();

// Solana Memo Program ID (official)
const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

(async () => {
  console.log("🔗 Connecting to Solana devnet...");

  // Airdrop SOL for fees
  const airdropSig = await connection.requestAirdrop(
    payer.publicKey,
    1e9
  );
  await connection.confirmTransaction(airdropSig);

  console.log("💸 Airdrop received");

  // Create memo transaction with Merkle root
  const tx = new Transaction().add({
    keys: [],
    programId: MEMO_PROGRAM_ID,
    data: Buffer.from(anchorData.merkle_root, "utf8")
  });

  const signature = await sendAndConfirmTransaction(
    connection,
    tx,
    [payer]
  );

  // 🔐 Store Solana proof PER RUN
  fs.writeFileSync(
    `./${runId}_anchor_tx.json`,
    JSON.stringify(
      {
        run: runId,
        merkle_root: anchorData.merkle_root,
        solana_tx: signature,
        network: "devnet"
      },
      null,
      2
    )
  );

  console.log("✅ Merkle root anchored on Solana");
  console.log("🧪 Run:", runId);
  console.log("🔑 Transaction Signature:", signature);
  console.log("📌 Anchored Merkle Root:", anchorData.merkle_root);
})();
