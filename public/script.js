const API_URL = 'http://localhost:3000/api/notes';

// DOM Elements
const notesContainer = document.getElementById('notesContainer');
const noteModal = document.getElementById('noteModal');
const noteForm = document.getElementById('noteForm');
const modalTitle = document.getElementById('modalTitle');
const saveBtnText = document.getElementById('saveBtnText');
const openAddModalBtn = document.getElementById('openAddModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');

const noteIdInput = document.getElementById('noteId');
const judulInput = document.getElementById('judul');
const isiInput = document.getElementById('isi');

// State
let isEditMode = false;

// Format Date
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('id-ID', options);
};

// Fetch and Render Notes
const fetchNotes = async () => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Network response was not ok');
    const notes = await response.json();
    renderNotes(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    notesContainer.innerHTML = `
      <div class="empty-state">
        <ion-icon name="warning-outline"></ion-icon>
        <h2>Gagal memuat catatan</h2>
        <p>Pastikan server backend Node.js dan MySQL sudah djalankan!</p>
      </div>`;
  }
};

// Render Notes to DOM
const renderNotes = (notes) => {
  notesContainer.innerHTML = '';
  
  if (notes.length === 0) {
    notesContainer.innerHTML = `
      <div class="empty-state">
        <ion-icon name="document-text-outline"></ion-icon>
        <h2>Belum ada catatan</h2>
        <p>Klik tombol 'Buat Catatan' untuk mulai menulis.</p>
      </div>`;
    return;
  }

  notes.forEach((note, index) => {
    const card = document.createElement('div');
    card.className = 'note-card glass-panel';
    card.style.animation = `float 0.5s ease forwards ${index * 0.1}s`;
    
    card.innerHTML = `
      <div class="note-header">
        <h3 class="note-title">${escapeHTML(note.judul)}</h3>
        <span class="note-date">${formatDate(note.tanggal_dibuat)}</span>
      </div>
      <div class="note-body">${escapeHTML(note.isi)}</div>
      <div class="note-footer">
        <button class="btn-icon" onclick="openEditModal(${note.id}, '${escapeQuote(note.judul)}', '${escapeQuote(note.isi)}')">
          <ion-icon name="create-outline"></ion-icon>
        </button>
        <button class="btn-icon delete" onclick="deleteNote(${note.id})">
          <ion-icon name="trash-outline"></ion-icon>
        </button>
      </div>
    `;
    notesContainer.appendChild(card);
  });
};

// Add / Update Note
noteForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const noteData = {
    judul: judulInput.value,
    isi: isiInput.value
  };

  try {
    let response;
    if (isEditMode) {
      // Update
      const id = noteIdInput.value;
      response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData)
      });
    } else {
      // Create
      response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData)
      });
    }

    if (response.ok) {
      closeModal();
      fetchNotes();
    } else {
      const err = await response.json();
      alert(err.error || 'Terjadi kesalahan');
    }
  } catch (error) {
    console.error('Error saving note:', error);
    alert('Gagal terhubung ke server');
  }
});

// Delete Note
const deleteNote = async (id) => {
  if (confirm('Apakah Anda yakin ingin menghapus catatan ini?')) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchNotes();
      } else {
        alert('Gagal menghapus catatan');
      }
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  }
};

// Modal Functions
const openAddModal = () => {
  isEditMode = false;
  noteForm.reset();
  modalTitle.textContent = 'Tambah Catatan Baru';
  saveBtnText.textContent = 'Simpan';
  noteModal.classList.add('active');
};

const openEditModal = (id, judul, isi) => {
  isEditMode = true;
  noteIdInput.value = id;
  judulInput.value = judul;
  isiInput.value = isi;
  modalTitle.textContent = 'Edit Catatan';
  saveBtnText.textContent = 'Perbarui';
  noteModal.classList.add('active');
};

const closeModal = () => {
  noteModal.classList.remove('active');
};

// Utility to prevent XSS
const escapeHTML = (str) => {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
};
const escapeQuote = (str) => str.replace(/'/g, "\\'").replace(/"/g, '&quot;');

// Event Listeners
openAddModalBtn.addEventListener('click', openAddModal);
closeModalBtn.addEventListener('click', closeModal);
noteModal.addEventListener('click', (e) => {
  if (e.target === noteModal) closeModal();
});

// Initialize
fetchNotes();
