import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.PORT ?? 4010);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ service: "raxon-custodian-sim", status: "ok" });
});

app.post("/attest", (req, res) => {
  const { lifecycleId, type } = req.body ?? {};
  if (!lifecycleId || !type) {
    return res.status(400).json({ error: "lifecycleId and type are required" });
  }

  return res.status(200).json({
    lifecycleId,
    type,
    nonce: "NONCE-0001",
    expiry: "2026-12-31T23:59:59.000Z",
    signature: "0xprototype",
    verified: true
  });
});

app.listen(port, () => {
  console.log(`Custodian simulator listening on ${port}`);
});
