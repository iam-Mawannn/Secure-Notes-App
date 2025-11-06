// src/pages/NotesDashboard.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { encryptData, decryptData } from '../services/encryption';
import { collection, addDoc, query, where, getDocs, doc, deleteDoc, updateDoc, orderBy } from 'firebase/firestore'; 

function NotesDashboard() {
  const [newNote, setNewNote] = useState('');
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // --- PERUBAHAN STATE ---
  // Hapus state untuk edit inline dan modal lihat
  // const [editingNoteId, setEditingNoteId] = useState(null); 
  // const [editText, setEditText] = useState(''); 
  // const [selectedNoteText, setSelectedNoteText] = useState(null); 
  
  // Ganti dengan state modal yang baru
  const [modalNote, setModalNote] = useState(null); // Menyimpan note yg sedang dibuka
  const [modalEditText, setModalEditText] = useState(''); // Teks di dalam textarea modal
  // --- AKHIR PERUBAHAN STATE ---

  const { currentUser, userPassword, setCurrentUser, setUserPassword } = useAuth();
  const navigate = useNavigate();

  // 1. Fungsi FetchNotes (Tetap sama)
  const fetchNotes = useCallback(async () => {
    if (!currentUser || !userPassword) return;
    setIsLoading(true);
    try {
      const q = query(collection(db, 'notes'), 
                  where('userId', '==', currentUser.uid),
                  orderBy('createdAt', 'desc')
                  );
      const querySnapshot = await getDocs(q);
      const fetchedNotes = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const decryptedText = decryptData(data.ciphertext, userPassword);
        const timestamp = data.createdAt ? data.createdAt.toDate().toLocaleString('id-ID') : 'No date';
        fetchedNotes.push({ id: doc.id, text: decryptedText, timestamp: timestamp });
      });
      setNotes(fetchedNotes);
    } catch (error) { console.error("Error mengambil catatan:", error); }
    setIsLoading(false);
  }, [currentUser, userPassword]);

  // 2. useEffect (Tetap sama)
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // 3. handleSaveNote (Tetap sama)
  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !userPassword) return;
    try {
      const ciphertext = encryptData(newNote, userPassword);
      await addDoc(collection(db, 'notes'), {
        userId: currentUser.uid,
        ciphertext: ciphertext,
        createdAt: new Date()
      });
      setNewNote('');
      fetchNotes();
    } catch (error) { console.error("Error menyimpan catatan:", error); }
  };

 // 4. Fungsi untuk Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      // Hapus data sensitif dari context
      setCurrentUser(null);
      setUserPassword(null);
      navigate('/login');
    } catch (error) {
      console.error('Error logout:', error);
    }
  };
  
  /// 5. Fungsi untuk Menghapus Catatan
  const handleDeleteNote = async (id) => {
    // Minta konfirmasi
    if (!window.confirm("Anda yakin ingin menghapus catatan ini?")) {
      return;
    }

    try {
      // Buat referensi ke dokumen yang akan dihapus
      const noteDocRef = doc(db, 'notes', id);
      
      // Hapus dokumen dari Firestore
      await deleteDoc(noteDocRef);

      // Hapus catatan dari state lokal (agar UI update)
      // Ini akan memanggil fetchNotes untuk mengambil data terbaru
      fetchNotes();

    } catch (error) {
      console.error("Error menghapus catatan:", error);
      alert("Gagal menghapus catatan.");
    }
  };

  
  // 6. Fungsi untuk BUKA MODAL EDIT
  const openEditModal = (note) => {
    setModalNote(note); // Simpan data note yg diklik
    setModalEditText(note.text); // Isi textarea modal dengan teksnya
  };

  // 7. Fungsi untuk TUTUP MODAL EDIT
  const closeEditModal = () => {
    setModalNote(null);
    setModalEditText('');
  };

  // 8. Fungsi untuk SIMPAN PERUBAHAN DARI MODAL
  const handleSaveModalEdit = async () => {
    if (!modalEditText.trim() || !userPassword || !modalNote) return;

    const noteId = modalNote.id;

    try {
      // Enkripsi teks BARU dari modal
      const newCiphertext = encryptData(modalEditText, userPassword);
      const noteDocRef = doc(db, 'notes', noteId);

      // Update dokumen di Firestore
      await updateDoc(noteDocRef, {
        ciphertext: newCiphertext,
        createdAt: new Date() 
      });

      // Panggil fetchNotes() untuk refresh data dan urutan
      fetchNotes();
      
      // Tutup modal
      closeEditModal();
      
    } catch (error) {
      console.error("Error memperbarui catatan:", error);
      alert("Gagal memperbarui catatan.");
    }
  };
  // --- AKHIR PERUBAHAN FUNGSI EDIT ---


  // 9. JSX (Return)
  return (
    <>
      {/* --- [BARU] MODAL EDIT --- */}
      {/* Tampil jika modalNote tidak null */}
      {modalNote && (
        <div className="modal-overlay" onClick={closeEditModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Edit Catatan</h3>
            <textarea 
              className="modal-textarea"
              value={modalEditText}
              onChange={(e) => setModalEditText(e.target.value)}
              rows="10"
            />
            <div className="modal-actions">
              <button onClick={handleSaveModalEdit} className="save-btn">Simpan</button>
              <button onClick={closeEditModal} className="cancel-btn">Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* --- CONTAINER UTAMA --- */}
      <div className="dashboard-container">
        <div className="notes-header">
          <h2>Catatan Rahasia</h2>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
        <p style={{textAlign: 'left', marginTop: 0, marginBottom: '20px', color: '#555'}}>
          Selamat datang, {currentUser?.email}
        </p>

        {/* Form untuk catatan baru */}
        <form onSubmit={handleSaveNote}>
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Tulis catatan rahasia Anda di sini..."
            rows="5"
          />
          <button type="submit">Simpan Catatan</button>
        </form>

        {/* Daftar catatan yang ada */}
        <div style={{ marginTop: '30px' }}>
          <h3>Catatan Tersimpan:</h3>
          {isLoading && <p>Memuat catatan...</p>}
          {notes.length === 0 && !isLoading && <p>Belum ada catatan.</p>}
          
          <ul className="notes-list">
            {notes.map(note => (
              <li key={note.id} className="note-item">
                
                {/* --- [BARU] JSX LIST YANG LEBIH SEDERHANA --- */}
                {/* Hapus semua logika 'editingNoteId === note.id' */}
                <>
                  <div className="note-header">
                    <span className="note-timestamp">{note.timestamp}</span>
                    <div className="note-actions">
                      {/* Tombol 'Edit' sekarang membuka modal */}
                      <button onClick={() => openEditModal(note)} className="edit-btn">Edit</button>
                      <button onClick={() => handleDeleteNote(note.id)} className="delete-btn">Hapus</button>
                    </div>
                  </div>
                  <div 
                    className="note-text"
                    // Hapus onClick dari sini, teks tidak lagi membuka modal
                  >
                    {note.text.split('\n').map((line, index) => (
                      <React.Fragment key={index}>
                        {line}
                        <br />
                      </React.Fragment>
                    ))}
                  </div>
                </>
                
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

export default NotesDashboard;