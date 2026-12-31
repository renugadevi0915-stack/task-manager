import { useState } from 'react';
import { request } from './api';

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        const data = await request('/auth/login', 'POST', form);
        localStorage.setItem('token', data.token);
        onLogin();
      } else {
        await request('/auth/register', 'POST', form);
        setIsLogin(true);
        setMessage('Registered! Now login.');
      }
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <form className="box" onSubmit={submit}>
      <h2>{isLogin ? 'Login' : 'Register'}</h2>
      {!isLogin && <input name="name" placeholder="Name" onChange={change} required />}
      <input name="email" type="email" placeholder="Email" onChange={change} required />
      <input name="password" type="password" placeholder="Password" onChange={change} required />
      <button>{isLogin ? 'Login' : 'Register'}</button>
      <p>{message}</p>
      <button type="button" onClick={() => { setIsLogin(!isLogin); setMessage(''); }}>
        {isLogin ? 'New user? Register' : 'Already have account? Login'}
      </button>
    </form>
  );
}