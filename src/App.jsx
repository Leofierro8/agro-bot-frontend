import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Inicio from './inicio';
import Chat from './chat';
import Login from './login';
import Register from './registro';
import Noticias from './noticias';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = sessionStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    sessionStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem('user');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-white">
        <Routes>
          <Route
            path="/"
            element={<Inicio user={user} onLogout={handleLogout} />}
          />
          <Route
            path="/login"
            element={user ? <Navigate to="/chat" /> : <Login onLogin={handleLogin} />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/chat" /> : <Register onLogin={handleLogin} />}
          />
          <Route
            path="/chat"
            element={user ? <Chat user={user} onLogout={handleLogout} /> : <Navigate to="/login" />}
          />
          <Route
            path="/noticias"
            element={<Noticias />}
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
