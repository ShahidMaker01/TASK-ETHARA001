const express = require('express');
const router = express.Router();
const { authMiddleware, adminOnly } = require('../middleware/auth');
const { getAllUsers } = require('../controllers/userController');

router.get('/', authMiddleware, adminOnly, getAllUsers);

module.exports = router;
