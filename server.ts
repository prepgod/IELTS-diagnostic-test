import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to save reports
  app.post("/api/report", (req, res) => {
    const { name, email, listening, reading, writing, overall } = req.body;
    const reportPath = path.join(process.cwd(), "reports.csv");
    
    const timestamp = new Date().toISOString();
    const row = `${timestamp},${name || 'Anonymous'},${email || 'N/A'},${listening},${reading},${writing},${overall}\n`;
    
    // Create file with header if it doesn't exist
    if (!fs.existsSync(reportPath)) {
      const header = "Timestamp,Name,Email,Listening,Reading,Writing,Overall\n";
      fs.writeFileSync(reportPath, header);
    }
    
    fs.appendFileSync(reportPath, row);
    res.json({ success: true });
  });

  // API Route to download reports
  app.get("/api/reports", (req, res) => {
    const reportPath = path.join(process.cwd(), "reports.csv");
    if (fs.existsSync(reportPath)) {
      res.download(reportPath);
    } else {
      res.status(404).send("No reports found");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
