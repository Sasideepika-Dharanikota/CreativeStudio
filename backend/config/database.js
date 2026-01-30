const sqlite3 = require('sqlite3').verbose();

// Initialize SQLite database
let db = null;

const connectDB = async () => {
  try {
    db = new sqlite3.Database(process.cwd() + '/database.sqlite');
    console.log('✅ SQLite Database Connected');

    // Create tables
    const createTables = () => {
      return new Promise((resolve, reject) => {
        db.serialize(() => {
          db.run(`
            CREATE TABLE IF NOT EXISTS projects (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL,
              description TEXT NOT NULL,
              imageUrl TEXT NOT NULL,
              category TEXT DEFAULT 'web',
              tags TEXT DEFAULT '[]',
              featured BOOLEAN DEFAULT 0,
              createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
              updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `);

          db.run(`
            CREATE TABLE IF NOT EXISTS clients (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL,
              designation TEXT NOT NULL,
              company TEXT,
              description TEXT NOT NULL,
              rating REAL DEFAULT 5.0,
              imageUrl TEXT,
              createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
              updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `);

          db.run(`
            CREATE TABLE IF NOT EXISTS contacts (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              fullName TEXT NOT NULL,
              email TEXT NOT NULL,
              mobile TEXT NOT NULL,
              city TEXT NOT NULL,
              message TEXT,
              read BOOLEAN DEFAULT 0,
              submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `);

          db.run(`
            CREATE TABLE IF NOT EXISTS subscribers (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              email TEXT NOT NULL UNIQUE,
              verified BOOLEAN DEFAULT 0,
              newsletters BOOLEAN DEFAULT 1,
              updates BOOLEAN DEFAULT 1,
              subscribedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
              updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `, (err) => {
            if (err) {
              reject(err);
            } else {
              console.log('✅ Database tables created');
              resolve();
            }
          });
        });
      });
    };

    await createTables();
  } catch (error) {
    console.error('❌ Database Connection Error:', error);
    process.exit(1);
  }
};

const getDB = () => db;

module.exports = { connectDB, getDB };
