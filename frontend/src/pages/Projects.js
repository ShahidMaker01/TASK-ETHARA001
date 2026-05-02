import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', memberIds: [] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isAdmin = user?.role === 'admin';

  const fetchProjects = () => API.get('/projects').then(r => setProjects(r.data));

  useEffect(() => {
    fetchProjects();
    if (isAdmin) API.get('/users').then(r => setUsers(r.data));
  }, [isAdmin]);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const toggleMember = id => {
    setForm(f => ({
      ...f,
      memberIds: f.memberIds.includes(id)
        ? f.memberIds.filter(m => m !== id)
        : [...f.memberIds, id]
    }));
  };

  const submit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await API.post('/projects', form);
      setShowModal(false);
      setForm({ name: '', description: '', memberIds: [] });
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async id => {
    if (!window.confirm('Delete this project?')) return;
    await API.delete(`/projects/${id}`);
    fetchProjects();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Projects</h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + New Project
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <h3>No projects yet</h3>
          <p>{isAdmin ? 'Create your first project to get started' : 'You have not been added to any projects yet'}</p>
        </div>
      ) : (
        <div className="card-grid">
          {projects.map(p => {
            const pct = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0;
            return (
              <div key={p.id} className="project-card">
                <h3>{p.name}</h3>
                <p>{p.description || 'No description'}</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="project-meta">
                  <span>{pct}% complete ({p.done_count}/{p.task_count} tasks)</span>
                  {isAdmin && (
                    <button
                      onClick={() => deleteProject(p.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.75rem' }}
                    >Delete</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>New Project</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Project Name</label>
                <input name="name" value={form.name} onChange={handle} placeholder="e.g. Website Redesign" required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={form.description} onChange={handle} placeholder="What is this project about?" />
              </div>
              {users.length > 0 && (
                <div className="form-group">
                  <label>Add Members</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 160, overflowY: 'auto', padding: '4px 0' }}>
                    {users.filter(u => u.id !== user.id).map(u => (
                      <label key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.875rem' }}>
                        <input
                          type="checkbox"
                          checked={form.memberIds.includes(u.id)}
                          onChange={() => toggleMember(u.id)}
                        />
                        {u.name} <span style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>({u.email})</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
