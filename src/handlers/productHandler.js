const productService = require('../services/productService');
const { ok } = require('../utils/response');

async function list(req, res, next) {
  try {
    ok(res, 200, await productService.list(req.userId, req.query));
  } catch (err) {
    next(err);
  }
}

async function get(req, res, next) {
  try {
    ok(res, 200, await productService.get(req.userId, Number(req.params.id)));
  } catch (err) {
    next(err);
  }
}

async function image(req, res, next) {
  try {
    const img = await productService.getImage(Number(req.params.id));
    res.set('Content-Type', img.mime);
    // URL membawa ?v=<waktu update>, jadi aman di-cache lama oleh aplikasi.
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(img.data);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, get, image };
