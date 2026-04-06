/**
 * Backend API Configuration
 * 
 * Change DEFAULT_BACKEND or fill in the 'sae' URL before building for production.
 * Users can also override at runtime via:
 *   localStorage.setItem('api_base_url', 'https://your-backend.cn-hangzhou.sae.run/api/v1')
 */

export const BACKEND_PRESETS = {
  local: 'http://localhost:8000/api/v1',
  sae: ''  // Fill in after SAE deployment, e.g., 'https://opc-hub-backend.cn-hangzhou.sae.run/api/v1'
};

// Which preset to use by default when no localStorage override exists
// Change to 'sae' after deployment and before running `npx vite build`
export const DEFAULT_BACKEND = 'local';
