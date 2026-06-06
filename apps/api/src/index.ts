import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ service: "raxon-api", status: "ok" });
});

app.get("/holdings", (_req, res) => {
  res.status(200).json({
    investorId: "INV-0001",
    assetId: "MMF-USD-A",
    available: "1000000.00",
    encumbered: "0.00",
    releasable: "0.00"
  });
});

app.listen(port, () => {
  console.log(`Raxon API listening on ${port}`);
});
