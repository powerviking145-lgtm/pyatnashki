// particles.js -- Конфетти при победе

import { CONFETTI_COUNT, CONFETTI_COLORS } from './config.js';

export class Particles {
    constructor(container) {
        this.container = container;
    }

    /** Запустить конфетти-эффект */
    launch() {
        // Очистить предыдущие
        this.clear();

        for (let i = 0; i < CONFETTI_COUNT; i++) {
            const piece = document.createElement('div');
            piece.classList.add('confetti-piece');

            // Случайный цвет
            const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
            piece.style.backgroundColor = color;

            // Случайная горизонтальная позиция
            piece.style.left = `${Math.random() * 100}%`;

            // Случайные параметры анимации через CSS-переменные
            const fallDuration = 1.5 + Math.random() * 2; // 1.5-3.5 секунд
            piece.style.setProperty('--fall-duration', `${fallDuration}s`);
            piece.style.setProperty('--rotation', `${Math.random() * 360}deg`);
            piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 100}px`);

            // Случайная задержка старта
            piece.style.animationDelay = `${Math.random() * 0.5}s`;

            // Случайный размер
            const size = 6 + Math.random() * 6;
            piece.style.width = `${size}px`;
            piece.style.height = `${size}px`;
            piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';

            this.container.appendChild(piece);
        }

        // Удалить конфетти через 4 секунды
        setTimeout(() => this.clear(), 4000);
    }

    /** Очистить конфетти */
    clear() {
        this.container.innerHTML = '';
    }
}
