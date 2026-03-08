import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("news.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    category TEXT DEFAULT 'General',
    image_url TEXT,
    author TEXT DEFAULT 'Admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed admin and default settings
const seedAdmin = db.prepare("INSERT OR IGNORE INTO admins (username, password) VALUES (?, ?)");
seedAdmin.run("admin", "admin123");

const seedSettings = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
seedSettings.run("site_name", "G-News Portal");
seedSettings.run("site_description", "A modern news platform with a rich-text admin CMS.");
seedSettings.run("about_content", "G-News Portal is a leading source of breaking news and analysis. Our mission is to provide accurate, timely, and unbiased information to our readers worldwide.");
seedSettings.run("privacy_policy", "We value your privacy. This policy explains how we collect, use, and protect your personal information when you use our news portal.");
seedSettings.run("terms_of_service", "By using G-News Portal, you agree to comply with our terms of service. We reserve the right to modify these terms at any time.");
seedSettings.run("help_content", "Need help? Contact our support team at support@gnewsportal.com or check our frequently asked questions.");

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Routes
  app.get("/api/settings", (req, res) => {
    const settings = db.prepare("SELECT * FROM settings").all();
    const settingsObj = settings.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
    res.json(settingsObj);
  });

  app.post("/api/settings", (req, res) => {
    const updates = req.body;
    const stmt = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
    const transaction = db.transaction((data) => {
      for (const [key, value] of Object.entries(data)) {
        stmt.run(key, value);
      }
    });
    transaction(updates);
    res.json({ success: true });
  });

  app.get("/api/articles", (req, res) => {
    const articles = db.prepare("SELECT * FROM articles ORDER BY created_at DESC").all();
    res.json(articles);
  });

  app.get("/api/articles/:id", (req, res) => {
    const article = db.prepare("SELECT * FROM articles WHERE id = ?").get(req.params.id);
    if (article) {
      res.json(article);
    } else {
      res.status(404).json({ error: "Article not found" });
    }
  });

  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const admin = db.prepare("SELECT * FROM admins WHERE username = ? AND password = ?").get(username, password);
    if (admin) {
      res.json({ success: true, token: "fake-jwt-token", username: admin.username });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  app.get("/api/admin/me", (req, res) => {
    // In a real app, we'd verify the token. For now, we'll just return the first admin.
    const admin = db.prepare("SELECT username FROM admins LIMIT 1").get();
    res.json(admin);
  });

  app.post("/api/admin/update", (req, res) => {
    const { username, password, newPassword } = req.body;
    
    // Verify current credentials first
    const admin = db.prepare("SELECT * FROM admins WHERE username = ? AND password = ?").get(username, password);
    
    if (!admin) {
      return res.status(401).json({ success: false, message: "Current password incorrect" });
    }

    // Update username and/or password
    const updatePassword = newPassword || password;
    db.prepare("UPDATE admins SET username = ?, password = ? WHERE id = ?").run(username, updatePassword, admin.id);
    
    res.json({ success: true });
  });

  app.post("/api/articles", (req, res) => {
    const { title, content, summary, category, image_url } = req.body;
    // Simple auth check could be added here
    const stmt = db.prepare("INSERT INTO articles (title, content, summary, category, image_url) VALUES (?, ?, ?, ?, ?)");
    const info = stmt.run(title, content, summary, category, image_url);
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/articles/:id", (req, res) => {
    db.prepare("DELETE FROM articles WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
