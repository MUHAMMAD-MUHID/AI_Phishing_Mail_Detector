const express = require("express");
const router = express.Router();
const { pool } = require("../db");

// Create or update user
router.post("/", async (req, res) => {
  try {
    const { email, name, uid } = req.body;
    if (!email) return res.status(400).json({ error: "email required" });

    const safe = email.replace(/[@.]/g, "_");
    const collectionName = `emails_${safe}`;

    const query = `
      INSERT INTO users (email, name, uid, collection_name)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        uid = EXCLUDED.uid,
        collection_name = EXCLUDED.collection_name
      RETURNING *
    `;
    const result = await pool.query(query, [email, name, uid, collectionName]);
    const user = result.rows[0];

    console.log(`🧾 User upserted: ${email} -> ${collectionName}`);
    res.json({ ok: true, user });
  } catch (err) {
    console.error("users route error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get user by email
router.get("/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
    res.json({ ok: true, user: result.rows[0] });
  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
