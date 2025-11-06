// src/services/encryption.js

import CryptoJS from 'crypto-js';

/**
 * Mengenkripsi data menggunakan AES
 * @param {string} plaintext - Teks asli yang ingin dienkripsi
 * @param {string} secretKey - Kunci rahasia (password pengguna)
 * @returns {string} - Teks terenkripsi (ciphertext)
 */
export const encryptData = (plaintext, secretKey) => {
  if (!plaintext) return '';
  const ciphertext = CryptoJS.AES.encrypt(plaintext, secretKey).toString();
  return ciphertext;
};

/**
 * Mendekripsi data menggunakan AES
 * @param {string} ciphertext - Teks terenkripsi dari database
 * @param {string} secretKey - Kunci rahasia (password pengguna)
 * @returns {string} - Teks asli (plaintext)
 */
export const decryptData = (ciphertext, secretKey) => {
  if (!ciphertext) return '';
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, secretKey);
    const originalText = bytes.toString(CryptoJS.enc.Utf8);
    // Jika kunci salah, originalText akan kosong
    return originalText; 
  } catch (error) {
    console.error("Error dekripsi:", error);
    return 'Gagal mendekripsi catatan. Kunci mungkin salah.';
  }
};