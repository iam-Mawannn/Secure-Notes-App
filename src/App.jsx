import React from 'react';
import { Routes, Route } from 'react-router-dom';

// 1. Import Halaman (Pages)
import Login from './pages/Login';
import Register from './pages/Register';
import NotesDashboard from './pages/NotesDashboard';

// 2. Import Komponen "Satpam"
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      {/* Rute Publik */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Rute Privat (Dilindungi) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <NotesDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;