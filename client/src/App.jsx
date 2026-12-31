import { useState } from 'react';
import Auth from './Auth';
import Dashboard from './Dashboard';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'));

  const logout = () => {
    localStorage.removeItem('token');
    setLoggedIn(false);
  };

  if (!loggedIn) return <Auth onLogin={() => setLoggedIn(true)} />;
  return <Dashboard onLogout={logout} />;
}