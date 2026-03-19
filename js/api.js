// api.js -- sendReward(), calculateReward(), работа с API

import { API_URL, API_KEY, API_TIMEOUT, MOVE_REWARDS, TIME_BONUSES } from './config.js';

/** Рассчитать награду за игру */
export function calculateReward(moves, timeSeconds) {
    // Базовая награда за ходы
    let reward = 0;
    for (const tier of MOVE_REWARDS) {
        if (moves <= tier.maxMoves) {
            reward = tier.reward;
            break;
        }
    }

    // Бонус за время
    for (const tier of TIME_BONUSES) {
        if (timeSeconds <= tier.maxSeconds) {
            reward += tier.bonus;
            break;
        }
    }

    return reward;
}

/** Получить user_id из URL параметра */
export function getUserId() {
    const params = new URLSearchParams(window.location.search);
    return params.get('user_id') || '';
}

/** Отправить награду на сервер */
export async function sendReward(moves, timeSeconds, reward) {
    const userId = getUserId();

    const body = {
        user_id: userId,
        game: 'puzzle15',
        moves: moves,
        time_seconds: timeSeconds,
        reward: reward,
        timestamp: new Date().toISOString()
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

    try {
        const response = await fetch(`${API_URL}/game/reward`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify(body),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return { success: true };
    } catch (error) {
        clearTimeout(timeoutId);
        console.error('Ошибка отправки награды:', error);
        return { success: false, error: error.message };
    }
}
