// storage.js -- localStorage: рекорд, настройки звука

import { STORAGE_KEYS } from './config.js';

export class Storage {
    /** Получить лучший результат (количество ходов) */
    getBestMoves() {
        const val = localStorage.getItem(STORAGE_KEYS.bestMoves);
        return val !== null ? Number(val) : null;
    }

    /** Сохранить лучший результат если текущий лучше */
    saveBestMoves(moves) {
        const current = this.getBestMoves();
        if (current === null || moves < current) {
            localStorage.setItem(STORAGE_KEYS.bestMoves, String(moves));
            return true; // Новый рекорд
        }
        return false;
    }

    /** Получить настройку звука */
    getSoundEnabled() {
        const val = localStorage.getItem(STORAGE_KEYS.soundEnabled);
        // По умолчанию звук включён
        return val === null ? true : val === 'true';
    }

    /** Сохранить настройку звука */
    setSoundEnabled(enabled) {
        localStorage.setItem(STORAGE_KEYS.soundEnabled, String(enabled));
    }
}
