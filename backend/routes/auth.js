const express = require('express');
const router = express.Router();
const { signup, login, getMe, signupValidation, loginValidation } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');

router.post('/signup', signupValidation, signup);
router.post('/login', loginValidation, login);
router.get('/me', authMiddleware, getMe);

module.exports = router;
