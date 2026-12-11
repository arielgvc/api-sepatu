const express = require('express');
const cors = require('cors');
const path = require('path');

const config = require('./config');
const { requireAuth } = require('./middleware/auth');
const { loginLimiter } = require('./middleware/rateLimit');
const { errorHandler } = require('./middleware/errorHandler');
const { uploadSingle } = require('./utils/upload');

const authHandler = require('./handlers/authHandler');
const productHandler = require('./handlers/productHandler');
const favoriteHandler = require('./handlers/favoriteHandler');
const cartHandler = require('./handlers/cartHandler');


const app = express();

app.use(cors());
app.use(express.json());
// Express 5 membiarkan req.body undefined bila request tanpa body JSON.
app.use((req, res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});

// auth
app.post('/api/auth/register', authHandler.register);
app.post('/api/auth/login', loginLimiter, authHandler.login);

// profile (butuh login)
app.get('/api/profile', requireAuth, authHandler.profile);
app.get('/api/profile/stats', requireAuth, authHandler.stats);
app.put('/api/profile', requireAuth, authHandler.updateProfile);
app.put('/api/profile/password', requireAuth, authHandler.updatePassword);

// produk (dibaca dari tabel products di Neon; is_favorite khusus user yang login)
// foto produk dibuka tanpa token supaya bisa dipakai Image.network di Flutter
app.get('/api/products/:id/image', productHandler.image);
app.get('/api/products', requireAuth, productHandler.list);
app.get('/api/products/:id', requireAuth, productHandler.get);

// favorit
app.put('/api/favorites/:productId', requireAuth, favoriteHandler.add);
app.delete('/api/favorites/:productId', requireAuth, favoriteHandler.remove);

// keranjang
app.get('/api/cart', requireAuth, cartHandler.get);
app.post('/api/cart', requireAuth, cartHandler.add);
app.put('/api/cart/:id', requireAuth, cartHandler.updateQty);
app.delete('/api/cart/:id', requireAuth, cartHandler.remove);

// static file untuk foto yang sudah diupload
app.use('/uploads', express.static(path.resolve(config.uploadDir)));
app.get('/healthz', (req, res) => res.sendStatus(200));

app.use(errorHandler);

module.exports = app;