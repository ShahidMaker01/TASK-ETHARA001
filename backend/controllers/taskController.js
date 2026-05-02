const db = require('../config/db');
const { body, validationResult } = require('express-validator');

exports.taskValidation = [
  body('title').trim().notEmpty().withMessage('Task title is required'),
  body('project_id').notEmpty().withMessage('Project ID is required'),
];

exports.createTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, description, status, priority, assigned_to, project_id, due_date } = req.body;
  try {
    const [result] = await db.execute(
      `INSERT INTO tasks (title, description, status, priority, assigned_to, project_id, due_date, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, status || 'todo', priority || 'medium', assigned_to || null, project_id, due_date || null, req.user.id]
    );
    res.status(201).json({ message: 'Task created', taskId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getTasks = async (req, res) => {
  const { project_id, status, priority } = req.query;
  try {
    let query = `
      SELECT t.*, 
        u1.name AS assigned_name, 
        u2.name AS created_by_name,
        p.name AS project_name
      FROM tasks t
      LEFT JOIN users u1 ON t.assigned_to = u1.id
      LEFT JOIN users u2 ON t.created_by = u2.id
      LEFT JOIN projects p ON t.project_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role !== 'admin') {
      query += ' AND (t.assigned_to = ? OR t.created_by = ?)';
      params.push(req.user.id, req.user.id);
    }
    if (project_id) { query += ' AND t.project_id = ?'; params.push(project_id); }
    if (status) { query += ' AND t.status = ?'; params.push(status); }
    if (priority) { query += ' AND t.priority = ?'; params.push(priority); }

    query += ' ORDER BY t.created_at DESC';
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, status, priority, assigned_to, due_date } = req.body;
  try {
    const [tasks] = await db.execute('SELECT * FROM tasks WHERE id = ?', [id]);
    if (tasks.length === 0) return res.status(404).json({ message: 'Task not found' });

    const task = tasks[0];

    // Members can only update status of their assigned tasks
    if (req.user.role === 'member') {
      if (task.assigned_to !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      await db.execute('UPDATE tasks SET status = ?, updated_at = NOW() WHERE id = ?', [status, id]);
      return res.json({ message: 'Task status updated' });
    }

    // Admin can update all fields
    await db.execute(
      `UPDATE tasks SET title=?, description=?, status=?, priority=?, assigned_to=?, due_date=?, updated_at=NOW() WHERE id=?`,
      [
        title ?? task.title,
        description ?? task.description,
        status ?? task.status,
        priority ?? task.priority,
        assigned_to ?? task.assigned_to,
        due_date ?? task.due_date,
        id
      ]
    );
    res.json({ message: 'Task updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    await db.execute('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    const baseFilter = isAdmin ? '' : 'WHERE t.assigned_to = ?';
    const params = isAdmin ? [] : [userId];

    const [[{ total }]] = await db.execute(`SELECT COUNT(*) AS total FROM tasks t ${baseFilter}`, params);
    const [[{ done }]] = await db.execute(`SELECT COUNT(*) AS done FROM tasks t ${baseFilter ? baseFilter + ' AND' : 'WHERE'} t.status = 'done'`, [...params]);
    const [[{ in_progress }]] = await db.execute(`SELECT COUNT(*) AS in_progress FROM tasks t ${baseFilter ? baseFilter + ' AND' : 'WHERE'} t.status = 'in-progress'`, [...params]);
    const [[{ overdue }]] = await db.execute(
      `SELECT COUNT(*) AS overdue FROM tasks t ${baseFilter ? baseFilter + ' AND' : 'WHERE'} t.due_date < CURDATE() AND t.status != 'done'`,
      [...params]
    );

    const [[{ projects }]] = await db.execute(
      isAdmin
        ? 'SELECT COUNT(*) AS projects FROM projects'
        : 'SELECT COUNT(*) AS projects FROM project_members WHERE user_id = ?',
      isAdmin ? [] : [userId]
    );

    res.json({ total, done, in_progress, overdue, projects, todo: total - done - in_progress });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
