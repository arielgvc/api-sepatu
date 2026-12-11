const favoriteRepository = require('../repositories/favoriteRepository');
const productRepository = require('../repositories/productRepository');
const { NotFoundError, InvalidInputError } = require('../errors');

async function ensureProduct(productId) {
  if (!Number.isInteger(productId) || productId <= 0) {
    throw new InvalidInputError('id produk tidak valid');
  }
  const product = await productRepository.findById(null, productId);
  if (!product) throw new NotFoundError('produk tidak ditemukan');
}

async function add(userId, productId) {
  await ensureProduct(productId);
  await favoriteRepository.add(userId, productId);
}

async function remove(userId, productId) {
  await ensureProduct(productId);
  await favoriteRepository.remove(userId, productId);
}

module.exports = { add, remove };
