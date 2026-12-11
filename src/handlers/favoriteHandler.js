const favoriteService = require('../services/favoriteService');
const { ok } = require('../utils/response');

async function add(req, res, next) {
  try {
    await favoriteService.add(req.userId, Number(req.params.productId));
    ok(res, 200, { message: 'ditambahkan ke favorit' });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await favoriteService.remove(req.userId, Number(req.params.productId));
    ok(res, 200, { message: 'dihapus dari favorit' });
  } catch (err) {
    next(err);
  }
}

module.exports = { add, remove };
