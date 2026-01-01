require('dotenv').config();
const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL missing in .env");
  process.exit(1);
}

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Test connection
pool.on('connect', () => console.log('🔗 Database pool connected'));
pool.on('error', (err) => console.error('❌ Unexpected database error:', err));

const connectDB = async () => {
  try {
    console.log("🔌 Connecting to PostgreSQL...");
    const client = await pool.connect();
    console.log("✅ PostgreSQL connected successfully!");

    await initializeTables(client);
    client.release();
  } catch (err) {
    console.error("❌ PostgreSQL connection error:", err);
    throw err;
  }
};

async function initializeTables(client) {
  try {
    console.log("📋 Initializing database tables...");

    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        uid VARCHAR(255),
        name VARCHAR(255),
        email VARCHAR(255) UNIQUE NOT NULL,
        collection_name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ Users table ready");

    // Emails table
    await client.query(`
      CREATE TABLE IF NOT EXISTS emails (
        id SERIAL PRIMARY KEY,
        user_email VARCHAR(255) NOT NULL,
        subject TEXT,
        body TEXT,
        sender VARCHAR(255),
        urls JSONB DEFAULT '[]',
        prediction INTEGER,
        confidence NUMERIC(5,2),
        date VARCHAR(50),
        time VARCHAR(50),
        day VARCHAR(50),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ Emails table ready");

    // Indexes
    await client.query(`CREATE INDEX IF NOT EXISTS idx_emails_user_email ON emails(user_email)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_emails_timestamp ON emails(timestamp DESC)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);

    console.log("✅ Database indexes created");
    console.log("🎉 Database initialization complete!");
  } catch (err) {
    console.error("❌ Error initializing tables:", err);
    throw err;
  }
}

module.exports = { connectDB, pool };