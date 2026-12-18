const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const BACKEND_URL = process.env.BACKEND_URL || "http://backend:5000";

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get("/", async (req, res) => {
  let submissions = [];
  try {
    const r = await fetch(`${BACKEND_URL}/submissions`);
    if (r.ok) {
      const data = await r.json();
      submissions = data.submissions || [];
    }
  } catch (err) {
    submissions = [];
  }

  const rows = submissions
    .map(
      (s) =>
        `<li><strong>${escapeHtml(s.name)}</strong> (${escapeHtml(s.email)}) - ${escapeHtml(s.note || "No note")}</li>`
    )
    .join("");

  res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Assignment 5 - Docker Form</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px; }
    label { display: block; margin-top: 12px; font-weight: bold; }
    input, textarea { width: 100%; padding: 8px; margin-top: 4px; }
    button { margin-top: 16px; padding: 10px 18px; cursor: pointer; }
    .box { margin-top: 24px; padding: 12px; background: #f4f4f4; border-radius: 6px; }
  </style>
</head>
<body>
  <h2>Submit Form (Express Frontend -> Flask Backend)</h2>
  <form method="POST" action="/submit">
    <label for="name">Name *</label>
    <input id="name" name="name" required />

    <label for="email">Email *</label>
    <input id="email" name="email" type="email" required />

    <label for="note">Note</label>
    <textarea id="note" name="note" rows="3"></textarea>

    <button type="submit">Submit</button>
  </form>

  <div class="box">
    <h3>Processed Submissions</h3>
    <ul>${rows || "<li>No submissions yet.</li>"}</ul>
  </div>
</body>
</html>`);
});

app.post("/submit", async (req, res) => {
  try {
    const r = await fetch(`${BACKEND_URL}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).send(`<p>Error: ${escapeHtml(data.error || "Failed")}</p><a href="/">Back</a>`);
    }
    res.redirect("/");
  } catch (err) {
    res.status(500).send(`<p>Backend unreachable: ${escapeHtml(err.message)}</p><a href="/">Back</a>`);
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Frontend running on http://0.0.0.0:${PORT} -> ${BACKEND_URL}`);
});
