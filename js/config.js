// config.js -- Все константы игры "Пятнашки"

// Размеры поля
export const GRID_SIZE = 4;
export const TILE_COUNT = GRID_SIZE * GRID_SIZE; // 16
export const TILE_GAP = 6; // px, зазор между плитками
export const BOARD_PADDING = 6; // px, отступ внутри поля

// Решённое состояние поля
export const SOLVED_STATE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];

// Количество случайных ходов при перемешивании
export const SHUFFLE_MOVES = 300;

// Свайп
export const SWIPE_THRESHOLD = 20; // px, минимальная длина свайпа

// Анимации (ms)
export const TILE_TRANSITION_MS = 150;
export const SHAKE_DURATION_MS = 200;
export const WIN_OVERLAY_DELAY_MS = 200;
export const WIN_FADE_IN_MS = 300;
export const WIN_BUTTONS_DELAY_MS = 500;
export const WIN_TILE_BOUNCE_DELAY_MS = 50;
export const NEW_GAME_SCATTER_MS = 200;
export const NEW_GAME_GATHER_MS = 300;

// Вибрация (ms)
export const VIBRATE_MOVE = 20;
export const VIBRATE_WIN = [100, 50, 100, 50, 200];
export const VIBRATE_BUTTON = 50;

// Цвета плиток по номерам
export const TILE_COLORS = {
    1: '#f7f7f7', 2: '#f7f7f7', 3: '#f7f7f7', 4: '#f7f7f7',
    5: '#d9ebbf', 6: '#d9ebbf', 7: '#d9ebbf', 8: '#d9ebbf',
    9: '#b6dc79', 10: '#b6dc79', 11: '#b6dc79', 12: '#b6dc79',
    13: '#cfe0d6', 14: '#cfe0d6', 15: '#cfe0d6'
};

// Фон плитки
export const TILE_BG = '#166a39';

// Цвета темы
export const THEME = {
    bg: '#0f3f2a',
    boardBg: '#145734',
    boardBorder: 'rgba(207, 224, 213, 0.25)',
    correctGlow: 'rgba(182, 220, 121, 0.5)',
    gradientStart: '#6bc04b',
    gradientEnd: '#166a39',
    textPrimary: '#f7f7f7',
    textSecondary: '#cfe0d6',
    buttonDark: '#2f8f4f',
    rewardGold: '#d9ebbf'
};

// Награды за ходы
export const MOVE_REWARDS = [
    { maxMoves: 20, reward: 100 },
    { maxMoves: 50, reward: 50 },
    { maxMoves: 100, reward: 25 },
    { maxMoves: 200, reward: 10 },
    { maxMoves: Infinity, reward: 5 }
];

// Бонус за время (секунды)
export const TIME_BONUSES = [
    { maxSeconds: 60, bonus: 20 },
    { maxSeconds: 180, bonus: 10 },
    { maxSeconds: 300, bonus: 5 },
    { maxSeconds: Infinity, bonus: 0 }
];

// API
export const API_URL = 'https://api.example.com';
export const API_KEY = 'YOUR_API_KEY';
export const API_TIMEOUT = 10000; // 10 секунд

// Звуки (Web Audio API)
export const SOUNDS = {
    move: { frequency: 500, duration: 0.05, type: 'sine' },
    error: { frequency: 200, duration: 0.08, type: 'triangle' },
    win: [
        { frequency: 523.25, duration: 0.1, type: 'sine' },  // C5
        { frequency: 659.25, duration: 0.1, type: 'sine' },  // E5
        { frequency: 783.99, duration: 0.1, type: 'sine' },  // G5
        { frequency: 1046.50, duration: 0.1, type: 'sine' }, // C6
        { frequency: 1318.51, duration: 0.1, type: 'sine' }  // E6
    ]
};

// localStorage ключи
export const STORAGE_KEYS = {
    bestMoves: 'puzzle15_best_moves',
    soundEnabled: 'puzzle15_sound_enabled'
};

// Конфетти
export const CONFETTI_COUNT = 40;
export const CONFETTI_COLORS = ['#166a39', '#6bc04b', '#b6dc79', '#cfe0d6', '#d9ebbf', '#f7f7f7'];
