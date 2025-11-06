// src/pages/Login.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase'; // <-- Sekarang ini akan berfungsi
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useAuth } from '../context/AuthContext'; // <-- Import hook AuthContext kita

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  
  // 1. Dapatkan fungsi dari AuthContext
  const { setCurrentUser, setUserPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 2. Login ke Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // 3. (INI KUNCINYA) Simpan data user & password ke Context
      setCurrentUser(userCredential.user);
      setUserPassword(password); // <-- Kita simpan passwordnya di memori!

      // 4. Arahkan ke halaman utama (dashboard)
      navigate('/'); 
    } catch (error) {
      console.error('Error login:', error.message);
      alert('Gagal login: ' + error.message);
    }
  };

  return (
   <div className="auth-container">
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%' }}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%' }}
          />
        </div>
        <button type="submit" style={{ width: '100%' }}>Login</button>
      </form>
      <p>
        Belum punya akun? <Link to="/register">Daftar di sini</Link>
      </p>
    </div>
  );
}

export default Login;