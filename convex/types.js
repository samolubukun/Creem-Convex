"use strict";
/**
 * TypeScript types for CREEM API integration
 * Based on CREEM API documentation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreemError = void 0;
// Error types
class CreemError extends Error {
    constructor(message, code, statusCode, details) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'CreemError';
    }
}
exports.CreemError = CreemError;
