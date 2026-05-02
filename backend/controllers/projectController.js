const db = require('../config/db');
const { body, validationResult } = require('express-validator');

exports.projectValidation = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
];

exports.createProject = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, description, memberIds = [] } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.execute(
      'INSERT INTO projects (name, description, created_by) VALUES (?, ?, ?)',
      [name, description, req.user.id]
    );
    const projectId = result.insertId;

    // Add creator as member
    await conn.execute('INSERT INTO project_members (project_id, user_id) VALUES (?, ?)', [projectId, req.user.id]);

    // Add extra members
    for (const uid of memberIds) {
      await conn.execute(
        'INSERT IGNORE INTO project_members (project_id, user_id) VALUES (?, ?)',
        [projectId, uid]
      );
    }

    await conn.commit();
    res.status(201).json({ message: 'Project created', projectId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: 'Server error', error: err.message });
  } finally {
    conn.release();
  }
};

exports.getAllProjects = async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'admin') {
      [rows] = await db.execute(`
        SELECT p.*, u.name AS creator_name,
          (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count,
          (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') AS done_count
        FROM projects p
        JOIN users u ON p.created_by = u.id
        ORDER BY p.created_at DESC
      `);
    } else {
      [rows] = await db.execute(`
        SELECT p.*, u.name AS creator_name,
          (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count,
          (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') AS done_count
        FROM projects p
        JOIN users u ON p.created_by = u.id
        JOIN project_members pm ON pm.project_id = p.id
        WHERE pm.user_id = ?
        ORDER BY p.created_at DESC
      `, [req.user.id]);
    }
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT p.*, u.name AS creator_name FROM projects p
      JOIN users u ON p.created_by = u.id WHERE p.id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Project not found' });

    const [members] = await db.execute(`
      SELECT u.id, u.name, u.email, u.role FROM users u
      JOIN project_members pm ON pm.user_id = u.id WHERE pm.project_id = ?
    `, [req.params.id]);

    res.json({ ...rows[0], members });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addMember = async (req, res) => {
  const { userId } = req.body;
  try {
    await db.execute(
      'INSERT IGNORE INTO project_members (project_id, user_id) VALUES (?, ?)',
      [req.params.id, userId]
    );
    res.json({ message: 'Member added' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    await db.execute('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
