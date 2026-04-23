import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Proxy for Binance API to avoid CORS
  app.get("/api/binance/klines", async (req, res) => {
    try {
      const { symbol, interval, limit } = req.query;
      const response = await axios.get("https://api.binance.com/api/v3/klines", {
        params: { symbol, interval, limit: limit || 100 },
      });
      res.json(response.data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Proxy for BingX API to avoid CORS
  app.get("/api/bingx/klines", async (req, res) => {
    try {
      const { symbol, interval, limit } = req.query;
      const response = await axios.get("https://open-api.bingx.com/openApi/spot/v2/market/kline", {
        params: { symbol, interval, limit: limit || 100 },
      });
      // BingX returns { code: 0, data: [...] }
      res.json(response.data.data || []);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/bingx/price", async (req, res) => {
    try {
      const { symbol } = req.query;
      const response = await axios.get("https://open-api.bingx.com/openApi/spot/v1/market/ticker", {
        params: { symbol },
      });
      // BingX returns last price in ticker
      res.json({ price: response.data.data?.[0]?.lastPrice || 0 });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/binance/price", async (req, res) => {
    try {
      const { symbol } = req.query;
      const response = await axios.get("https://api.binance.com/api/v3/ticker/price", {
        params: { symbol },
      });
      res.json(response.data);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
