const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const SCHEMA_PATH = path.join(__dirname, '../../src/db/schema.sql');

let pool;
let dbAvailable = false;

async function canConnect() {
  if (!process.env.DATABASE_URL) {
    return false;
  }

  const testPool = new Pool({ connectionString: process.env.DATABASE_URL });

  try {
    await testPool.query('SELECT 1');
    return true;
  } catch {
    return false;
  } finally {
    await testPool.end();
  }
}

async function initTestDb() {
  dbAvailable = await canConnect();

  if (!dbAvailable) {
    return false;
  }

  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  await pool.query(schema);
  return true;
}

async function resetTestDb() {
  if (!pool) {
    return;
  }

  await pool.query('TRUNCATE tickets, events, users RESTART IDENTITY CASCADE');
}

async function closeTestDb() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

function describeIfDb(name, fn) {
  describe(name, () => {
    beforeAll(async () => {
      const ready = await initTestDb();
      if (!ready) {
        console.warn('Skipping DB tests: DATABASE_URL is unavailable');
      }
    });

    beforeEach(async () => {
      if (dbAvailable) {
        await resetTestDb();
      }
    });

    afterAll(async () => {
      await closeTestDb();
    });

    fn(() => dbAvailable);
  });
}

module.exports = {
  describeIfDb,
  resetTestDb,
  closeTestDb,
};
