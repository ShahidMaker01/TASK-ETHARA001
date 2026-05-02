const express = require('express');
const router = express.Router();
const { authMiddleware, adminOnly } = require('../middleware/auth');
const {
  createProject, getAllProjects, getProjectById,
  addMember, deleteProject, projectValidation
} = require('../controllers/projectController');

router.use(authMiddleware);

router.get('/', getAllProjects);
router.get('/:id', getProjectById);
router.post('/', adminOnly, projectValidation, createProject);
router.post('/:id/members', adminOnly, addMember);
router.delete('/:id', adminOnly, deleteProject);

module.exports = router;
