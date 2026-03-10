// ============================================
// BANCO DE DADOS SIMULADO (localStorage)
// ============================================

const DB = {
    // Usuários
    getUsers() {
        return JSON.parse(localStorage.getItem('pintofc_users') || '[]');
    },
    
    saveUser(user) {
        const users = this.getUsers();
        users.push(user);
        localStorage.setItem('pintofc_users', JSON.stringify(users));
    },
    
    findUser(email) {
        const users = this.getUsers();
        return users.find(u => u.email === email);
    },
    
    // Projetos
    getProjects() {
        return JSON.parse(localStorage.getItem('pintofc_projects') || '[]');
    },
    
    saveProject(project) {
        const projects = this.getProjects();
        projects.unshift(project);
        localStorage.setItem('pintofc_projects', JSON.stringify(projects));
    },
    
    // Usuário logado
    getCurrentUser() {
        return JSON.parse(localStorage.getItem('pintofc_current_user') || 'null');
    },
    
    setCurrentUser(user) {
        localStorage.setItem('pintofc_current_user', JSON.stringify(user));
    },
    
    logout() {
        localStorage.removeItem('pintofc_current_user');
    }
};

// ============================================
// DADOS DOS PROJETOS DE DEMONSTRAÇÃO
// ============================================

const sampleProjects = [
    { id: 1, title: 'Projeto Demo 1', author: 'Usuario Demo', initials: 'UD', emoji: '🚀' },
    { id: 2, title: 'Projeto Demo 2', author: 'Usuario Demo', initials: 'UD', emoji: '🎨' },
    { id: 3, title: 'Projeto Demo 3', author: 'Usuario Demo', initials: 'UD', emoji: '💻' },
    { id: 4, title: 'Projeto Demo 4', author: 'Usuario Demo', initials: 'UD', emoji: '🎭' },
    { id: 5, title: 'Projeto Demo 5', author: 'Usuario Demo', initials: 'UD', emoji: '🎵' },
    { id: 6, title: 'Projeto Demo 6', author: 'Usuario Demo', initials: 'UD', emoji: '📚' }
];

let displayedProjects = 6;

// ============================================
// VERIFICAR AUTH
// ============================================

function checkAuth() {
    const user = DB.getCurrentUser();
    const authButtons = document.querySelector('.auth-buttons');
    const userMenu = document.querySelector('.user-menu');
    
    if (user) {
        if (authButtons) authButtons.style.display = 'none';
        if (userMenu) {
            userMenu.style.display = 'flex';
            const userName = userMenu.querySelector('.user-name');
            if (userName) userName.textContent = user.name;
        }
    } else {
        if (authButtons) authButtons.style.display = 'flex';
        if (userMenu) userMenu.style.display = 'none';
    }
}

// ============================================
// MODAIS
// ============================================

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ============================================
// CADASTRO
// ============================================

function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    if (DB.findUser(email)) {
        alert('Email já cadastrado!');
        return;
    }
    
    const user = {
        id: Date.now(),
        name,
        email,
        password,
        initials: name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    };
    
    DB.saveUser(user);
    DB.setCurrentUser(user);
    
    alert('Cadastro realizado com sucesso!');
    closeModal('authModal');
    checkAuth();
    renderProjects();
}

// ============================================
// LOGIN
// ============================================

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const user = DB.findUser(email);
    
    if (!user || user.password !== password) {
        alert('Email ou senha incorretos!');
        return;
    }
    
    DB.setCurrentUser(user);
    alert('Login realizado com sucesso!');
    closeModal('authModal');
    checkAuth();
    renderProjects();
}

// ============================================
// LOGOUT
// ============================================

function handleLogout() {
    DB.logout();
    checkAuth();
    renderProjects();
    alert('Logout realizado!');
}

// ============================================
// ADICIONAR PROJETO
// ============================================

function handleAddProject(e) {
    e.preventDefault();
    
    const user = DB.getCurrentUser();
    if (!user) {
        alert('Você precisa fazer login para adicionar projetos!');
        openModal('authModal');
        return;
    }
    
    const title = document.getElementById('projectTitle').value;
    const emoji = document.getElementById('projectEmoji').value;
    
    const project = {
        id: Date.now(),
        title,
        author: user.name,
        initials: user.initials,
        emoji,
        userId: user.id
    };
    
    DB.saveProject(project);
    
    alert('Projeto adicionado com sucesso!');
    closeModal('addProjectModal');
    document.getElementById('projectTitle').value = '';
    document.getElementById('projectEmoji').value = '🚀';
    
    renderProjects();
}

// ============================================
// RENDERIZAR PROJETOS
// ============================================

function renderProjects() {
    const projectsGrid = document.getElementById('projectsGrid');
    if (!projectsGrid) return;
    
    projectsGrid.innerHTML = '';
    
    const user = DB.getCurrentUser();
    let allProjects = [];
    
    if (user) {
        allProjects = DB.getProjects();
    } else {
        allProjects = sampleProjects;
    }
    
    const projectsToDisplay = allProjects.slice(0, displayedProjects);
    
    if (projectsToDisplay.length === 0) {
        projectsGrid.innerHTML = '<p style="color: #aaa; text-align: center; grid-column: 1/-1;">Nenhum projeto ainda. Faça login e adicione o primeiro!</p>';
        return;
    }
    
    projectsToDisplay.forEach((project, index) => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div class="project-image">
                ${project.emoji}
            </div>
            <div class="project-info">
                <h3 class="project-title">${project.title}</h3>
                <div class="project-author">
                    <div class="author-avatar">${project.initials}</div>
                    <span class="author-name">${project.author}</span>
                </div>
            </div>
        `;
        
        projectsGrid.appendChild(card);
    });
    
    // Mostrar/ocultar botão carregar mais
    const loadMoreBtn = document.querySelector('.load-more');
    if (loadMoreBtn) {
        loadMoreBtn.style.display = allProjects.length <= displayedProjects ? 'none' : 'flex';
    }
}

// ============================================
// CARREGAR MAIS PROJETOS
// ============================================

function loadMoreProjects() {
    const user = DB.getCurrentUser();
    const totalProjects = user ? DB.getProjects().length : sampleProjects.length;
    
    displayedProjects = Math.min(displayedProjects + 3, totalProjects);
    renderProjects();
}

// ============================================
// MENU MOBILE
// ============================================

function toggleMobileMenu() {
    const navbarMenu = document.getElementById('navbarMenu');
    navbarMenu.classList.toggle('active');
}

// ============================================
// TEMA CLARO/ESCURO
// ============================================

function toggleTheme() {
    const html = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    
    if (html.classList.contains('light-mode')) {
        html.classList.remove('light-mode');
        localStorage.setItem('pintofc_theme', 'dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    } else {
        html.classList.add('light-mode');
        localStorage.setItem('pintofc_theme', 'light');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
}

function loadSavedTheme() {
    const savedTheme = localStorage.getItem('pintofc_theme') || 'dark';
    const html = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    
    if (savedTheme === 'light') {
        html.classList.add('light-mode');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        html.classList.remove('light-mode');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
}

// ============================================
// BUSCA
// ============================================

function setupSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    if (!searchInput || !searchBtn) return;
    
    const doSearch = () => {
        const query = searchInput.value.toLowerCase().trim();
        if (!query) {
            renderProjects();
            return;
        }
        
        const user = DB.getCurrentUser();
        let allProjects = user ? DB.getProjects() : sampleProjects;
        
        const filtered = allProjects.filter(p => 
            p.title.toLowerCase().includes(query) || 
            p.author.toLowerCase().includes(query)
        );
        
        const projectsGrid = document.getElementById('projectsGrid');
        projectsGrid.innerHTML = '';
        
        if (filtered.length === 0) {
            projectsGrid.innerHTML = '<p style="color: #aaa; text-align: center; grid-column: 1/-1;">Nenhum projeto encontrado!</p>';
        } else {
            filtered.forEach((project, index) => {
                const card = document.createElement('div');
                card.className = 'project-card';
                card.style.animationDelay = `${index * 0.1}s`;
                
                card.innerHTML = `
                    <div class="project-image">${project.emoji}</div>
                    <div class="project-info">
                        <h3 class="project-title">${project.title}</h3>
                        <div class="project-author">
                            <div class="author-avatar">${project.initials}</div>
                            <span class="author-name">${project.author}</span>
                        </div>
                    </div>
                `;
                
                projectsGrid.appendChild(card);
            });
        }
    };
    
    searchBtn.addEventListener('click', doSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') doSearch();
    });
}

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Renderizar projetos
    renderProjects();
    
    // Carregar tema
    loadSavedTheme();
    
    // Verificar auth
    checkAuth();
    
    // Event listeners
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) menuToggle.addEventListener('click', toggleMobileMenu);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
    
    const loadMoreBtn = document.querySelector('.btn-secondary');
    if (loadMoreBtn) loadMoreBtn.addEventListener('click', loadMoreProjects);
    
    // Forms
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    
    const addProjectForm = document.getElementById('addProjectForm');
    if (addProjectForm) addProjectForm.addEventListener('submit', handleAddProject);
    
    // Botões de auth
    const showLogin = document.getElementById('showLogin');
    const showRegister = document.getElementById('showRegister');
    const authTabs = document.querySelectorAll('.auth-tab');
    
    if (showLogin) {
        showLogin.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            document.getElementById('loginTab').classList.add('active');
        });
    }
    
    if (showRegister) {
        showRegister.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            document.getElementById('registerTab').classList.add('active');
        });
    }
    
    // Botão adicionar projeto
    const addProjectBtn = document.getElementById('addProjectBtn');
    if (addProjectBtn) {
        addProjectBtn.addEventListener('click', () => {
            const user = DB.getCurrentUser();
            if (!user) {
                alert('Faça login para adicionar projetos!');
                openModal('authModal');
                return;
            }
            openModal('addProjectModal');
        });
    }
    
    // Fechar modais
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Click outside modal
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
    
    // Setup search
    setupSearch();
    
    // Fechar menu mobile ao clicar fora
    document.addEventListener('click', (e) => {
        const navbar = document.querySelector('.navbar');
        const navbarMenu = document.getElementById('navbarMenu');
        
        if (navbar && navbarMenu && !navbar.contains(e.target)) {
            navbarMenu.classList.remove('active');
        }
    });
});

