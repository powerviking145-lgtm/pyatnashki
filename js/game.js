// game.js -- Главный файл: связывает все модули, управляет состоянием игры

import { WIN_OVERLAY_DELAY_MS, WIN_TILE_BOUNCE_DELAY_MS } from './config.js';
import { Board } from './board.js';
import { TileRenderer } from './tile.js';
import { InputHandler } from './input.js';
import { Timer } from './timer.js';
import { SoundManager } from './sound.js';
import { Storage } from './storage.js';
import { Particles } from './particles.js';
import { calculateReward, sendReward } from './api.js';
import { UI } from './ui.js';

class Game {
    constructor() {
        this.ui = new UI();
        this.board = new Board();
        this.tileRenderer = new TileRenderer(this.ui.boardEl);
        this.timer = new Timer(this.ui.timerEl);
        this.sound = new SoundManager();
        this.storage = new Storage();
        this.particles = new Particles(this.ui.confettiContainer);

        this.moves = 0;
        this.gameStarted = false; // Таймер стартует с первого хода
        this.gameOver = false;
        this.currentReward = 0;

        this.input = new InputHandler(this.ui.boardEl, {
            onTap: (targetEl) => this.handleTap(targetEl),
            onSwipe: (direction) => this.handleSwipe(direction)
        });

        this.initUI();
        this.startNewGame();
    }

    /** Инициализация интерфейса и обработчиков */
    initUI() {
        // Кнопка "Новая игра"
        this.ui.btnNewGame.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.input.vibrateButton();
            this.onNewGame();
        });
        // Fallback для ПК
        this.ui.btnNewGame.addEventListener('click', (e) => {
            e.preventDefault();
            this.onNewGame();
        });

        // Кнопка "Ещё раз" в оверлее
        this.ui.btnRestart.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.input.vibrateButton();
            this.onNewGame();
        });
        this.ui.btnRestart.addEventListener('click', (e) => {
            e.preventDefault();
            this.onNewGame();
        });

        // Кнопка "Забрать"
        this.ui.btnClaim.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.input.vibrateButton();
            this.onClaim();
        });
        this.ui.btnClaim.addEventListener('click', (e) => {
            e.preventDefault();
            this.onClaim();
        });

        // Кнопка звука
        this.ui.btnSound.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.toggleSound();
        });
        this.ui.btnSound.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleSound();
        });

        // Загрузить настройки звука
        const soundEnabled = this.storage.getSoundEnabled();
        this.sound.setEnabled(soundEnabled);
        this.ui.updateSoundIcon(soundEnabled);

        // Обновить рекорд
        this.ui.updateRecord(this.storage.getBestMoves());

        // Инициализация звука по первому тачу
        const initAudio = () => {
            this.sound.init();
            document.removeEventListener('touchstart', initAudio);
            document.removeEventListener('click', initAudio);
        };
        document.addEventListener('touchstart', initAudio, { once: true });
        document.addEventListener('click', initAudio, { once: true });

        // Пересчёт размеров при ресайзе
        window.addEventListener('resize', () => {
            if (!this.gameOver) {
                this.tileRenderer.updatePositions(this.board.cells);
            }
        });
    }

    /** Начать новую игру */
    async startNewGame() {
        this.moves = 0;
        this.gameStarted = false;
        this.gameOver = false;
        this.currentReward = 0;

        this.timer.reset();
        this.ui.updateMoves(0);
        this.ui.hideWinOverlay();
        this.particles.clear();
        this.input.setEnabled(true);

        this.board.shuffle();
        this.tileRenderer.createTiles(this.board.cells);
        this.tileRenderer.updateCorrectHighlights(this.board);
    }

    /** Обработка кнопки "Новая игра" с анимацией */
    async onNewGame() {
        if (this.gameOver) {
            this.ui.hideWinOverlay();
        }

        this.input.setEnabled(false);

        // Анимация разлёта
        await this.tileRenderer.scatterTiles();

        // Сброс состояния
        this.moves = 0;
        this.gameStarted = false;
        this.gameOver = false;
        this.currentReward = 0;
        this.timer.reset();
        this.ui.updateMoves(0);
        this.particles.clear();

        // Перемешивание
        this.board.shuffle();

        // Анимация сбора
        await this.tileRenderer.gatherTiles(this.board.cells);

        this.tileRenderer.updateCorrectHighlights(this.board);
        this.input.setEnabled(true);
    }

    /** Обработка тапа по плитке */
    handleTap(targetEl) {
        if (this.gameOver) return;

        const value = this.tileRenderer.getTileValue(targetEl);
        if (value === null) return;

        const tileIndex = this.board.findTile(value);
        if (tileIndex === -1) return;

        if (this.board.isNeighborOfEmpty(tileIndex)) {
            // Валидный ход
            this.makeMove(tileIndex, value);
        } else {
            // Невалидный — покачивание и звук ошибки
            this.tileRenderer.shakeTile(value);
            this.sound.playError();
        }
    }

    /** Обработка свайпа */
    handleSwipe(direction) {
        if (this.gameOver) return;

        const movedIndex = this.board.moveBySwipe(direction);
        if (movedIndex >= 0) {
            // Ход выполнен в board.moveBySwipe, обновляем UI
            this.onMoveSuccess();
        } else {
            this.sound.playError();
        }
    }

    /** Выполнить ход (для тапа) */
    makeMove(tileIndex, value) {
        const success = this.board.moveTile(tileIndex);
        if (!success) return;
        this.onMoveSuccess();
    }

    /** Общая логика после успешного хода */
    onMoveSuccess() {
        // Запустить таймер с первого хода
        if (!this.gameStarted) {
            this.gameStarted = true;
            this.timer.start();
        }

        this.moves++;
        this.ui.updateMoves(this.moves);
        this.tileRenderer.updatePositions(this.board.cells);
        this.tileRenderer.updateCorrectHighlights(this.board);
        this.sound.playMove();
        this.input.vibrateMove();

        // Проверка победы
        if (this.board.isSolved()) {
            this.onWin();
        }
    }

    /** Обработка победы */
    onWin() {
        this.gameOver = true;
        this.timer.stop();
        this.input.setEnabled(false);
        this.input.vibrateWin();

        const timeSeconds = this.timer.getElapsedSeconds();
        const timeFormatted = this.timer.getFormatted();
        this.currentReward = calculateReward(this.moves, timeSeconds);

        // Сохранить рекорд
        this.storage.saveBestMoves(this.moves);
        this.ui.updateRecord(this.storage.getBestMoves());

        // Анимация подпрыгивания плиток
        this.tileRenderer.bounceAll(this.board.cells, WIN_TILE_BOUNCE_DELAY_MS);

        // Показать оверлей с задержкой
        setTimeout(() => {
            this.ui.showWinOverlay(this.moves, timeFormatted, this.currentReward);
            this.particles.launch();
            this.sound.playWin();
        }, WIN_OVERLAY_DELAY_MS);
    }

    /** Обработка кнопки "Забрать" */
    async onClaim() {
        if (this.ui.btnClaim.disabled && this.ui.btnClaim.classList.contains('sending')) return;
        if (this.ui.btnClaim.classList.contains('success')) return;

        this.ui.setClaimState('sending', this.currentReward);
        this.input.vibrateButton();

        const timeSeconds = this.timer.getElapsedSeconds();
        const result = await sendReward(this.moves, timeSeconds, this.currentReward);

        if (result.success) {
            this.ui.setClaimState('success', this.currentReward);
        } else {
            this.ui.setClaimState('error', this.currentReward);
        }
    }

    /** Переключить звук */
    toggleSound() {
        const enabled = !this.sound.enabled;
        this.sound.setEnabled(enabled);
        this.storage.setSoundEnabled(enabled);
        this.ui.updateSoundIcon(enabled);
        // Инициализировать звук если ещё не было
        this.sound.init();
    }
}

// Запуск игры при загрузке DOM
document.addEventListener('DOMContentLoaded', () => {
    new Game();
});
