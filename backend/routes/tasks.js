const express = require('express');
const router = express.Router();
const { authMiddleware, adminOnly } = require('../middleware/auth');
const { createTask, getTasks, updateTask, deleteTask, getDashboard, taskValidation } = require('../controllers/taskController');

router.use(authMiddleware);

router.get('/dashboard', getDashboard);
router.get('/', getTasks);
router.post('/', adminOnly, taskValidation, createTask);
router.put('/:id', updateTask);
router.delete('/:id', adminOnly, deleteTask);

module.exports = router;
