import 'dotenv/config';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbFilename = process.env.DATABASE_URL || 'database.sqlite';
const dbPath = path.isAbsolute(dbFilename) ? dbFilename : path.join(__dirname, dbFilename);
const db = new sqlite3.Database(dbPath);

// Helper function to execute queries wrapped in Promises
export const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

export const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
};

export const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

// Initialize database tables
export const initDb = async () => {
  console.log('Initializing SQLite Database...');
  
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT,
      google_id TEXT,
      avatar_url TEXT,
      theme_preference TEXT DEFAULT 'dark',
      last_login TEXT,
      updated_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Automated migration: Check and add missing columns in users
  try {
    const columns = await dbAll('PRAGMA table_info(users)');
    const colNames = columns.map(col => col.name);
    
    if (!colNames.includes('avatar_url')) {
      console.log('Migrating: Adding avatar_url...');
      await dbRun('ALTER TABLE users ADD COLUMN avatar_url TEXT');
    }
    if (!colNames.includes('theme_preference')) {
      console.log('Migrating: Adding theme_preference...');
      await dbRun("ALTER TABLE users ADD COLUMN theme_preference TEXT DEFAULT 'dark'");
    }
    if (!colNames.includes('last_login')) {
      console.log('Migrating: Adding last_login...');
      await dbRun('ALTER TABLE users ADD COLUMN last_login TEXT');
    }
    if (!colNames.includes('updated_at')) {
      console.log('Migrating: Adding updated_at...');
      await dbRun('ALTER TABLE users ADD COLUMN updated_at TEXT');
    }
    console.log('Migration status checked successfully.');
  } catch (err) {
    console.error('Migration failed:', err);
  }

  await dbRun(`
    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      system_prompt TEXT,
      tools TEXT, -- JSON string
      permissions TEXT, -- JSON string
      reliability_score TEXT DEFAULT '85/100',
      raw_reliability INTEGER DEFAULT 85,
      total_evaluations INTEGER DEFAULT 0,
      total_tests INTEGER DEFAULT 0,
      critical_issues INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      agent_id TEXT NOT NULL,
      title TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (agent_id) REFERENCES agents (id) ON DELETE CASCADE
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT NOT NULL,
      role TEXT NOT NULL, -- user, assistant, system
      content TEXT NOT NULL,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (chat_id) REFERENCES chats (id) ON DELETE CASCADE
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      type TEXT DEFAULT 'info', -- info, warning, error, success
      is_read INTEGER DEFAULT 0, -- 0 = false, 1 = true
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  console.log('Database tables successfully initialized.');
};

export { db };
