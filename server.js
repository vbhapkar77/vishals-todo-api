import express from "express";
import cors from "cors";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("✗ DATABASE_URL is not set");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const app = express();

// ---- middleware ----
app.use(cors()); // allow all origins (we're public-read demo)
app.use(express.json());
app.use((req, _res, next) => {
  console.log(
    `${new Date().toISOString()} ${req.method.padEnd(6)} ${req.path}`,
  );
  next();
});

// ---- meta ----
app.get("/", (_req, res) => {
  res.type("text/plain").send(
    `Vishal's Todo API\n\n` +
      `GET    /api/todos\n` +
      `POST   /api/todos        { text }\n` +
      `PATCH  /api/todos/:id    { done }\n` +
      `DELETE /api/todos/:id\n\n` +
      `Live and serving from Render.`,
  );
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// ---- routes ----
app.get("/api/todos", async (_req, res) => {
  try {
    const rows = await sql`
      SELECT id, text, done, created_at
      FROM todos
      ORDER BY done ASC, created_at DESC
    `;
    res.json(rows);
  } catch (e) {
    console.error("GET /api/todos failed:", e);
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/todos", async (req, res) => {
  try {
    const text = (req.body?.text ?? "").toString().trim();
    if (!text) return res.status(400).json({ error: "text is required" });
    if (text.length > 200)
      return res.status(400).json({ error: "text too long (max 200 chars)" });

    const [row] = await sql`
      INSERT INTO todos (text)
      VALUES (${text})
      RETURNING id, text, done, created_at
    `;
    res.status(201).json(row);
  } catch (e) {
    console.error("POST /api/todos failed:", e);
    res.status(500).json({ error: e.message });
  }
});

app.patch("/api/todos/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0)
      return res.status(400).json({ error: "Invalid id" });
    if (typeof req.body?.done !== "boolean")
      return res.status(400).json({ error: "done (boolean) is required" });

    const [row] = await sql`
      UPDATE todos
      SET done = ${req.body.done}
      WHERE id = ${id}
      RETURNING id, text, done, created_at
    `;
    if (!row) return res.status(404).json({ error: "Todo not found" });
    res.json(row);
  } catch (e) {
    console.error("PATCH /api/todos failed:", e);
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/todos/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0)
      return res.status(400).json({ error: "Invalid id" });

    const rows = await sql`DELETE FROM todos WHERE id = ${id} RETURNING id`;
    if (rows.length === 0) return res.status(404).json({ error: "Todo not found" });
    res.status(204).end();
  } catch (e) {
    console.error("DELETE /api/todos failed:", e);
    res.status(500).json({ error: e.message });
  }
});

// ---- boot ----
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`▲ Vishal's Todo API listening on port ${port}`);
});
