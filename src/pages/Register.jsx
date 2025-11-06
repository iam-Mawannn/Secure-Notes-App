// src/pages/Register.jsx

import React, { useState } from 'react';
import { auth } from '../services/firebase'; // <-- Impor auth dari file tadi
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate(); // Untuk pindah halaman setelah berhasil

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 1. Buat user baru di Firebase Auth
      await createUserWithEmailAndPassword(auth, email, password);
      
      console.log('Akun berhasil dibuat!');
      
      // 2. Arahkan ke halaman login setelah berhasil
      navigate('/login');
    } catch (error) {
      console.error('Error mendaftar:', error.message);
      alert('Gagal mendaftar: ' + error.message);
    }
  };

  return (
    <div className="auth-container">
      <h2>Buat Akun Baru</h2>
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
        <button type="submit" style={{ width: '100%' }}>Daftar</button>
      </form>
      <p>
        Sudah punya akun? <Link to="/login">Login di sini</Link>
      </p>
    </div>
  );
}

export default Register;