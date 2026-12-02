document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. REFERENCIAS AL DOM Y CLAVES DE ESTADO
    // ==========================================
    const STORAGE_KEYS = {
        initialMode: 'mathy_onboarding_initial_mode',
        onboardingCompleted: 'mathy_onboarding_completed',
        step3Completed: 'mathy_step_nivel_inicial_done'
    };

    const ROUTES = {
        quickTest: 'test-diagnostico.html',
        startFromZero: 'index.html'
    };

    const quickTestCard = document.querySelector('.initial-option.quick-test');
    const startZeroCard = document.querySelector('.initial-option.start-from-zero');

    const quickTestBtn = document.querySelector('.btn-quick-test');
    const startZeroBtn = document.querySelector('.btn-start-from-zero');

    const stepItems = document.querySelectorAll('.test-steps .test-step');
    const progressDots = document.querySelectorAll('.test-progress .progress-indicator');

    let selectedMode = localStorage.getItem(STORAGE_KEYS.initialMode) || null;
    let isNavigating = false;

    // ==========================================
    // 2. ACCESIBILIDAD Y ESTADO VISUAL
    // ==========================================
    function initAccessibilityAttributes() {
        [quickTestCard, startZeroCard].forEach((card) => {
            if (!card) return;
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('aria-pressed', 'false');
        });

        if (quickTestBtn) quickTestBtn.setAttribute('aria-pressed', 'false');
        if (startZeroBtn) startZeroBtn.setAttribute('aria-pressed', 'false');
    }

    function highlightSelection(mode) {
        const isQuick = mode === 'quick-test';
        const isZero = mode === 'from-zero';

        quickTestCard?.classList.toggle('selected', isQuick);
        startZeroCard?.classList.toggle('selected', isZero);

        quickTestCard?.setAttribute('aria-pressed', String(isQuick));
        startZeroCard?.setAttribute('aria-pressed', String(isZero));

        quickTestBtn?.classList.toggle('active', isQuick);
        startZeroBtn?.classList.toggle('active', isZero);

        quickTestBtn?.setAttribute('aria-pressed', String(isQuick));
        startZeroBtn?.setAttribute('aria-pressed', String(isZero));
    }

    function markStepThreeCompletedUI() {
        // Marca el paso 3 como completado visualmente al confirmar la decisión
        const step3 = stepItems[2];
        if (step3) {
            step3.classList.remove('active');
            step3.classList.add('completed');
            step3.removeAttribute('aria-current');

            const badge = step3.querySelector('.step-number');
            if (badge) {
                badge.textContent = '✓';
                badge.setAttribute('aria-label', 'Completado');
            }
        }

        const dot3 = progressDots[2];
        if (dot3) {
            dot3.classList.remove('active');
            dot3.classList.add('completed');
        }
    }

    // ==========================================
    // 3. GUARDADO Y NAVEGACIÓN
    // ==========================================
    function saveInitialChoice(mode) {
        selectedMode = mode;
        localStorage.setItem(STORAGE_KEYS.initialMode, mode);
        localStorage.setItem(STORAGE_KEYS.step3Completed, 'true');
        localStorage.setItem(STORAGE_KEYS.onboardingCompleted, 'true');
    }

    function setLoadingState(mode) {
        isNavigating = true;

        if (quickTestBtn) quickTestBtn.disabled = true;
        if (startZeroBtn) startZeroBtn.disabled = true;

        if (mode === 'quick-test' && quickTestBtn) {
            quickTestBtn.textContent = 'Preparando test...';
        } else if (mode === 'from-zero' && startZeroBtn) {
            startZeroBtn.textContent = 'Cargando inicio...';
        }
    }

    function handleSelectMode(mode, shouldNavigate = false) {
        if (isNavigating || !mode) return;

        saveInitialChoice(mode);
        highlightSelection(mode);

        if (shouldNavigate) {
            markStepThreeCompletedUI();
            setLoadingState(mode);

            const targetUrl = mode === 'quick-test'
                ? ROUTES.quickTest
                : ROUTES.startFromZero;

            window.setTimeout(() => {
                window.location.href = targetUrl;
            }, 180);
        }
    }

    // ==========================================
    // 4. EVENTOS DE INTERACCIÓN
    // ==========================================
    // Clic en tarjetas: resalta la opción elegida
    quickTestCard?.addEventListener('click', () => {
        handleSelectMode('quick-test', false);
    });

    startZeroCard?.addEventListener('click', () => {
        handleSelectMode('from-zero', false);
    });

    // Teclado (Enter / Espacio) en las tarjetas
    [
        { el: quickTestCard, mode: 'quick-test' },
        { el: startZeroCard, mode: 'from-zero' }
    ].forEach(({ el, mode }) => {
        el?.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleSelectMode(mode, true);
            }
        });
    });

    // Botones principales de decisión: guardan y avanzan
    quickTestBtn?.addEventListener('click', () => {
        handleSelectMode('quick-test', true);
    });

    startZeroBtn?.addEventListener('click', () => {
        handleSelectMode('from-zero', true);
    });

    // ==========================================
    // 5. INICIALIZACIÓN
    // ==========================================
    initAccessibilityAttributes();

    // Si el usuario ya había elegido una opción antes, la resalta visualmente
    if (selectedMode === 'quick-test' || selectedMode === 'from-zero') {
        highlightSelection(selectedMode);
    }
});