document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. REFERENCIAS AL DOM
    // ==========================================
    // Menú lateral
    const hamburgerBtn = document.getElementById('hamburger-button');
    const closeMenuBtn = document.getElementById('close-menu-button');
    const navMenu = document.getElementById('navigation-menu');
    const menuOverlay = document.getElementById('menu-overlay');
    const navLinks = document.querySelectorAll('.navigation-link');

    // Menú de usuario y Sesión
    const userAvatarBtn = document.getElementById('user-avatar');
    const userDropdown = document.getElementById('user-dropdown');
    const logoutBtn = document.getElementById('logout-button');

    // Elementos dinámicos (Saludo, Materias, Mascota)
    const welcomeTitle = document.querySelector('.welcome-section h1');
    const dropdownUserName = document.querySelector('.user-dropdown-header strong');
    const subjectCards = document.querySelectorAll('.subject-card');
    const mascotMessage = document.querySelector('.mascot-message p');
    const mascotCard = document.querySelector('.mascot-card');

    // ==========================================
    // 2. GESTIÓN DE SESIÓN Y DATOS DEL USUARIO
    // ==========================================
    // Recupera el usuario guardado en el login (o usa 'Estudiante' por defecto)
    const currentUser = localStorage.getItem('mathy_user') || 'Estudiante';

    function loadUserData() {
        // Actualizar textos de bienvenida
        if (welcomeTitle) welcomeTitle.textContent = `¡Hola, ${currentUser}!`;
        if (dropdownUserName) dropdownUserName.textContent = `Hola, ${currentUser}`;

        // Colocar la inicial del usuario dentro del botón avatar (que actualmente está vacío en el HTML)
        if (userAvatarBtn && userAvatarBtn.textContent.trim() === '') {
            userAvatarBtn.textContent = currentUser.charAt(0).toUpperCase();
        }
    }

    // ==========================================
    // 3. MENÚ DE NAVEGACIÓN LATERAL
    // ==========================================
    function openNavMenu() {
        navMenu.classList.add('active');
        menuOverlay.classList.add('active');
        hamburgerBtn.setAttribute('aria-expanded', 'true');
        navMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Evita scroll de fondo
    }

    function closeNavMenu() {
        navMenu.classList.remove('active');
        menuOverlay.classList.remove('active');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        navMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    hamburgerBtn?.addEventListener('click', openNavMenu);
    closeMenuBtn?.addEventListener('click', closeNavMenu);
    menuOverlay?.addEventListener('click', closeNavMenu);

    // Marcar enlace activo y cerrar menú en móviles al hacer clic
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
            closeNavMenu();
        });
    });

    // ==========================================
    // 4. MENÚ DESPLEGABLE DE USUARIO (AVATAR)
    // ==========================================
    function toggleUserDropdown(event) {
        event.stopPropagation(); // Evita que el clic se propague al document
        const isExpanded = userAvatarBtn.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
            closeUserDropdown();
        } else {
            userDropdown.classList.add('active');
            userAvatarBtn.setAttribute('aria-expanded', 'true');
            userDropdown.setAttribute('aria-hidden', 'false');
        }
    }

    function closeUserDropdown() {
        if (!userDropdown) return;
        userDropdown.classList.remove('active');
        userAvatarBtn.setAttribute('aria-expanded', 'false');
        userDropdown.setAttribute('aria-hidden', 'true');
    }

    userAvatarBtn?.addEventListener('click', toggleUserDropdown);

    // Cerrar el dropdown si se hace clic fuera de él
    document.addEventListener('click', (event) => {
        if (userDropdown && !userDropdown.contains(event.target) && event.target !== userAvatarBtn) {
            closeUserDropdown();
        }
    });

    // Cerrar ambos menús con la tecla Escape (Accesibilidad)
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeNavMenu();
            closeUserDropdown();
        }
    });

    // ==========================================
    // 5. BOTÓN CERRAR SESIÓN
    // ==========================================
    logoutBtn?.addEventListener('click', () => {
        const confirmLogout = confirm('¿Estás seguro de que deseas cerrar sesión en Mathy?');

        if (confirmLogout) {
            // Limpiar datos de sesión
            localStorage.removeItem('mathy_user');
            localStorage.removeItem('mathy_token');
            sessionStorage.clear();

            // Redirigir a tu página de inicio de sesión (ajusta el nombre del archivo si es distinto)
            window.location.href = 'login.html';
        }
    });

    // ==========================================
    // 6. INTERACTIVIDAD DE MATERIAS Y MASCOTA MATHY
    // ==========================================
    const mathyTips = [
        '¡Hola! Soy Mathy. Estoy aquí para ayudarte a aprender.',
        '¿Sabías que practicar 15 minutos al día mejora tu agilidad mental?',
        '¡Tú puedes! Elige una materia para ganar puntos en el ranking.',
        'Si te equivocas en un ejercicio, no pasa nada: es parte de aprender.'
    ];

    // Cambiar consejo de Mathy al hacer clic en su tarjeta
    mascotCard?.addEventListener('click', () => {
        if (!mascotMessage) return;
        const randomTip = mathyTips[Math.floor(Math.random() * mathyTips.length)];
        mascotMessage.textContent = randomTip;
    });

    // Interacción al pasar el mouse o hacer clic en cada materia
    subjectCards.forEach(card => {
        const subjectName = card.querySelector('h3')?.textContent.trim();

        // Al pasar el cursor, Mathy reacciona
        card.addEventListener('mouseenter', () => {
            if (mascotMessage && subjectName) {
                mascotMessage.textContent = `¡Excelente elección! ¿Listo para practicar ${subjectName}?`;
            }
        });

        // Al hacer clic, guarda la materia seleccionada y redirige al módulo
        card.addEventListener('click', () => {
            if (subjectName) {
                localStorage.setItem('selected_subject', subjectName);
                // Puedes cambiar esta ruta hacia la vista de ejercicios/lecciones
                window.location.href = `modulo.html?materia=${encodeURIComponent(subjectName.toLowerCase())}`;
            }
        });
    });

    // Inicializar datos al cargar
    loadUserData();
});