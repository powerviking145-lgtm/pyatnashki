// board.js -- Класс Board: поле 4x4, перемешивание, проверка решаемости

import { GRID_SIZE, TILE_COUNT, SOLVED_STATE, SHUFFLE_MOVES } from './config.js';

export class Board {
    constructor() {
        // Поле хранится как одномерный массив из 16 элементов, 0 = пустая ячейка
        this.cells = [...SOLVED_STATE];
    }

    /** Перемешать поле случайными легальными ходами */
    shuffle() {
        this.cells = [...SOLVED_STATE];
        let emptyIndex = this.cells.indexOf(0);
        let lastDirection = -1; // Запоминаем прошлое направление, чтобы не ходить назад

        for (let i = 0; i < SHUFFLE_MOVES; i++) {
            const neighbors = this.getNeighbors(emptyIndex);
            // Убираем обратный ход чтобы перемешивание было эффективнее
            const filtered = neighbors.filter(n => n.direction !== lastDirection);
            const pick = filtered.length > 0 ? filtered : neighbors;
            const chosen = pick[Math.floor(Math.random() * pick.length)];

            this.swap(emptyIndex, chosen.index);
            lastDirection = this.oppositeDirection(chosen.direction);
            emptyIndex = chosen.index;
        }
    }

    /** Получить соседей ячейки по индексу */
    getNeighbors(index) {
        const row = Math.floor(index / GRID_SIZE);
        const col = index % GRID_SIZE;
        const neighbors = [];

        if (row > 0) neighbors.push({ index: index - GRID_SIZE, direction: 'up' });
        if (row < GRID_SIZE - 1) neighbors.push({ index: index + GRID_SIZE, direction: 'down' });
        if (col > 0) neighbors.push({ index: index - 1, direction: 'left' });
        if (col < GRID_SIZE - 1) neighbors.push({ index: index + 1, direction: 'right' });

        return neighbors;
    }

    /** Получить обратное направление */
    oppositeDirection(dir) {
        const map = { up: 'down', down: 'up', left: 'right', right: 'left' };
        return map[dir] || dir;
    }

    /** Поменять местами две ячейки */
    swap(indexA, indexB) {
        const temp = this.cells[indexA];
        this.cells[indexA] = this.cells[indexB];
        this.cells[indexB] = temp;
    }

    /** Индекс пустой ячейки (0) */
    get emptyIndex() {
        return this.cells.indexOf(0);
    }

    /** Row и Col пустой ячейки */
    getEmptyPos() {
        const idx = this.emptyIndex;
        return { row: Math.floor(idx / GRID_SIZE), col: idx % GRID_SIZE };
    }

    /** Row и Col по индексу */
    getPos(index) {
        return { row: Math.floor(index / GRID_SIZE), col: index % GRID_SIZE };
    }

    /** Индекс по row и col */
    getIndex(row, col) {
        return row * GRID_SIZE + col;
    }

    /** Проверить, является ли плитка соседом пустой ячейки */
    isNeighborOfEmpty(tileIndex) {
        const empty = this.emptyIndex;
        const tilePos = this.getPos(tileIndex);
        const emptyPos = this.getPos(empty);

        const rowDiff = Math.abs(tilePos.row - emptyPos.row);
        const colDiff = Math.abs(tilePos.col - emptyPos.col);

        // Соседи по горизонтали или вертикали (не по диагонали)
        return (rowDiff + colDiff) === 1;
    }

    /** Попробовать переместить плитку. Возвращает true если ход успешен */
    moveTile(tileIndex) {
        if (this.cells[tileIndex] === 0) return false;
        if (!this.isNeighborOfEmpty(tileIndex)) return false;

        this.swap(tileIndex, this.emptyIndex);
        return true;
    }

    /** Переместить плитку по направлению свайпа. Возвращает индекс перемещённой плитки или -1 */
    moveBySwipe(direction) {
        const emptyPos = this.getEmptyPos();
        let targetRow = emptyPos.row;
        let targetCol = emptyPos.col;

        // Свайп вверх -> плитка ПОД пустой двигается вверх
        // Свайп вниз -> плитка НАД пустой двигается вниз
        // Свайп влево -> плитка СПРАВА от пустой двигается влево
        // Свайп вправо -> плитка СЛЕВА от пустой двигается вправо
        switch (direction) {
            case 'up':    targetRow += 1; break;
            case 'down':  targetRow -= 1; break;
            case 'left':  targetCol += 1; break;
            case 'right': targetCol -= 1; break;
            default: return -1;
        }

        // Проверка границ
        if (targetRow < 0 || targetRow >= GRID_SIZE || targetCol < 0 || targetCol >= GRID_SIZE) {
            return -1;
        }

        const targetIndex = this.getIndex(targetRow, targetCol);
        if (this.moveTile(targetIndex)) {
            return targetIndex;
        }
        return -1;
    }

    /** Проверить, решено ли поле */
    isSolved() {
        for (let i = 0; i < TILE_COUNT; i++) {
            if (this.cells[i] !== SOLVED_STATE[i]) return false;
        }
        return true;
    }

    /** Проверить, стоит ли плитка на своём месте */
    isCorrectPosition(index) {
        return this.cells[index] === SOLVED_STATE[index] && this.cells[index] !== 0;
    }

    /** Найти индекс плитки с заданным номером */
    findTile(value) {
        return this.cells.indexOf(value);
    }
}
