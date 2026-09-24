// ==========================================
// CONFIGURAÇÃO DO FIREBASE
// ==========================================
// Substiua com as credenciais do seu Console do Firebase
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDhtbYVJjRDG4BCMoIVkzU0FkMrYzKnths",
  authDomain: "inkproject-b1911.firebaseapp.com",
  databaseURL: "https://inkproject-b1911-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "inkproject-b1911",
  storageBucket: "inkproject-b1911.firebasestorage.app",
  messagingSenderId: "295057970182",
  appId: "1:295057970182:web:2e25dca5b369e0d2651f87",
  measurementId: "G-MBJ1N20GEM"
};

// Inicialização das SDKs
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();
const storage = firebase.storage();

// ==========================================
// ESTADO DA APLICAÇÃO
// ==========================================
const initialBooks = [
    {
        id: "1",
        title: "Estruturas de Dados Modernas",
        author: "Lucas Andrade",
        category: "Tecnologia",
        year: 2023,
        description: "Um guia prático sobre algoritmos avançados e otimização em aplicações modernas.",
        cover: "https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?w=400&auto=format&fit=crop&q=80",
        link: "#"
    },
    {
        id: "2",
        title: "Ecos do Silêncio",
        author: "Mariana Luz",
        category: "Poesia",
        year: 2022,
        description: "Coletânea de poemas contemporâneos explorando a melancolia e o cotidiano urbano.",
        cover: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80",
        link: "#"
    },
    {
        id: "3",
        title: "O Guia do Desenvolvedor Web",
        author: "Rafael Costa",
        category: "Tecnologia",
        year: 2024,
        description: "Conceitos fundamentais de HTML, CSS, JavaScript e arquitetura de software.",
        cover: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&auto=format&fit=crop&q=80",
        link: "#"
    },
    {
        id: "4",
        title: "A Úmida Floresta de Vidro",
        author: "Carla Silveira",
        category: "Ficção",
        year: 2021,
        description: "Romance de ficção científica ambientado em um futuro pós-climático isolado.",
        cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&auto=format&fit=crop&q=80",
        link: "#"
    }
];

let books = [];
let favorites = JSON.parse(localStorage.getItem('inkvoid_favs')) || [];
let activeTab = 'catalog';
let selectedCategory = 'all';
let searchQuery = '';
let unsubscribeFirestore = null;

// ==========================================
// INICIALIZAÇÃO
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) {
        lucide.createIcons();
    }

    // Inicia a escuta do banco em tempo real
    initRealtimeBooks();

    // Listeners de busca
    const searchInput = document.getElementById('searchInput');
    const searchInputMobile = document.getElementById('searchInputMobile');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            renderBooks();
        });
    }

    if (searchInputMobile) {
        searchInputMobile.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            renderBooks();
        });
    }
});

function updateIcons() {
    setTimeout(() => {
        if (window.lucide) {
            lucide.createIcons();
        }
    }, 10);
}

// ==========================================
// TEMPO REAL COM FIRESTORE (SNAPSHOT)
// ==========================================
function initRealtimeBooks() {
    if (unsubscribeFirestore) unsubscribeFirestore();

    unsubscribeFirestore = db.collection('livros')
        .orderBy('created_at', 'desc')
        .onSnapshot((snapshot) => {
            const firestoreBooks = [];

            snapshot.forEach((doc) => {
                const data = doc.data();
                firestoreBooks.push({
                    id: doc.id,
                    title: data.titulo || "Sem Título",
                    author: data.autor || "Autor Desconhecido",
                    category: data.genero || "Geral",
                    year: data.ano || new Date().getFullYear(),
                    description: data.sinopse || "Sem descrição disponível.",
                    cover: data.capaUrl || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop&q=80',
                    link: data.pdfUrl || '#'
                });
            });

            // Une as obras padrão de demonstração com as obras do banco
            books = [...firestoreBooks, ...initialBooks];
            renderBooks();
        }, (error) => {
            console.warn("Firestore não conectado. Exibindo apenas livros padrão:", error);
            books = initialBooks;
            renderBooks();
        });
}

// ==========================================
// RENDERIZAÇÃO DA GRADE
// ==========================================
function renderBooks() {
    const grid = document.getElementById('booksGrid');
    const emptyState = document.getElementById('emptyState');
    const itemCount = document.getElementById('itemCount');
    const favCount = document.getElementById('favCount');

    if (!grid) return;

    grid.innerHTML = '';

    // Aplicar Filtros
    let filtered = books.filter(book => {
        if (activeTab === 'favorites' && !favorites.includes(book.id)) {
            return false;
        }

        if (selectedCategory !== 'all' && book.category.toLowerCase() !== selectedCategory.toLowerCase()) {
            return false;
        }

        if (searchQuery) {
            const titleMatch = book.title.toLowerCase().includes(searchQuery);
            const authorMatch = book.author.toLowerCase().includes(searchQuery);
            const catMatch = book.category.toLowerCase().includes(searchQuery);
            return titleMatch || authorMatch || catMatch;
        }

        return true;
    });

    if (itemCount) itemCount.textContent = filtered.length;
    if (favCount) favCount.textContent = favorites.length;

    if (filtered.length === 0) {
        if (emptyState) {
            emptyState.classList.remove('hidden');
            emptyState.classList.add('flex');
        }
    } else {
        if (emptyState) {
            emptyState.classList.add('hidden');
            emptyState.classList.remove('flex');
        }

        filtered.forEach(book => {
            const isFav = favorites.includes(book.id);
            const card = document.createElement('div');
            card.className = "book-card bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between group shadow-lg";

            card.innerHTML = `
                <div class="relative aspect-[3/4] overflow-hidden bg-slate-800">
                    <img src="${book.cover}" 
                         alt="${book.title}" 
                         class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                         onerror="this.src='https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop&q=80'">
                    
                    <button onclick="toggleFavorite('${book.id}')" class="absolute top-2 right-2 w-8 h-8 rounded-full bg-slate-950/60 backdrop-blur-md flex items-center justify-center text-slate-300 hover:text-red-400 transition-all">
                        <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : ''}"></i>
                    </button>

                    <span class="absolute bottom-2 left-2 text-[10px] font-semibold bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded text-indigo-300 border border-slate-700/50">
                        ${book.category}
                    </span>
                </div>

                <div class="p-3 flex-1 flex flex-col justify-between">
                    <div>
                        <h3 class="font-bold text-sm text-slate-100 line-clamp-1 group-hover:text-indigo-400 transition-colors" title="${book.title}">${book.title}</h3>
                        <p class="text-xs text-slate-400 mb-2">${book.author} ${book.year ? `• ${book.year}` : ''}</p>
                        <p class="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">${book.description}</p>
                    </div>

                    <a href="${book.link}" target="_blank" rel="noopener noreferrer" class="w-full py-1.5 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-lg text-xs font-medium flex items-center justify-center space-x-1 transition-all">
                        <i data-lucide="book-open-check" class="w-3.5 h-3.5"></i>
                        <span>Ler Obra</span>
                    </a>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    updateIcons();
}

// ==========================================
// CONTROLES DE NAVEGAÇÃO E FILTROS
// ==========================================
function switchTab(tab) {
    activeTab = tab;
    
    const navCatalog = document.getElementById('nav-catalog');
    const navFav = document.getElementById('nav-favorites');
    const mobCatalog = document.getElementById('mobile-nav-catalog');
    const mobFav = document.getElementById('mobile-nav-favorites');

    if (tab === 'catalog') {
        if (navCatalog) navCatalog.className = "nav-btn active flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-indigo-400 bg-slate-800/50";
        if (navFav) navFav.className = "nav-btn flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-slate-400 hover:text-slate-200 hover:bg-slate-800/30";
        if (mobCatalog) mobCatalog.className = "flex flex-col items-center text-indigo-400";
        if (mobFav) mobFav.className = "flex flex-col items-center text-slate-400";
    } else {
        if (navFav) navFav.className = "nav-btn active flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-indigo-400 bg-slate-800/50";
        if (navCatalog) navCatalog.className = "nav-btn flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-slate-400 hover:text-slate-200 hover:bg-slate-800/30";
        if (mobFav) mobFav.className = "flex flex-col items-center text-indigo-400";
        if (mobCatalog) mobCatalog.className = "flex flex-col items-center text-slate-400";
    }

    renderBooks();
}

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(favId => favId !== id);
    } else {
        favorites.push(id);
    }
    localStorage.setItem('inkvoid_favs', JSON.stringify(favorites));
    renderBooks();
}

function filterCategory(cat) {
    selectedCategory = cat;
    
    const chips = document.querySelectorAll('.cat-chip');
    chips.forEach(chip => {
        const text = chip.textContent.trim();
        if (text.toLowerCase() === cat.toLowerCase() || (cat === 'all' && text === 'Todos')) {
            chip.className = "cat-chip active-chip px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all bg-indigo-600 text-white";
        } else {
            chip.className = "cat-chip px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800";
        }
    });

    renderBooks();
}

function resetFilters() {
    searchQuery = '';
    selectedCategory = 'all';
    const sInput = document.getElementById('searchInput');
    const mInput = document.getElementById('searchInputMobile');
    if (sInput) sInput.value = '';
    if (mInput) mInput.value = '';
    filterCategory('all');
}

function openModal(id) {
    const target = document.getElementById(id);
    if (target) target.classList.remove('hidden');
}

function closeModal(id) {
    const target = document.getElementById(id);
    if (target) target.classList.add('hidden');
}

// ==========================================
// PUBLICAR NOVO LIVRO (FIREBASE STORAGE + FIRESTORE)
// ==========================================
async function handleAddBook(e) {
    e.preventDefault();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Publicar';

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Enviando...</span>`;
    }

    try {
        const title = document.getElementById('bookTitle').value;
        const author = document.getElementById('bookAuthor').value;
        const category = document.getElementById('bookCategory').value;
        const year = document.getElementById('bookYear').value || new Date().getFullYear();
        const description = document.getElementById('bookDescription').value;

        // Arquivos selecionados nos inputs <input type="file">
        const pdfFile = document.getElementById('bookPdfFile')?.files[0];
        const coverFile = document.getElementById('bookCoverFile')?.files[0];
        
        // URLs alternativas de texto
        let pdfUrl = document.getElementById('bookLink')?.value || '#';
        let coverUrl = document.getElementById('bookCover')?.value || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop&q=80';

        // Upload do arquivo PDF (se anexado)
        if (pdfFile) {
            const pdfRef = storage.ref(`pdfs/${Date.now()}_${pdfFile.name}`);
            const snapshot = await pdfRef.put(pdfFile);
            pdfUrl = await snapshot.ref.getDownloadURL();
        }

        // Upload da Imagem de Capa (se anexada)
        if (coverFile) {
            const coverRef = storage.ref(`capas/${Date.now()}_${coverFile.name}`);
            const snapshot = await coverRef.put(coverFile);
            coverUrl = await snapshot.ref.getDownloadURL();
        }

        // Registro no Cloud Firestore
        await db.collection('livros').add({
            titulo: title,
            autor: author,
            genero: category,
            ano: Number(year),
            sinopse: description,
            pdfUrl: pdfUrl,
            capaUrl: coverUrl,
            created_at: firebase.firestore.FieldValue.serverTimestamp()
        });

        document.getElementById('addBookForm').reset();
        closeModal('addModal');

    } catch (error) {
        console.error("Erro ao publicar o livro:", error);
        alert("Ocorreu um erro ao cadastrar o livro. Verifique a sua conexão ou as configurações do Firebase.");
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    }
}
