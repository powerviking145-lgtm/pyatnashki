// input.js -- Тач-ввод: тап, свайп, запрет зума, вибрация

import { SWIPE_THRESHOLD, VIBRATE_MOVE, VIBRATE_WIN, VIBRATE_BUTTON } from './config.js';

export class InputHandler {
    constructor(boardElement, callbacks) {
        this.boardEl = boardElement;
        this.callbacks = callbacks; // { onTap(tileValue), onSwipe(direction) }
        this.startX = 0;
        this.startY = 0;
        this.startTime = 0;
        this.enabled = true;

        this.init();
    }

    init() {
        // Запретить зум и pull-to-refresh на всём документе
        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 1) e.preventDefault();
        }, { passive: false });

        // Запретить контекстное меню при long-press
        document.addEventListener('contextmenu', (e) => e.preventDefault());

        // Обработчики тач-событий на поле
        this.boardEl.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: false });
        this.boardEl.addEventListener('touchend', (e) => this.onTouchEnd(e), { passive: false });
        this.boardEl.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    }

    onTouchStart(e) {
        if (!this.enabled) return;
        e.preventDefault();

        const touch = e.touches[0];
        this.startX = touch.clientX;
        this.startY = touch.clientY;
        this.startTime = Date.now();
        this.startTarget = e.target;
    }

    onTouchEnd(e) {
        if (!this.enabled) return;
        e.preventDefault();

        const touch = e.changedTouches[0];
        const dx = touch.clientX - this.startX;
        const dy = touch.clientY - this.startY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < SWIPE_THRESHOLD) {
            // Это тап — определяем плитку по начальной точке касания
            if (this.callbacks.onTap) {
                this.callbacks.onTap(this.startTarget);
            }
        } else {
            // Это свайп — определяем направление
            const direction = this.getSwipeDirection(dx, dy);
            if (this.callbacks.onSwipe) {
                this.callbacks.onSwipe(direction);
            }
        }
    }

    /** Определить направление свайпа */
    getSwipeDirection(dx, dy) {
        if (Math.abs(dx) > Math.abs(dy)) {
            return dx > 0 ? 'right' : 'left';
        } else {
            return dy > 0 ? 'down' : 'up';
        }
    }

    /** Вибрация при ходе */
    vibrateMove() {
        if (navigator.vibrate) navigator.vibrate(VIBRATE_MOVE);
    }

    /** Вибрация при победе */
    vibrateWin() {
        if (navigator.vibrate) navigator.vibrate(VIBRATE_WIN);
    }

    /** Вибрация при нажатии кнопки */
    vibrateButton() {
        if (navigator.vibrate) navigator.vibrate(VIBRATE_BUTTON);
    }

    /** Включить/выключить ввод */
    setEnabled(value) {
        this.enabled = value;
    }
}
