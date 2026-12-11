const pool = require('../db');
const { ConflictError } = require('../errors');

const COLUMNS = 'id, nama, email, password, phone, created_at';

// Kode error Postgres untuk pelanggaran unique constraint (email ganda).
const UNIQUE_VIOLATION = '23505';

async function create(user) {
  try {
    const { rows } = await pool.query(
      `INSERT INTO users (nama, email, password, phone) VALUES ($1, $2, $3, $4)
       RETURNING ${COLUMNS}`,
      [user.nama, user.email, user.password, user.phone]
    );
    return rows[0];
  } catch (err) {
    // Dua request register bersamaan bisa lolos cek findByEmail; constraint
    // UNIQUE di database yang menjadi penjaga terakhir.
    if (err.code === UNIQUE_VIOLATION) throw new ConflictError('email sudah terdaftar');
    throw err;
  }
}

async function findByEmail(email) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM users WHERE email = $1`, [email]);
  return rows[0] || null;
}

async function findById(id) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [id]);
  return rows[0] || null;
}

// phone opsional: kalau null, nilai lama dipertahankan (COALESCE).
async function updateProfile(id, nama, email, phone) {
  try {
    await pool.query(
      'UPDATE users SET nama = $1, email = $2, phone = COALESCE($3, phone) WHERE id = $4',
      [nama, email, phone, id]
    );
  } catch (err) {
    if (err.code === UNIQUE_VIOLATION) throw new ConflictError('email sudah dipakai akun lain');
    throw err;
  }
}

async function updatePassword(id, hashedPassword) {
  await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, id]);
}

// Angka ringkasan untuk halaman Profil, dihitung langsung dari tabel.
async function stats(id) {
  const { rows } = await pool.query(
    `SELECT
       (SELECT COALESCE(SUM(qty), 0)::int FROM cart_items WHERE user_id = $1) AS keranjang,
       (SELECT COUNT(*)::int FROM favorites WHERE user_id = $1)               AS favorit`,
    [id]
  );
  return rows[0];
}

module.exports = { create, findByEmail, findById, updateProfile, updatePassword, stats };
