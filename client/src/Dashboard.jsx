import { useState, useEffect } from 'react';
import { request } from './api';
import { io } from 'socket.io-client';

const empty = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' };

export default function Dashboard({ onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');

  const handleError = (err) => {
    if (err.message === 'Please login') onLogout();
    else setMessage(err.message);
  };

  const load = () => request('/tasks').then(setTasks).catch(handleError);

  useEffect(() => { load(); }, []);
  useEffect(() => {
  const socket = io('http://localhost:5000', {
    auth: {
      token: localStorage.getItem('token'),
    },
  });

  socket.on('task-added', (task) => {
    setTasks((prev) => [task, ...prev]);
  });

  socket.on('task-updated', (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) =>
        task._id === updatedTask._id ? updatedTask : task
      )
    );
  });

  socket.on('task-deleted', ({ id }) => {
    setTasks((prev) => prev.filter((task) => task._id !== id));
  });

  return () => socket.disconnect();
}, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const reset = () => { setForm(empty); setEditId(null); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await request(`/tasks/${editId}`, 'PUT', form);
      else await request('/tasks', 'POST', form);
      reset();
      setMessage('');
      load();
    } catch (err) {
      handleError(err);
    }
  };

  const edit = (t) => {
    setEditId(t._id);
    setForm({
      title: t.title,
      description: t.description || '',
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '',
    });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await request(`/tasks/${id}`, 'DELETE');
      if (id === editId) reset();
      load();
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <div className="dashboard">
      <header>
        <h2>My Tasks</h2>
        <button onClick={onLogout}>Logout</button>
      </header>

      <form onSubmit={submit}>
        <input name="title" placeholder="Title" value={form.title} onChange={change} required />
        <textarea name="description" placeholder="Description" value={form.description} onChange={change} />
        <select name="status" value={form.status} onChange={change}>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select name="priority" value={form.priority} onChange={change}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input name="dueDate" type="date" value={form.dueDate} onChange={change} />
        <button>{editId ? 'Update Task' : 'Add Task'}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>

      <p>{message}</p>

      <div className="grid">
        {tasks.map((t) => (
          <div className="card" key={t._id}>
            <h3>{t.title}</h3>
            <p>{t.description}</p>
            <small>{t.status} | {t.priority} {t.dueDate && `| ${t.dueDate.slice(0, 10)}`}</small>
            <button onClick={() => edit(t)}>Edit</button>
            <button onClick={() => remove(t._id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}