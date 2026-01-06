// API configuration
// This module exports API constants that can be mocked in Jest tests
// 
// In production, you can set this value via:
// - Vite's define configuration in vite.config.ts
// - Or by updating this constant before deployment

// Default API base URL - uses relative path by default which works with proxy
export const API_BASE_URL = '/api';

export const api = {
    baseUrl: API_BASE_URL
};
