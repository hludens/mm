/**
 * Централизованная обработка ошибок
 */

import { logger } from './Logger';

export enum GameErrorType {
    INVALID_TILE_COORDINATES = 'INVALID_TILE_COORDINATES',
    INSUFFICIENT_FUNDS = 'INSUFFICIENT_FUNDS',
    TILE_OCCUPIED = 'TILE_OCCUPIED',
    INVALID_BUILDING_TYPE = 'INVALID_BUILDING_TYPE',
    ENTITY_NOT_FOUND = 'ENTITY_NOT_FOUND',
    TEXTURE_NOT_LOADED = 'TEXTURE_NOT_LOADED',
}

export interface GameError {
    type: GameErrorType;
    message: string;
    context?: Record<string, any>;
}

export class ErrorHandler {
    static handle(error: GameError): void {
        logger.error(`Game Error: ${error.type} - ${error.message}`, error.context);
        // В будущем - показ игроку, отправка на сервер и т.д.
    }

    static createError(type: GameErrorType, message: string, context?: Record<string, any>): GameError {
        return { type, message, context };
    }
}
