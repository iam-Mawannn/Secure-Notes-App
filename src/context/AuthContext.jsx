import React, { createContext, useContext, useState } from 'react';

// 1. Buat Context
const AuthContext = createContext();

// 2. Buat Provider (komponen yang "membungkus" aplikasi)
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userPassword, setUserPassword] = useState(null); // PENTING untuk enkripsi

  const value = {
    currentUser,
    setCurrentUser,
    userPassword,
    setUserPassword
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 3. Buat Hook (cara mudah untuk memakai context ini)
export function useAuth() {
  return useContext(AuthContext);
}