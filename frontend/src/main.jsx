import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import api from './api/client';
import './styles/app.css';

function useAuth() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const login = (data) => {
    localStorage.setItem('access', data.access);
    localStorage.setItem('refresh', data.refresh);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.clear();
    setUser(null);
  };
  return { user, login, logout };
}

function Protected({ user, children }) {
  return user ? children : <Navigate to="/login" />;
}

function Layout({ user, logout, children }) {
  return (
    <div>
      <nav className="nav">
        <Link to="/" className="brand">Team Task Manager</Link>
        {user && <>
          <Link to="/projects">Projects</Link>
          <Link to="/tasks">Tasks</Link>
          <span className="role">{user.email} • {user.role}</span>
          <button onClick={logout}>Logout</button>
        </>}
      </nav>
      <main className="container">{children}</main>
    </div>
  );
}

function Login({ onLogin }) {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: 'admin@example.com', password: 'admin123' });
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login/', form);
      onLogin(data);
      nav('/');
    } catch (err) {
      setError(err.response?.data?.non_field_errors?.[0] || 'Login failed');
    }
  };
  return <AuthCard title="Login" form={form} setForm={setForm} submit={submit} error={error} showRole={false} />;
}

function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'member' });
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/signup/', form);
      nav('/login');
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Signup failed'));
    }
  };
  return <AuthCard title="Signup" form={form} setForm={setForm} submit={submit} error={error} showRole />;
}

function AuthCard({ title, form, setForm, submit, error, showRole }) {
  return (
    <div className="auth-card">
      <h1>{title}</h1>
      <form onSubmit={submit}>
        {showRole && <input placeholder="Username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />}
        <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        {showRole && <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>}
        {error && <p className="error">{error}</p>}
        <button type="submit">{title}</button>
      </form>
      <p>{title === 'Login' ? <Link to="/signup">Create account</Link> : <Link to="/login">Already have account?</Link>}</p>
    </div>
  );
}

function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/dashboard/').then(res => setData(res.data)); }, []);
  if (!data) return <p>Loading...</p>;
  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid">
        {Object.entries(data).map(([key, value]) => <div className="card" key={key}><h3>{key.replaceAll('_', ' ')}</h3><p>{value}</p></div>)}
      </div>
    </>
  );
}

function Projects({ user }) {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', member_ids: [] });
  const load = () => api.get('/projects/').then(res => setProjects(res.data));
  useEffect(() => { load(); api.get('/auth/users/').then(res => setUsers(res.data)); }, []);
  const create = async (e) => {
    e.preventDefault();
    await api.post('/projects/', form);
    setForm({ name: '', description: '', member_ids: [] });
    load();
  };
  return (
    <>
      <h1>Projects</h1>
      {user.role === 'admin' && <form className="form" onSubmit={create}>
        <input placeholder="Project name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <select multiple value={form.member_ids} onChange={e => setForm({ ...form, member_ids: Array.from(e.target.selectedOptions, o => Number(o.value)) })}>
          {users.map(u => <option key={u.id} value={u.id}>{u.email} ({u.role})</option>)}
        </select>
        <button>Create Project</button>
      </form>}
      <div className="list">
        {projects.map(p => <div className="card" key={p.id}>
          <h3>{p.name}</h3>
          <p>{p.description}</p>
          <small>Members: {p.members.map(m => m.email).join(', ') || 'No members'}</small>
        </div>)}
      </div>
    </>
  );
}

function Tasks({ user }) {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ project: '', title: '', description: '', assigned_to: '', status: 'todo', priority: 'medium', due_date: '' });
  const load = () => api.get('/tasks/').then(res => setTasks(res.data));
  useEffect(() => { load(); api.get('/projects/').then(res => setProjects(res.data)); api.get('/auth/users/').then(res => setUsers(res.data)); }, []);
  const create = async (e) => {
    e.preventDefault();
    await api.post('/tasks/', { ...form, assigned_to: form.assigned_to || null });
    setForm({ project: '', title: '', description: '', assigned_to: '', status: 'todo', priority: 'medium', due_date: '' });
    load();
  };
  const updateStatus = async (id, status) => {
    await api.patch(`/tasks/${id}/status/`, { status });
    load();
  };
  return (
    <>
      <h1>Tasks</h1>
      {user.role === 'admin' && <form className="form" onSubmit={create}>
        <select value={form.project} onChange={e => setForm({ ...form, project: e.target.value })} required><option value="">Select project</option>{projects.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select>
        <input placeholder="Task title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <select value={form.assigned_to} onChange={e => setForm({ ...form, assigned_to: e.target.value })}><option value="">Assign to</option>{users.map(u => <option value={u.id} key={u.id}>{u.email}</option>)}</select>
        <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
        <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} required />
        <button>Create Task</button>
      </form>}
      <div className="table-wrap"><table><thead><tr><th>Title</th><th>Project</th><th>Assigned</th><th>Status</th><th>Priority</th><th>Due</th></tr></thead><tbody>
        {tasks.map(t => <tr key={t.id}>
          <td>{t.title}</td><td>{t.project_detail?.name}</td><td>{t.assigned_to_detail?.email || '-'}</td>
          <td><select value={t.status} onChange={e => updateStatus(t.id, e.target.value)}><option value="todo">Todo</option><option value="in_progress">In Progress</option><option value="done">Done</option></select></td>
          <td>{t.priority}</td><td>{t.due_date}</td>
        </tr>)}
      </tbody></table></div>
    </>
  );
}

function App() {
  const auth = useAuth();
  return <BrowserRouter><Layout user={auth.user} logout={auth.logout}><Routes>
    <Route path="/login" element={<Login onLogin={auth.login} />} />
    <Route path="/signup" element={<Signup />} />
    <Route path="/" element={<Protected user={auth.user}><Dashboard /></Protected>} />
    <Route path="/projects" element={<Protected user={auth.user}><Projects user={auth.user} /></Protected>} />
    <Route path="/tasks" element={<Protected user={auth.user}><Tasks user={auth.user} /></Protected>} />
  </Routes></Layout></BrowserRouter>;
}

createRoot(document.getElementById('root')).render(<App />);
