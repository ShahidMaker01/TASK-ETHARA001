import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);

  useEffect(() => {
    API.get('/tasks/dashboard').then(r => setStats(r.data));
    API.get('/tasks').then(r => setRecentTasks(r.data.slice(0, 5)));
  }, []);

  const statusBadge = s => <span className={`badge badge-${s}`}>{s}</span>;
  const priorityBadge = p => <span className={`badge badge-${p}`}>{p}</span>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginTop: 4 }}>
            Welcome back, {user?.name} 👋
          </p>
        </div>
        <span className={`badge badge-${user?.role}`}>{user?.role}</span>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="label">Total Tasks</div>
            <div className="value">{stats.total}</div>
          </div>
          <div className="stat-card done">
            <div className="label">Completed</div>
            <div className="value">{stats.done}</div>
          </div>
          <div className="stat-card progress">
            <div className="label">In Progress</div>
            <div className="value">{stats.in_progress}</div>
          </div>
          <div className="stat-card overdue">
            <div className="label">Overdue</div>
            <div className="value">{stats.overdue}</div>
          </div>
          <div className="stat-card projects">
            <div className="label">Projects</div>
            <div className="value">{stats.projects}</div>
          </div>
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Recent Tasks</h2>
        {recentTasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks yet</h3>
            <p>Tasks assigned to you will appear here</p>
          </div>
        ) : (
          <div className="tasks-list">
            {recentTasks.map(t => (
              <div key={t.id} className="task-item">
                <div className="task-info">
                  <div className="task-title">{t.title}</div>
                  <div className="task-meta">
                    <span>{t.project_name}</span>
                    {t.due_date && <span>Due: {new Date(t.due_date).toLocaleDateString()}</span>}
                    {t.assigned_name && <span>→ {t.assigned_name}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {priorityBadge(t.priority)}
                  {statusBadge(t.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
