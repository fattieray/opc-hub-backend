/**
 * API Client Module
 * Central HTTP client for H5 prototype to communicate with FastAPI backend
 */

import { BACKEND_PRESETS, DEFAULT_BACKEND } from './config.js';

// API base URL - localStorage override > config preset > localhost fallback
const API_BASE_URL = localStorage.getItem('api_base_url') 
  || BACKEND_PRESETS[DEFAULT_BACKEND] 
  || BACKEND_PRESETS.local;

// Track whether we're in mock fallback mode
let useMockMode = false;

/**
 * Custom API Error class
 */
class ApiError extends Error {
  constructor(status, data) {
    super(data?.detail || 'API Error');
    this.status = status;
    this.data = data;
  }
}

/**
 * Core HTTP request function
 * @param {string} method - HTTP method (GET, POST, PUT, DELETE, etc.)
 * @param {string} path - API endpoint path
 * @param {object|null} body - Request body for POST/PUT requests
 * @returns {Promise<object>} - Parsed JSON response
 * @throws {ApiError} - On network errors, timeouts, or non-OK responses
 */
async function apiRequest(method, path, body = null) {
  const token = localStorage.getItem('auth_token');
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout
  
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      throw new ApiError(401, { detail: '登录已过期，请重新登录' });
    }
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(response.status, errorData);
    }
    
    return await response.json();
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof ApiError) throw err;
    if (err.name === 'AbortError') throw new ApiError(0, { detail: '请求超时，请稍后重试' });
    throw new ApiError(0, { detail: '网络连接失败' });
  }
}

/**
 * Check if the backend is healthy and accessible
 * @returns {Promise<boolean>} - True if backend is available, false otherwise
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL.replace('/api/v1', '')}/docs`, {
      method: 'HEAD',
      signal: AbortSignal.timeout(3000)
    });
    useMockMode = !response.ok;
  } catch {
    useMockMode = true;
  }
  return !useMockMode;
}

/**
 * Generate a UUID v4
 * @returns {string} - Generated UUID
 */
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

/**
 * Agent Chat API wrapper
 * This is the main function all chat pages will use
 * @param {string} agentType - Agent type: 'career' | 'demand' | 'sales' | 'pm'
 * @param {string} message - User message to send
 * @param {string|null} sessionId - Optional session ID for conversation continuity
 * @param {object|null} context - Optional context data
 * @returns {Promise<object>} - { session_id, agent_type, response, suggestions, structured_data, error }
 */
export async function agentChat(agentType, message, sessionId = null, context = null) {
  const body = {
    message: message,
    session_id: sessionId || getAgentSession(agentType),
    context: context || {}
  };
  
  const result = await apiRequest('POST', `/agents/${agentType}/chat`, body);
  
  // Persist session_id for subsequent turns
  if (result.session_id) {
    setAgentSession(agentType, result.session_id);
  }
  
  return result;
}

/**
 * Get stored session ID for an agent
 * @param {string} agentType - Agent type
 * @returns {string|null} - Stored session ID or null
 */
export function getAgentSession(agentType) {
  return localStorage.getItem(`agent_session_${agentType}`) || null;
}

/**
 * Store session ID for an agent
 * @param {string} agentType - Agent type
 * @param {string} sessionId - Session ID to store
 */
export function setAgentSession(agentType, sessionId) {
  localStorage.setItem(`agent_session_${agentType}`, sessionId);
}

/**
 * Clear session ID for a specific agent
 * @param {string} agentType - Agent type
 */
export function clearAgentSession(agentType) {
  localStorage.removeItem(`agent_session_${agentType}`);
}

/**
 * Clear all agent session IDs
 */
export function clearAllAgentSessions() {
  ['career', 'demand', 'sales', 'pm'].forEach(type => {
    localStorage.removeItem(`agent_session_${type}`);
  });
}

/**
 * Check if currently using mock mode
 * @returns {boolean} - True if in mock mode
 */
export function isUsingMock() {
  return useMockMode;
}

/**
 * Force enable or disable mock mode
 * @param {boolean} enabled - Whether to enable mock mode
 */
export function setMockMode(enabled) {
  useMockMode = enabled;
}

// Export ApiError class
export { ApiError };

// Export API_BASE_URL for reference/display
export { API_BASE_URL };
