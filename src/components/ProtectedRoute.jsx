import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    // Jika tidak ada user, lempar ke halaman /login
    return <Navigate to="/login" />;
  }

  // Jika ada user, tampilkan "children" (yaitu halaman NotesDashboard)
  return children;
}

export default ProtectedRoute;