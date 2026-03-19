// sound.js -- Web Audio API: клик, ошибка, победа

import { SOUNDS } from './config.js';

export class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.initialized = false;
    }

    /** Инициализация AudioContext (вызывать по первому тачу) */
    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API не поддерживается:', e);
        }
    }

    /** Включить/выключить звук */
    setEnabled(value) {
        this.enabled = value;
    }

    /** Проиграть одну ноту */
    playNote(frequency, duration, type = 'sine', startTime = 0) {
        if (!this.enabled || !this.ctx) return;

        // Возобновить контекст если он приостановлен
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        const oscillator = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.ctx.currentTime + startTime);

        gainNode.gain.setValueAtTime(0.15, this.ctx.currentTime + startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        oscillator.start(this.ctx.currentTime + startTime);
        oscillator.stop(this.ctx.currentTime + startTime + duration + 0.05);
    }

    /** Звук хода (клик) */
    playMove() {
        const s = SOUNDS.move;
        this.playNote(s.frequency, s.duration, s.type);
    }

    /** Звук ошибки (бамп) */
    playError() {
        const s = SOUNDS.error;
        this.playNote(s.frequency, s.duration, s.type);
    }

    /** Мелодия победы (5 нот вверх) */
    playWin() {
        if (!this.enabled || !this.ctx) return;

        SOUNDS.win.forEach((note, i) => {
            this.playNote(note.frequency, note.duration, note.type, i * 0.12);
        });
    }
}
