const cartService = require('../services/cartService');
const { ok } = require('../utils/response');

async function get(req, res, next) {
  try {
    ok(res, 200, await cartService.get(req.userId));
  } catch (err) {
    next(err);
  }
}

async function add(req, res, next) {
  try {
    const { product_id, size, qty } = req.body;
    ok(res, 201, await cartService.add(req.userId, product_id, size, qty));
  } catch (err) {
    next(err);
  }
}

async function updateQty(req, res, next) {
  try {
    ok(res, 200, await cartService.updateQty(req.userId, Number(req.params.id), req.body.qty));
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    ok(res, 200, await cartService.remove(req.userId, Number(req.params.id)));
  } catch (err) {
    next(err);
  }
}

module.exports = { get, add, updateQty, remove };
