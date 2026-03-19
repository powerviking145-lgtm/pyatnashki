// timer.js -- Таймер: старт, стоп, форматирование MM:SS

export class Timer {
    constructor(displayElement) {
        this.displayEl = displayElement;
        this.startTimestamp = 0;
        this.elapsed = 0; // секунды (целые)
        this.running = false;
        this.rafId = null;
    }

    /** Запустить таймер */
    start() {
        if (this.running) return;
        this.running = true;
        this.startTimestamp = performance.now();
        this.tick();
    }

    /** Остановить таймер */
    stop() {
        this.running = false;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    /** Сбросить таймер */
    reset() {
        this.stop();
        this.elapsed = 0;
        this.render(0);
    }

    /** Основной цикл обновления через requestAnimationFrame */
    tick() {
        if (!this.running) return;

        const now = performance.now();
        const totalSeconds = Math.floor((now - this.startTimestamp) / 1000);

        if (totalSeconds !== this.elapsed) {
            this.elapsed = totalSeconds;
            this.render(this.elapsed);
        }

        this.rafId = requestAnimationFrame(() => this.tick());
    }

    /** Отрисовка таймера в формате MM:SS */
    render(totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        this.displayEl.textContent = formatted;
    }

    /** Получить прошедшие секунды */
    getElapsedSeconds() {
        return this.elapsed;
    }

    /** Получить форматированное время */
    getFormatted() {
        const minutes = Math.floor(this.elapsed / 60);
        const seconds = this.elapsed % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
}
