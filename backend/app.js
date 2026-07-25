import express from "express";
import axios from "axios";
import cors from "cors";
import { parseHtml } from "./parser.js";

const app = express();
app.use(express.json());
app.use(cors());

function isValidUrl(string) {
  try {
    const parsed = new URL(string);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (_) {
    return false;
  }
}

app.post("/api/audit", async (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== "string" || !isValidUrl(url)) {
    return res.status(400).json({
      error:
        "Invalid URL. Please provide a full URL starting with http:// or https://",
    });
  }

  const startTime = Date.now();

  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36",
      },
      maxRedirects: 5,
      validateStatus: () => true,
    });

    const responseTime = Date.now() - startTime;
    const contentType = response.headers["content-type"] || "";

    if (!contentType.includes("text/html")) {
      return res.status(400).json({
        error: `URL returned non-HTML content (${contentType || "unknown"}). Only HTML pages can be audited.`,
      });
    }

    const metrics = parseHtml(response.data);

    return res.json({
      url,
      httpStatus: response.status,
      responseTimeMs: responseTime,
      ...metrics,
    });
  } catch (err) {
    if (err.code === "ECONNABORTED") {
      return res.status(504).json({
        error:
          "Request timed out. The target server took longer than 10 seconds to respond.",
      });
    }

    if (err.code === "ENOTFOUND" || err.code === "EAI_AGAIN") {
      return res.status(404).json({
        error:
          "Domain not found or unreachable. Please verify the URL and try again.",
      });
    }

    return res.status(500).json({
      error: `Failed to fetch page: ${err.message || "Unknown network error"}`,
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Audit service active on http://127.0.0.1:${PORT}`),
);
