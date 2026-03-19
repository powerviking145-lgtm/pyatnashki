// tile.js -- Класс Tile: отрисовка, анимация, цвета плиток

import { GRID_SIZE, TILE_GAP, BOARD_PADDING, TILE_COLORS, TILE_BG } from './config.js';

export class TileRenderer {
    constructor(boardElement) {
        this.boardEl = boardElement;
        this.tiles = {}; // { номер_плитки: DOM элемент }
        this.tileSize = 0;
    }

    /** Рассчитать размер одной плитки на основе размеров поля */
    calculateTileSize() {
        const boardWidth = this.boardEl.clientWidth;
        // Размер плитки = (ширина поля - padding*2 - зазоры*(кол-во-1)) / кол-во
        this.tileSize = (boardWidth - BOARD_PADDING * 2 - TILE_GAP * (GRID_SIZE - 1)) / GRID_SIZE;
        return this.tileSize;
    }

    /** Создать все DOM-элементы плиток */
    createTiles(boardState) {
        // Удаляем старые плитки
        Object.values(this.tiles).forEach(el => el.remove());
        this.tiles = {};

        this.calculateTileSize();

        for (let i = 0; i < boardState.length; i++) {
            const value = boardState[i];
            if (value === 0) continue; // Пустая ячейка — без DOM элемента

            const el = document.createElement('div');
            el.classList.add('tile');
            el.textContent = value;
            el.dataset.value = value;

            // Размер плитки
            el.style.width = `${this.tileSize}px`;
            el.style.height = `${this.tileSize}px`;

            // Цвет текста по номеру
            el.style.color = TILE_COLORS[value] || '#ffffff';
            el.style.backgroundColor = TILE_BG;

            // Позиция через transform
            this.setTilePosition(el, i);

            this.boardEl.appendChild(el);
            this.tiles[value] = el;
        }
    }

    /** Установить позицию плитки по индексу в поле */
    setTilePosition(el, index) {
        const row = Math.floor(index / GRID_SIZE);
        const col = index % GRID_SIZE;
        const x = BOARD_PADDING + col * (this.tileSize + TILE_GAP);
        const y = BOARD_PADDING + row * (this.tileSize + TILE_GAP);

        el.style.transform = `translate(${x}px, ${y}px)`;
        // Сохраняем translate в CSS-переменную для анимаций shake/bounce
        el.style.setProperty('--tile-translate', `translate(${x}px, ${y}px)`);
    }

    /** Обновить позиции всех плиток по состоянию доски */
    updatePositions(boardState) {
        this.calculateTileSize();

        for (let i = 0; i < boardState.length; i++) {
            const value = boardState[i];
            if (value === 0) continue;

            const el = this.tiles[value];
            if (!el) continue;

            // Обновляем размер (на случай ресайза экрана)
            el.style.width = `${this.tileSize}px`;
            el.style.height = `${this.tileSize}px`;

            this.setTilePosition(el, i);
        }
    }

    /** Обновить подсветку правильных позиций */
    updateCorrectHighlights(board) {
        for (const [value, el] of Object.entries(this.tiles)) {
            const idx = board.findTile(Number(value));
            if (board.isCorrectPosition(idx)) {
                el.classList.add('tile--correct');
            } else {
                el.classList.remove('tile--correct');
            }
        }
    }

    /** Анимация "нельзя" (покачивание) */
    shakeTile(value) {
        const el = this.tiles[value];
        if (!el) return;

        el.classList.remove('tile--shake');
        // Принудительный reflow для перезапуска анимации
        void el.offsetWidth;
        el.classList.add('tile--shake');

        el.addEventListener('animationend', () => {
            el.classList.remove('tile--shake');
        }, { once: true });
    }

    /** Анимация победного подпрыгивания всех плиток */
    bounceAll(boardState, delayPerTile = 50) {
        for (let i = 0; i < boardState.length; i++) {
            const value = boardState[i];
            if (value === 0) continue;

            const el = this.tiles[value];
            if (!el) continue;

            setTimeout(() => {
                el.classList.add('tile--bounce');
                el.addEventListener('animationend', () => {
                    el.classList.remove('tile--bounce');
                }, { once: true });
            }, i * delayPerTile);
        }
    }

    /** Анимация разлёта (новая игра) — возвращает промис */
    scatterTiles() {
        return new Promise(resolve => {
            const tiles = Object.values(this.tiles);
            let completed = 0;

            tiles.forEach(el => {
                // Случайное направление разлёта
                const randX = (Math.random() - 0.5) * 300;
                const randY = (Math.random() - 0.5) * 300;
                el.style.setProperty('--scatter-translate', `translate(${randX}px, ${randY}px)`);

                el.style.transition = 'none';
                el.classList.add('tile--scatter');

                el.addEventListener('animationend', () => {
                    el.classList.remove('tile--scatter');
                    completed++;
                    if (completed >= tiles.length) resolve();
                }, { once: true });
            });

            // Fallback если анимации не сработали
            setTimeout(resolve, 250);
        });
    }

    /** Анимация сбора после разлёта — возвращает промис */
    gatherTiles(boardState) {
        return new Promise(resolve => {
            this.calculateTileSize();
            const tiles = Object.values(this.tiles);
            let completed = 0;

            for (let i = 0; i < boardState.length; i++) {
                const value = boardState[i];
                if (value === 0) continue;

                const el = this.tiles[value];
                if (!el) continue;

                this.setTilePosition(el, i);
                el.classList.add('tile--gather');

                el.addEventListener('animationend', () => {
                    el.classList.remove('tile--gather');
                    el.style.transition = 'transform 150ms ease-out';
                    completed++;
                    if (completed >= tiles.length) resolve();
                }, { once: true });
            }

            // Fallback
            setTimeout(() => {
                tiles.forEach(el => {
                    el.classList.remove('tile--gather');
                    el.style.transition = 'transform 150ms ease-out';
                });
                resolve();
            }, 350);
        });
    }

    /** Получить номер плитки по DOM элементу */
    getTileValue(element) {
        if (!element) return null;
        const tileEl = element.closest('.tile');
        if (!tileEl) return null;
        return Number(tileEl.dataset.value);
    }
}
