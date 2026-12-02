document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. REFERENCIAS AL DOM Y CONFIGURACIÓN
    // ==========================================
    const STORAGE_KEY = 'mathy_progress_matematicas_operaciones_basicas';

    const LESSONS_CONFIG = [
        { id: 'basic -operations', order: 1, title: 'Operaciones básicas' },
        { id: 'properties', order: 2, title: 'Propiedades de las operaciones' },
        { id: 'fractions', order: 3, title: 'Fraccionarios' },
        { id: 'decimals', order: 4, title: 'Decimales' }
    ];
    

    const backBtn = document.getElementById('back-button');
    const progressPercentageEl = document.getElementById('progress-percentage');
    const progressBarEl = document.getElementById('progress-bar');
    const progressFillEl = document.getElementById('progress-fill');

    const evaluationCard = document.getElementById('final-evaluation');
    const evaluationBtn = document.getElementById('evaluation-button');
    const evaluationBtnText = document.getElementById('evaluation-button-text');

    // ==========================================
    // 2. GESTIÓN DE ESTADO EN LOCALSTORAGE
    // ==========================================
    function getDefaultState() {
        return {
            completedLessons: [] // Array con los data-lesson-id completados en orden
        };
    }

    function loadProgressState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return getDefaultState();

            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed.completedLessons)) {
                return getDefaultState();
            }

            // Filtra solo IDs válidos y conserva el orden del módulo
            const validIds = LESSONS_CONFIG.map(item => item.id);
            const orderedCompleted = validIds.filter(id => parsed.completedLessons.includes(id));

            return { completedLessons: orderedCompleted };
        } catch (error) {
            console.warn('No se pudo leer el progreso del módulo:', error);
            return getDefaultState();
        }
    }

    function saveProgressState(state) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function getLessonStatus(lessonId, index, completedLessons) {
        if (completedLessons.includes(lessonId)) {
            return 'completed';
        }
        if (index === 0) {
            return 'available';
        }
        const previousLessonId = LESSONS_CONFIG[index - 1].id;
        return completedLessons.includes(previousLessonId) ? 'available' : 'locked';
    }

    // ==========================================
    // 3. RENDERIZADO DE LECCIONES Y PROGRESO
    // ==========================================
    function renderLessons(state) {
        const { completedLessons } = state;

        LESSONS_CONFIG.forEach((lesson, index) => {
            const card = document.getElementById(`lesson-${lesson.id}`);
            if (!card) return;

            const status = getLessonStatus(lesson.id, index, completedLessons);
            card.dataset.status = status;

            card.classList.remove(
                'lesson-card--available',
                'lesson-card--locked',
                'lesson-card--completed'
            );
            card.classList.add(`lesson-card--${status}`);

            const starIcon = card.querySelector('.star-icon');
            const actionElement = card.querySelector('.lesson-button');

            if (status === 'completed') {
                card.setAttribute('aria-disabled', 'false');
                if (starIcon) starIcon.textContent = '★';

                if (actionElement) {
                    const btn = ensureActionButton(actionElement, lesson.id, 'Repasar');
                    btn.classList.remove('lesson-button--locked');
                    btn.classList.add('lesson-button--completed');
                    btn.disabled = false;
                }
            } else if (status === 'available') {
                card.setAttribute('aria-disabled', 'false');
                if (starIcon) starIcon.textContent = '☆';

                if (actionElement) {
                    const btn = ensureActionButton(actionElement, lesson.id, 'Comenzar');
                    btn.classList.remove('lesson-button--locked', 'lesson-button--completed');
                    btn.disabled = false;
                }
            } else {
                card.setAttribute('aria-disabled', 'true');
                if (starIcon) starIcon.textContent = '☆';

                if (actionElement) {
                    const lockedDiv = ensureLockedElement(actionElement);
                    lockedDiv.classList.add('lesson-button--locked');
                    lockedDiv.classList.remove('lesson-button--completed');
                }
            }
        });
    }

    // Convierte un <div> bloqueado en <button> interactivo cuando la lección se desbloquea
    function ensureActionButton(currentEl, lessonId, labelText) {
        if (currentEl.tagName === 'BUTTON') {
            currentEl.dataset.action = 'start-lesson';
            currentEl.dataset.lessonId = lessonId;
            currentEl.innerHTML = `${labelText} <span aria-hidden="true">➜</span>`;
            return currentEl;
        }

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'lesson-button';
        button.id = `start-${lessonId}`;
        button.dataset.action = 'start-lesson';
        button.dataset.lessonId = lessonId;
        button.innerHTML = `${labelText} <span aria-hidden="true">➜</span>`;
        currentEl.replaceWith(button);
        return button;
    }

    // Restaura el bloque bloqueado si se reinicia el progreso
    function ensureLockedElement(currentEl) {
        if (currentEl.tagName === 'DIV') {
            currentEl.innerHTML = 'Bloqueado <span class="lock-icon" aria-hidden="true">♙</span>';
            return currentEl;
        }

        const div = document.createElement('div');
        div.className = 'lesson-button lesson-button--locked';
        div.innerHTML = 'Bloqueado <span class="lock-icon" aria-hidden="true">♙</span>';
        currentEl.replaceWith(div);
        return div;
    }

    function updateProgressBar(completedCount) {
        const total = LESSONS_CONFIG.length;
        const percentage = Math.round((completedCount / total) * 100);

        if (progressPercentageEl) {
            progressPercentageEl.textContent = `${percentage}%`;
        }
        if (progressFillEl) {
            progressFillEl.style.width = `${percentage}%`;
        }
        if (progressBarEl) {
            progressBarEl.setAttribute('aria-valuenow', String(percentage));
        }
    }

    function updateEvaluationState(completedCount) {
        const total = LESSONS_CONFIG.length;
        const allCompleted = completedCount === total;
        const remaining = total - completedCount;

        if (!evaluationCard || !evaluationBtn || !evaluationBtnText) return;

        if (allCompleted) {
            evaluationCard.dataset.status = 'available';
            evaluationCard.setAttribute('aria-disabled', 'false');
            evaluationCard.classList.add('evaluation-card--unlocked');

            evaluationBtn.disabled = false;
            evaluationBtn.classList.add('evaluation-button--unlocked');
            evaluationBtnText.textContent = 'Iniciar evaluación';

            const lockSymbol = evaluationBtn.querySelector('span[aria-hidden="true"]');
            if (lockSymbol) lockSymbol.textContent = '➜';
        } else {
            evaluationCard.dataset.status = 'locked';
            evaluationCard.setAttribute('aria-disabled', 'true');
            evaluationCard.classList.remove('evaluation-card--unlocked');

            evaluationBtn.disabled = true;
            evaluationBtn.classList.remove('evaluation-button--unlocked');
            evaluationBtnText.textContent =
                remaining === 1
                    ? 'Completa la última lección'
                    : `Completa las ${total} lecciones`;

            const lockSymbol = evaluationBtn.querySelector('span[aria-hidden="true"]');
            if (lockSymbol) lockSymbol.textContent = '🔒';
        }
    }

    function refreshModuleUI() {
        const state = loadProgressState();
        const completedCount = state.completedLessons.length;

        renderLessons(state);
        updateProgressBar(completedCount);
        updateEvaluationState(completedCount);
    }

    // ==========================================
    // 4. EVENTOS DE NAVEGACIÓN Y ACCIONES
    // ==========================================
    backBtn?.addEventListener('click', () => {
        // Ajusta la ruta a tu página principal si tiene otro nombre
        window.location.href = 'index.html';
    });

    // Delegación de eventos para iniciar lecciones o avisar si está bloqueada
    document.addEventListener('click', (event) => {
        const startBtn = event.target.closest('[data-action="start-lesson"]');
        if (startBtn && !startBtn.disabled) {
            const lessonId = startBtn.dataset.lessonId;
            if (!lessonId) return;

            localStorage.setItem('mathy_current_lesson', lessonId);
            window.location.href = `leccion.html?modulo=operaciones-basicas&leccion=${encodeURIComponent(lessonId)}`;
            return;
        }

        const lockedCard = event.target.closest('.lesson-card--locked');
        if (lockedCard) {
            const order = Number(lockedCard.dataset.lessonOrder) || 2;
            const prevTitle = LESSONS_CONFIG[order - 2]?.title || 'la lección anterior';
            alert(`Completa primero "${prevTitle}" para desbloquear esta lección.`);
        }
    });

    evaluationBtn?.addEventListener('click', () => {
        if (evaluationBtn.disabled) return;
        localStorage.setItem('mathy_current_evaluation', 'matematicas-operaciones-basicas');
        window.location.href = 'evaluacion.html?modulo=operaciones-basicas';
    });

    // ==========================================
    // 5. UTILIDAD PARA PRUEBAS / INTEGRACIÓN
    // ==========================================
    // Permite marcar lecciones completadas desde otra vista o consola:
    // MathyModule.completeLesson('basic-operations')
    window.MathyModule = {
        completeLesson(lessonId) {
            const isValid = LESSONS_CONFIG.some(item => item.id === lessonId);
            if (!isValid) return;

            const state = loadProgressState();
            if (!state.completedLessons.includes(lessonId)) {
                state.completedLessons.push(lessonId);
                saveProgressState(state);
                refreshModuleUI();
            }
        },
        resetProgress() {
            localStorage.removeItem(STORAGE_KEY);
            refreshModuleUI();
        }
    };

    // Inicialización al cargar la página
    refreshModuleUI();
});