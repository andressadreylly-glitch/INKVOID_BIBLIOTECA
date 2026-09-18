// Obras iniciais para demonstração
const initialBooks = [
    {
        id: 1,
        title: "Estruturas de Dados Modernas",
        author: "Lucas Andrade",
        category: "Tecnologia",
        year: 2023,
        description: "Um guia prático sobre algoritmos avançados e otimização em aplicações modernas.",
        cover: "https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?w=400&auto=format&fit=crop&q=80",
        link: "#"
    },
    {
        id: 2,
        title: "Ecos do Silêncio",
        author: "Mariana Luz",
        category: "Poesia",
        year: 2022,
        description: "Coletânea de poemas contemporâneos explorando a melancolia e o cotidiano urbano.",
        cover: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80",
        link: "#"
    },
    {
        id: 3,
        title: "O Guia do Desenvolvedor Web",
        author: "Rafael Costa",
        category: "Tecnologia",
        year: 2024,
        description: "Conceitos fundamentais de HTML, CSS, JavaScript e arquitetura de software.",
        cover: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&auto=format&fit=crop&q=80",
        link: "#"
    },
    {
        id: 4,
        title: "A Úmida Floresta de Vidro",
        author: "Carla Silveira",
        category: "Ficção",
        year: 2021,
        description: "Romance de ficção científica ambientado em um futuro pós-climático isolado.",
        cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&auto=format&fit=crop&q=80",
        link: "#"
    }
];

// Estado da Aplicação
let books = JSON.parse(localStorage.getItem('inkvoid_books')) || initialBooks;
let favorites = JSON.parse(localStorage.getItem('inkvoid_favs')) || [];
let activeTab = 'catalog'; // 'catalog' ou 'favorites'
let selectedCategory = 'all';
let searchQuery = '';

// Inicialização ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    renderBooks();

    // Listeners de busca
    document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderBooks();
    });
    document.getElementById('searchInputMobile').addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderBooks();
    });
});

// Atualiza o renderizador de ícones
function updateIcons() {
    setTimeout(() => {
        if (window.lucide) {
            lucide.createIcons();
        }
    }, 10);
}

// Renderizar Grade de Livros
function renderBooks() {
    const grid = document.getElementById('booksGrid');
    const emptyState = document.getElementById('emptyState');
    const itemCount = document.getElementById('itemCount');

    grid.innerHTML = '';

    // Filtros
    let filtered = books.filter(book => {
        // Filtro da aba Favoritos
        if (activeTab === 'favorites' && !favorites.includes(book.id)) {
            return false;
        }

        // Filtro de Categoria
        if (selectedCategory !== 'all' && book.category !== selectedCategory) {
            return false;
        }

        // Filtro de Pesquisa
        if (searchQuery) {
            const titleMatch = book.title.toLowerCase().includes(searchQuery);
            const authorMatch = book.author.toLowerCase().includes(searchQuery);
            const catMatch = book.category.toLowerCase().includes(searchQuery);
            return titleMatch || authorMatch || catMatch;
        }

        return true;
    });

    itemCount.textContent = filtered.length;
    document.getElementById('favCount').textContent = favorites.length;

    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
        emptyState.classList.add('flex');
    } else {
        emptyState.classList.add('hidden');
        emptyState.classList.remove('flex');

        filtered.forEach(book => {
            const isFav = favorites.includes(book.id);
            const card = document.createElement('div');
            card.className = "book-card bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between group shadow-lg";

            card.innerHTML = `
                <div class="relative aspect-[3/4] overflow-hidden bg-slate-800">
                    <img src="${book.cover || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop&q=80'}" 
                         alt="${book.title}" 
                         class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                         onerror="this.src='https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop&q=80'">
                    
                    <button onclick="toggleFavorite(${book.id})" class="absolute top-2 right-2 w-8 h-8 rounded-full bg-slate-950/60 backdrop-blur-md flex items-center justify-center text-slate-300 hover:text-red-400 transition-all">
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

                    <a href="${book.link || '#'}" target="_blank" class="w-full py-1.5 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-lg text-xs font-medium flex items-center justify-center space-x-1 transition-all">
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

// Alternar abas (Acervo vs Favoritos)
function switchTab(tab) {
    activeTab = tab;
    
    // Atualiza botões
    const navCatalog = document.getElementById('nav-catalog');
    const navFav = document.getElementById('nav-favorites');
    const mobCatalog = document.getElementById('mobile-nav-catalog');
    const mobFav = document.getElementById('mobile-nav-favorites');

    if (tab === 'catalog') {
        navCatalog.className = "nav-btn active flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-indigo-400 bg-slate-800/50";
        navFav.className = "nav-btn flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-slate-400 hover:text-slate-200 hover:bg-slate-800/30";
        mobCatalog.className = "flex flex-col items-center text-indigo-400";
        mobFav.className = "flex flex-col items-center text-slate-400";
    } else {
        navFav.className = "nav-btn active flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-indigo-400 bg-slate-800/50";
        navCatalog.className = "nav-btn flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all text-slate-400 hover:text-slate-200 hover:bg-slate-800/30";
        mobFav.className = "flex flex-col items-center text-indigo-400";
        mobCatalog.className = "flex flex-col items-center text-slate-400";
    }

    renderBooks();
}

// Favoritar/Desfavoritar
function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(favId => favId !== id);
    } else {
        favorites.push(id);
    }
    localStorage.setItem('inkvoid_favs', JSON.stringify(favorites));
    renderBooks();
}

// Filtro por Categoria
function filterCategory(cat) {
    selectedCategory = cat;
    
    const chips = document.querySelectorAll('.cat-chip');
    chips.forEach(chip => {
        if (chip.textContent.trim().toLowerCase() === cat.toLowerCase() || (cat === 'all' && chip.textContent.trim() === 'Todos')) {
            chip.className = "cat-chip active-chip px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all bg-indigo-600 text-white";
        } else {
            chip.className = "cat-chip px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800";
        }
    });

    renderBooks();
}

// Limpar filtros
function resetFilters() {
    searchQuery = '';
    selectedCategory = 'all';
    document.getElementById('searchInput').value = '';
    document.getElementById('searchInputMobile').value = '';
    filterCategory('all');
}

// Controles de Modal
function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
}

// Adicionar Novo Livro
function handleAddBook(e) {
    e.preventDefault();

    const newBook = {
        id: Date.now(),
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        category: document.getElementById('bookCategory').value,
        year: document.getElementById('bookYear').value || new Date().getFullYear(),
        cover: document.getElementById('bookCover').value || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop&q=80',
        description: document.getElementById('bookDescription').value,
        link: document.getElementById('bookLink').value || '#'
    };

    books.unshift(newBook);
    localStorage.setItem('inkvoid_books', JSON.stringify(books));

    document.getElementById('addBookForm').reset();
    closeModal('addModal');
    renderBooks();
}