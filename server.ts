import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import * as cheerio from "cheerio";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Resolve Podbean URL
  app.post("/api/resolve-podbean", async (req, res) => {
    const { url } = req.body;

    if (!url || !url.includes("podbean.com")) {
      return res.status(400).json({ error: "Please provide a valid Podbean URL" });
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch Podbean page");
      }
      const html = await response.text();
      const $ = cheerio.load(html);

      // Try to find RSS link
      let rssUrl = $('link[type="application/rss+xml"]').attr("href");
      
      // Fallback: search for "rss" in text if link tag fails (some Podbean sites are custom)
      if (!rssUrl) {
          $('a').each((_, el) => {
              const href = $(el).attr('href');
              if (href && (href.includes('/feed/') || href.includes('.xml') || $(el).text().toLowerCase().includes('rss'))) {
                  rssUrl = href;
                  return false;
              }
          });
      }

      if (!rssUrl) {
          // One more try: common podbean feed pattern
          // e.g. https://www.podbean.com/podcast-detail/abc-123/Name-Podcast -> https://feed.podbean.com/Name/feed.xml
          // This is harder to guess, so we'll just report error if not found.
          return res.status(404).json({ error: "Could not find RSS feed on this page. Please try the main podcast page URL." });
      }

      // Ensure absolute URL
      if (rssUrl && !rssUrl.startsWith('http')) {
          const base = new URL(url).origin;
          rssUrl = new URL(rssUrl, base).href;
      }

      const title = $('h1').first().text().trim() || $('title').text().trim();
      const image = $('meta[property="og:image"]').attr('content') || $('img.podcast-image').attr('src');

      res.json({
        rssUrl,
        title,
        image,
      });
    } catch (error) {
      console.error("Podbean resolve error:", error);
      res.status(500).json({ error: "An error occurred while processing the Podbean URL." });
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
    const distPath = path.join(__dirname, "dist");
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
