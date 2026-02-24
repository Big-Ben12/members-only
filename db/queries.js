const pool = require('./pool');

async function getUserByEmail(email) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0];
}

async function getUserById(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0];
}

async function createUser({ first_name, last_name, email, password }) {
  const { rows } = await pool.query(
    `INSERT INTO users (first_name, last_name, email, password)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [first_name, last_name, email, password]
  );
  return rows[0];
}

async function getAllMessages() {
  const { rows } = await pool.query(
    `SELECT messages.*, users.first_name, users.last_name
     FROM messages
     JOIN users ON messages.author_id = users.id
     ORDER BY messages.created_at DESC`
  );
  return rows;
}

async function createMessage({ title, text, author_id }) {
  await pool.query(
    `INSERT INTO messages (title, text, author_id) VALUES ($1, $2, $3)`,
    [title, text, author_id]
  );
}

async function deleteMessage(id) {
  await pool.query('DELETE FROM messages WHERE id = $1', [id]);
}

async function setMembership(id) {
  await pool.query('UPDATE users SET is_member = TRUE WHERE id = $1', [id]);
}

async function setAdmin(id) {
  await pool.query('UPDATE users SET is_admin = TRUE WHERE id = $1', [id]);
}

module.exports = {
  getUserByEmail,
  getUserById,
  createUser,
  getAllMessages,
  createMessage,
  deleteMessage,
  setMembership,
  setAdmin,
};
