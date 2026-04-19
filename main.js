// --- State ---
let notes = [];

const categories = ['All', 'C', 'C++', 'Java', 'SQL', 'Python', 'Math'];
let activeCategory = 'All';
let searchQuery = '';

// --- DOM Elements ---
const notesGrid = document.getElementById('notesGrid');
const categoryContainer = document.getElementById('categoryContainer');
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const resultsCount = document.getElementById('resultsCount');
const clearFilterBtn = document.getElementById('clearFilterBtn');

// Modal Elements
const uploadModal = document.getElementById('uploadModal');
const modalBackdrop = document.getElementById('modalBackdrop');
const modalContent = document.getElementById('modalContent');
const uploadBtn = document.getElementById('uploadBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const uploadForm = document.getElementById('uploadForm');

// File Upload Elements
const dropZone = document.getElementById('dropZone');
const fileUpload = document.getElementById('fileUpload');
const fileNameDisplay = document.getElementById('fileName');

// Toast Elements
const toast = document.getElementById('toast');

// --- Initialization ---
async function init() {
    renderCategories();
    await fetchNotes();
    setupEventListeners();
}

async function fetchNotes() {
    try {
        const response = await fetch('/api/notes');
        const data = await response.json();
        notes = data;
        renderNotes();
    } catch (error) {
        console.error('Failed to fetch notes:', error);
    }
}

// --- Render Functions ---
function renderCategories() {
    categoryContainer.innerHTML = '';
    categories.forEach(category => {
        const btn = document.createElement('button');
        const isActive = activeCategory === category;
        
        btn.className = `px-5 py-2 rounded-full font-medium transition-all duration-300 text-sm shadow-sm border 
            ${isActive 
                ? 'bg-primary-600 text-white border-primary-600 shadow-primary-500/30 shadow-md' 
                : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50'}`;
        
        btn.textContent = category;
        btn.addEventListener('click', () => {
            activeCategory = category;
            renderCategories();
            renderNotes();
        });
        
        categoryContainer.appendChild(btn);
    });
}

function getFileIcon(type) {
    if (type === 'pdf') return '<i class="ph-fill ph-file-pdf text-red-500 text-4xl group-hover:scale-110 transition-transform"></i>';
    if (type === 'docx' || type === 'doc') return '<i class="ph-fill ph-file-doc text-blue-500 text-4xl group-hover:scale-110 transition-transform"></i>';
    if (type === 'txt') return '<i class="ph-fill ph-file-text text-gray-500 text-4xl group-hover:scale-110 transition-transform"></i>';
    return '<i class="ph-fill ph-file text-primary-500 text-4xl group-hover:scale-110 transition-transform"></i>';
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function renderNotes() {
    // Filter notes
    let filtered = notes.filter(note => {
        const matchesCategory = activeCategory === 'All' || note.subject === activeCategory;
        const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              note.subject.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    // Update count
    resultsCount.textContent = `${filtered.length} Note${filtered.length !== 1 ? 's' : ''}`;

    // Render logic
    notesGrid.innerHTML = '';
    
    if (filtered.length === 0) {
        notesGrid.classList.add('hidden');
        emptyState.classList.remove('hidden');
    } else {
        notesGrid.classList.remove('hidden');
        emptyState.classList.add('hidden');
        
        filtered.forEach((note, index) => {
            const card = document.createElement('div');
            // Adding a staggered animation effect
            card.className = \`note-card relative bg-white rounded-2xl p-6 border border-gray-100 flex flex-col h-full animate-fade-in\`;
            card.style.animationDelay = \`\${index * 50}ms\`;
            card.style.animationFillMode = 'both';
            
            // Deduce file type from URL
            const ext = note.file_url ? note.file_url.split('.').pop().toLowerCase() : 'pdf';
            const fileType = ['pdf', 'doc', 'docx', 'txt'].includes(ext) ? ext : 'pdf';

            card.innerHTML = \`
                <div class="flex justify-between items-start mb-4 group">
                    <div class="p-3 bg-gray-50 rounded-xl">
                        \${getFileIcon(fileType)}
                    </div>
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-50 text-primary-700 border border-primary-100">
                        \${note.subject}
                    </span>
                </div>
                <h3 class="text-lg font-bold text-gray-900 mb-2 line-clamp-2 leading-tight">\${note.title}</h3>
                <div class="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between text-xs text-gray-500">
                    <div class="flex items-center gap-1.5">
                        <i class="ph ph-calendar-blank"></i>
                        <span>\${formatDate(note.upload_date || new Date())}</span>
                    </div>
                </div>
                <div class="absolute inset-0 z-10 flex items-center justify-center bg-white/90 backdrop-blur-sm opacity-0 hover:opacity-100 transition-opacity duration-300 rounded-2xl rounded-inherit">
                    <a href="\${note.file_url}" target="_blank" class="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-full font-medium shadow-lg shadow-primary-500/30 transform transition-transform hover:scale-105 flex items-center gap-2">
                        <i class="ph ph-download-simple text-lg"></i>
                        Download
                    </a>
                </div>
            \`;
            notesGrid.appendChild(card);
        });
    }
}

// --- Event Listeners ---
function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderNotes();
    });

    // Clear Filter
    clearFilterBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        activeCategory = 'All';
        renderCategories();
        renderNotes();
    });

    // Modal Actions
    uploadBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', closeModal);
    
    // File Drag & Drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.add('border-primary-500', 'bg-primary-50');
        });
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.classList.remove('border-primary-500', 'bg-primary-50');
        });
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    });

    fileUpload.addEventListener('change', function() {
        handleFiles(this.files);
    });

    // Form Submit
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('title').value;
        const subject = document.getElementById('subject').value;
        const file = fileUpload.files[0];
        
        if (!title || !subject || !file) {
            alert('Please fill all fields and select a file.');
            return;
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('subject', subject);
        formData.append('file', file);
        
        try {
            const submitBtn = uploadForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Uploading...';
            submitBtn.disabled = true;

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                // Fetch updated notes list
                await fetchNotes();
                
                // Reset form and UI
                closeModal();
                uploadForm.reset();
                fileNameDisplay.classList.add('hidden');
                fileNameDisplay.textContent = '';
                
                // Switch to All category
                activeCategory = 'All';
                searchQuery = '';
                searchInput.value = '';
                renderCategories();
                renderNotes();
                
                // Show success toast
                showToast();
            } else {
                alert('Upload failed. Please try again.');
            }
        } catch (error) {
            console.error(error);
            alert('Error connecting to server.');
        } finally {
            const submitBtn = uploadForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Upload to NoteHub';
            submitBtn.disabled = false;
        }
    });
}

// Tracking download is removed since RDS table strictly tracks just upload metadata.

function handleFiles(files) {
    if (files.length > 0) {
        const file = files[0];
        fileNameDisplay.textContent = `Selected: ${file.name}`;
        fileNameDisplay.classList.remove('hidden');
        
        // Assign to the hidden input so the form validation passes
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileUpload.files = dataTransfer.files;
    }
}

// --- Modal Functions ---
function openModal() {
    uploadModal.classList.remove('pointer-events-none');
    uploadModal.classList.add('modal-active');
    setTimeout(() => {
        modalContent.classList.add('modal-content-active');
    }, 10);
}

function closeModal() {
    modalContent.classList.remove('modal-content-active');
    setTimeout(() => {
        uploadModal.classList.remove('modal-active');
        uploadModal.classList.add('pointer-events-none');
    }, 300);
}

// --- Toast Function ---
function showToast() {
    toast.classList.add('toast-visible');
    
    setTimeout(() => {
        toast.classList.remove('toast-visible');
    }, 3000);
}

// Boot up
document.addEventListener('DOMContentLoaded', init);
