const express = require("express");
const router = express.Router();
const { pool } = require("../db");

// POST: save email
router.post("/", async (req, res) => {
  try {
    console.log("📥 POST /api/emails - Received request");
    const payload = req.body || {};
    console.log("📦 Payload:", JSON.stringify(payload, null, 2));
    
    const userEmail = payload.userEmail || payload.email;
    if (!userEmail) {
      console.log("❌ Missing userEmail in payload");
      return res.status(400).json({ error: "userEmail is required" });
    }
    console.log(`👤 User Email: ${userEmail}`);

    // Ensure user exists
    const safe = userEmail.replace(/[@.]/g, "_");
    const collectionName = `emails_${safe}`;
    console.log(`🔧 Creating/checking user in database...`);
    await pool.query(`
      INSERT INTO users (email, collection_name)
      VALUES ($1, $2)
      ON CONFLICT (email) DO NOTHING
    `, [userEmail, collectionName]);
    console.log(`✅ User ensured in database`);

    const query = `
      INSERT INTO emails (
        user_email, subject, body, sender, urls, 
        prediction, confidence, date, time, day, timestamp
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING *
    `;
    const values = [
      userEmail,
      payload.subject || "",
      payload.body || "",
      payload.sender || "",
      JSON.stringify(payload.urls || payload.url_results || []),
      payload.prediction ?? payload.label ?? payload.email_prediction ?? 0,
      payload.confidence ?? payload.email_confidence ?? 0,
      payload.date || null,
      payload.time || null,
      payload.day || null,
      new Date()
    ];

    console.log(`💾 Inserting email into database...`);
    console.log(`📊 Prediction: ${values[5]}, Confidence: ${values[6]}`);
    const result = await pool.query(query, values);
    const saved = result.rows[0];
    console.log(`✅ Email saved successfully!`);
    console.log(`🆔 Email ID: ${saved.id}`);
    console.log(`📧 Subject: ${saved.subject}`);
    console.log(`📨 Sender: ${saved.sender}`);
    console.log(`⚠️ Prediction: ${saved.prediction} (${saved.prediction === 1 ? 'PHISHING' : 'CLEAN'})`);

    res.status(201).json({ ok: true, id: saved.id, data: saved });
    console.log(`📤 Response sent to client\n`);
  } catch (err) {
    console.error("POST /api/emails error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET: fetch emails
router.get("/:email", async (req, res) => {
  try {
    const userEmail = req.params.email;
    console.log(`📬 GET /api/emails/${userEmail} - Fetching emails...`);
    
    const query = `
      SELECT * FROM emails WHERE user_email=$1
      ORDER BY timestamp DESC
      LIMIT 1000
    `;
    console.log(`🔍 Executing query for user: ${userEmail}`);
    const result = await pool.query(query, [userEmail]);
    console.log(`📊 Found ${result.rows.length} emails in database`);
    
    console.log(`🔄 Normalizing email data...`);
    const normalized = result.rows.map(r => ({
      _id: r.id,
      id: r.id,
      userEmail: r.user_email,
      subject: r.subject,
      body: r.body,
      sender: r.sender,
      urls: typeof r.urls === "string" ? JSON.parse(r.urls) : r.urls,
      prediction: parseInt(r.prediction) || 0,
      confidence: parseFloat(r.confidence) || 0,
      date: r.date,
      time: r.time,
      day: r.day,
      timestamp: r.timestamp
    }));

    const phishingCount = normalized.filter(e => e.prediction === 1).length;
    const cleanCount = normalized.length - phishingCount;
    console.log(`✅ Normalized ${normalized.length} emails`);
    console.log(`⚠️ Phishing: ${phishingCount} | ✔️ Clean: ${cleanCount}`);
    console.log(`📤 Sending response to client\n`);
    res.json(normalized);
  } catch (err) {
    console.error("GET /api/emails/:email error:", err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE email
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🗑️ DELETE /api/emails/${id} - Deleting email...`);
    const result = await pool.query("DELETE FROM emails WHERE id=$1 RETURNING *", [id]);
    if (result.rows.length === 0) {
      console.log(`❌ Email not found with id: ${id}`);
      return res.status(404).json({ error: "Email not found" });
    }
    console.log(`✅ Email deleted successfully (id: ${id})`);
    console.log(`📤 Response sent\n`);
    res.json({ ok: true, deleted: result.rows[0] });
  } catch (err) {
    console.error("DELETE email error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/emails (test)
router.get("/", async (req, res) => {
  res.json({ ok: true, message: "Use /api/emails/:email to fetch and POST /api/emails to save." });
});

module.exports = router;
