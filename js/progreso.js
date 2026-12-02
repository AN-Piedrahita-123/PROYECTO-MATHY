/* =========================================================
   MATHY - SCRIPT PRINCIPAL DE PROGRESO Y NAVEGACIÓN
========================================================= */

(() => {
    "use strict";

    const STORAGE_KEY = "mathy_user_progress_v1";

    // Estado inicial por defecto (puede reemplazarse con datos de API/BD o localStorage)
    const defaultState = {
        userName: "Usuario",
        xp: 1240,
        activeSubject: "Álgebra",
        moduleProgress: 50, // 0 a 100
        accuracies: {
            "Aritmética": 96,
            "Álgebra": 78,
            "Geometría": 90,
            "Cálculo": 85
        }
    };

    // Referencias del DOM
    const dom = {
        hamburgerBtn: document.getElementById("hamburger-button"),
        closeMenuBtn: document.getElementById("close-menu-button"),
        navMenu: document.getElementById("navigation-menu"),
        menuOverlay: document.getElementById("menu-overlay"),
        navLinks: Array.from(document.querySelectorAll(".navigation-link")),

        userAvatarBtn: document.getElementById("user-avatar"),
        userDropdown: document.getElementById("user-dropdown"),
        userNameDropdown: document.getElementById("user-name-dropdown"),
        logoutBtn: document.getElementById("logout-button"),

        xpValue: document.getElementById("xp-value"),
        welcomeTitle: document.getElementById("welcome-title"),
        chartItems: Array.from(document.querySelectorAll(".chart-item")),
        strongestSubjectText: document.getElementById("strongest-subject-text"),

        currentProgressTitle: document.getElementById("current-progress-title"),
        currentProgressBar: document.getElementById("current-progress-bar"),
        progressTrack: document.querySelector(".progress-track"),
        practiceBtn: document.getElementById("practice-button"),
        continueBtn: document.getElementById("continue-button")
    };

    let state = loadState();

    /* -------------------------
       PERSISTENCIA LOCAL
    ------------------------- */
    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return structuredClone(defaultState);
            const parsed = JSON.parse(raw);
            return {
                ...structuredClone(defaultState),
                ...parsed,
                accuracies: {
                    ...defaultState.accuracies,
                    ...(parsed.accuracies || {})
                }
            };
        } catch {
            return structuredClone(defaultState);
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // Ignorar si localStorage no está disponible
        }
    }

    /* -------------------------
       MENÚ LATERAL (DRAWER)
    ------------------------- */
    function setDrawerOpen(isOpen) {
        if (!dom.navMenu || !dom.hamburgerBtn) return;

        dom.navMenu.classList.toggle("is-open", isOpen);
        dom.navMenu.setAttribute("aria-hidden", String(!isOpen));
        dom.navMenu.inert = !isOpen;
        dom.hamburgerBtn.setAttribute("aria-expanded", String(isOpen));

        if (dom.menuOverlay) {
            dom.menuOverlay.hidden = !isOpen;
            dom.menuOverlay.classList.toggle("is-visible", isOpen);
        }

        if (isOpen) {
            setUserDropdownOpen(false);
            dom.closeMenuBtn?.focus();
        } else {
            dom.hamburgerBtn.focus();
        }
    }

    /* -------------------------
       MENÚ DE USUARIO (DROPDOWN)
    ------------------------- */
    function setUserDropdownOpen(isOpen) {
        if (!dom.userDropdown || !dom.userAvatarBtn) return;

        dom.userDropdown.classList.toggle("is-open", isOpen);
        dom.userDropdown.setAttribute("aria-hidden", String(!isOpen));
        dom.userDropdown.inert = !isOpen;
        dom.userAvatarBtn.setAttribute("aria-expanded", String(isOpen));
    }

    /* -------------------------
       CÁLCULOS Y RENDERIZADO
    ------------------------- */
    function formatXp(xp) {
        return `${Number(xp || 0).toLocaleString("es-CO")} XP`;
    }

    function clampPercent(value) {
        const num = Number(value);
        if (Number.isNaN(num)) return 0;
        return Math.max(0, Math.min(100, Math.round(num)));
    }

    function getStrongestSubject(accuracies) {
        let bestSubject = null;
        let bestScore = -1;

        for (const [subject, rawScore] of Object.entries(accuracies)) {
            const score = clampPercent(rawScore);
            if (score > bestScore) {
                bestScore = score;
                bestSubject = subject;
            }
        }

        return bestSubject ? { subject: bestSubject, score: bestScore } : null;
    }

    function renderDashboard() {
        const cleanName = (state.userName || "Usuario").trim();
        const initial = cleanName.charAt(0).toUpperCase() || "U";

        if (dom.userAvatarBtn) {
            dom.userAvatarBtn.textContent = initial;
        }
        if (dom.userNameDropdown) {
            dom.userNameDropdown.textContent = `Hola, ${cleanName}`;
        }
        if (dom.welcomeTitle) {
            dom.welcomeTitle.textContent = `¡Hola, ${cleanName}! Aquí tienes tu progreso en tu aprendizaje.`;
        }
        if (dom.xpValue) {
            dom.xpValue.textContent = formatXp(state.xp);
        }

        // Actualizar barras de precisión por materia
        dom.chartItems.forEach((item) => {
            const subject = item.dataset.subject || item.querySelector(".chart-label")?.textContent?.trim();
            if (!subject || !(subject in state.accuracies)) return;

            const pct = clampPercent(state.accuracies[subject]);
            const pctLabel = item.querySelector(".chart-percentage");
            const barEl = item.querySelector(".chart-bar");

            if (pctLabel) pctLabel.textContent = `${pct}%`;
            if (barEl) barEl.style.setProperty("--bar-height", `${pct}%`);
        });

        // Actualizar materia más fuerte
        const strongest = getStrongestSubject(state.accuracies);
        if (strongest && dom.strongestSubjectText) {
            dom.strongestSubjectText.textContent = `${strongest.subject} (${strongest.score}% precisión)`;
        }

        // Actualizar barra de progreso del módulo activo
        const modulePct = clampPercent(state.moduleProgress);
        if (dom.currentProgressTitle) {
            dom.currentProgressTitle.textContent = `${state.activeSubject} ${modulePct}% / 100%`;
        }
        if (dom.currentProgressBar) {
            dom.currentProgressBar.style.width = `${modulePct}%`;
        }
        if (dom.progressTrack) {
            dom.progressTrack.setAttribute("aria-label", `Progreso en ${state.activeSubject}`);
            dom.progressTrack.setAttribute("aria-valuenow", String(modulePct));
        }
    }

    /* -------------------------
       EVENTOS
    ------------------------- */
    function bindEvents() {
        dom.hamburgerBtn?.addEventListener("click", () => {
            const expanded = dom.hamburgerBtn.getAttribute("aria-expanded") === "true";
            setDrawerOpen(!expanded);
        });

        dom.closeMenuBtn?.addEventListener("click", () => setDrawerOpen(false));
        dom.menuOverlay?.addEventListener("click", () => setDrawerOpen(false));

        dom.navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                dom.navLinks.forEach((l) => l.classList.remove("active"));
                link.classList.add("active");
                setDrawerOpen(false);
            });
        });

        dom.userAvatarBtn?.addEventListener("click", (event) => {
            event.stopPropagation();
            const expanded = dom.userAvatarBtn.getAttribute("aria-expanded") === "true";
            setUserDropdownOpen(!expanded);
        });

        document.addEventListener("click", (event) => {
            if (
                dom.userDropdown &&
                dom.userDropdown.classList.contains("is-open") &&
                !dom.userDropdown.contains(event.target) &&
                !dom.userAvatarBtn?.contains(event.target)
            ) {
                setUserDropdownOpen(false);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                setDrawerOpen(false);
                setUserDropdownOpen(false);
            }
        });

        dom.logoutBtn?.addEventListener("click", () => {
            setUserDropdownOpen(false);
            // Conecta aquí tu endpoint o redirección de cierre de sesión si aplica
            console.info("Sesión cerrada en la interfaz de Mathy.");
        });
    }

    /* -------------------------
       API PÚBLICA PARA INTEGRACIÓN
    ------------------------- */
    window.MathyProgress = {
        setData(partialData) {
            state = {
                ...state,
                ...partialData,
                accuracies: {
                    ...state.accuracies,
                    ...(partialData?.accuracies || {})
                }
            };
            saveState();
            renderDashboard();
        },
        registrarPractica({ materia, xpGanado = 50, nuevaPrecision, avanceModulo }) {
            state.xp = Number(state.xp || 0) + Number(xpGanado || 0);

            if (materia) {
                state.activeSubject = materia;
                if (typeof nuevaPrecision === "number") {
                    state.accuracies[materia] = clampPercent(nuevaPrecision);
                }
            }

            if (typeof avanceModulo === "number") {
                state.moduleProgress = clampPercent(avanceModulo);
            }

            saveState();
            renderDashboard();
        },
        resetear() {
            state = structuredClone(defaultState);
            saveState();
            renderDashboard();
        }
    };

    /* -------------------------
       INICIALIZACIÓN
    ------------------------- */
    bindEvents();
    renderDashboard();
})();