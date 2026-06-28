module.exports = async () => {
  const { closeTestDb } = require('./helpers/db');
  await closeTestDb();

  const pool = require('../src/db/pool');
  await pool.end();
};
