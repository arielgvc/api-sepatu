const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const { InvalidInputError, ConflictError, NotFoundError } = require('../errors');

function toSafeUser(user) {
  return { id: user.id, nama: user.nama, email: user.email, phone: user.phone };
}

// Frontend membandingkan email tanpa peduli huruf besar/kecil, jadi email
// disimpan & dicari dalam bentuk lowercase supaya perilakunya sama.
function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function cleanPhone(phone) {
  const p = typeof phone === 'string' ? phone.trim() : '';
  return p === '' ? '-' : p.slice(0, 30);
}

async function register(nama, email, password, phone) {
  email = normalizeEmail(email);
  nama = typeof nama === 'string' ? nama.trim() : '';
  if (!nama || !email || !password || password.length < 6) {
    throw new InvalidInputError('nama, email, dan password (min 6 karakter) wajib diisi');
  }

  const existing = await userRepository.findByEmail(email);
  if (existing) throw new ConflictError('email sudah terdaftar');

  const hashed = await bcrypt.hash(password, 10);
  const user = await userRepository.create({
    nama,
    email,
    password: hashed,
    phone: cleanPhone(phone),
  });
  return toSafeUser(user);
}

async function login(email, password) {
  email = normalizeEmail(email);
  if (!email || typeof password !== 'string') {
    throw new InvalidInputError('email atau password salah');
  }

  const user = await userRepository.findByEmail(email);
  if (!user) throw new NotFoundError('email atau password salah');

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new InvalidInputError('email atau password salah');

  const token = generateToken(user.id);
  return { token, user: toSafeUser(user) };
}

async function profile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError();
  return toSafeUser(user);
}

async function stats(userId) {
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError();
  const { keranjang, favorit } = await userRepository.stats(userId);
  const msPerDay = 24 * 60 * 60 * 1000;
  const hari = Math.max(0, Math.floor((Date.now() - new Date(user.created_at).getTime()) / msPerDay));
  return { keranjang, favorit, hari_bergabung: hari };
}

async function updateProfile(userId, nama, email, phone) {
  email = normalizeEmail(email);
  nama = typeof nama === 'string' ? nama.trim() : '';
  if (!nama || !email) throw new InvalidInputError('gagal memperbarui profil');
  const phoneValue = phone === undefined || phone === null ? null : cleanPhone(phone);
  await userRepository.updateProfile(userId, nama, email, phoneValue);
}

async function updatePassword(userId, passwordLama, passwordBaru) {
  const user = await userRepository.findById(userId);
  if (!user) throw new NotFoundError();

  const match = await bcrypt.compare(passwordLama || '', user.password);
  if (!match) throw new InvalidInputError('password lama salah atau password baru terlalu pendek');

  if (!passwordBaru || passwordBaru.length < 6) {
    throw new InvalidInputError('password lama salah atau password baru terlalu pendek');
  }

  const hashed = await bcrypt.hash(passwordBaru, 10);
  await userRepository.updatePassword(userId, hashed);
}

function generateToken(userId) {
  return jwt.sign({ sub: userId }, config.jwtSecret, { algorithm: 'HS256', expiresIn: '24h' });
}

module.exports = { register, login, profile, stats, updateProfile, updatePassword };
