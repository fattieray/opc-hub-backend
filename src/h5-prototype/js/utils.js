/**
 * OPC Hub H5 Prototype - Utility Functions
 */

/**
 * Navigate to a path with optional params
 */
export function navigate(path, params = {}) {
  const queryString = Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  
  const hash = queryString ? `#/${path}?${queryString}` : `#/${path}`;
  window.location.hash = hash;
}

/**
 * Go back to previous page
 */
export function goBack() {
  window.history.back();
}

/**
 * Show toast message
 */
export function showToast(message, duration = 2000) {
  // Remove existing toast
  const existingToast = document.querySelector('.toast-message');
  if (existingToast) {
    existingToast.remove();
  }
  
  // Create toast element
  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    font-size: 14px;
    z-index: 10000;
    animation: fadeIn 0.3s ease;
  `;
  
  document.body.appendChild(toast);
  
  // Remove after duration
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Format date string to readable format
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  
  // Less than 1 hour
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000);
    return minutes < 1 ? '刚刚' : `${minutes}分钟前`;
  }
  
  // Less than 24 hours
  if (diff < 86400000) {
    const hours = Math.floor(diff / 3600000);
    return `${hours}小时前`;
  }
  
  // Less than 7 days
  if (diff < 604800000) {
    const days = Math.floor(diff / 86400000);
    return `${days}天前`;
  }
  
  // Format as date
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  if (year === now.getFullYear()) {
    return `${month}-${day}`;
  }
  
  return `${year}-${month}-${day}`;
}

/**
 * Format currency amount
 */
export function formatCurrency(amount) {
  if (amount === 0 || amount === '0') return '免费';
  if (typeof amount === 'string') return amount;
  
  return `¥${amount.toLocaleString('zh-CN')}`;
}

/**
 * Format duration in minutes to readable format
 */
export function formatDuration(minutes) {
  if (!minutes) return '';
  
  if (typeof minutes === 'string') {
    // Handle "MM:SS" format
    if (minutes.includes(':')) return minutes;
    minutes = parseInt(minutes, 10);
  }
  
  if (minutes < 60) {
    return `${minutes}分钟`;
  }
  
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (mins === 0) {
    return `${hours}小时`;
  }
  
  return `${hours}小时${mins}分钟`;
}

/**
 * Format time ago
 */
export function formatTimeAgo(dateStr) {
  return formatDate(dateStr);
}

/**
 * Delay for specified milliseconds
 */
export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Get initials from name
 */
export function getInitials(name) {
  if (!name) return '?';
  
  // For Chinese names, return last 2 characters or first character
  if (/[\u4e00-\u9fa5]/.test(name)) {
    return name.slice(-2);
  }
  
  // For English names, return first letters
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Generate deterministic color from name
 */
export function generateAvatarColor(name) {
  if (!name) return '#FF4059';
  
  const colors = [
    '#FF4059', // Coral
    '#3397FF', // Blue
    '#FF9633', // Orange
    '#22C55E', // Green
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#14B8A6', // Teal
    '#F59E0B', // Amber
  ];
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

/**
 * Generate avatar HTML with initials and color
 */
export function generateAvatar(name, size = 40) {
  const initials = getInitials(name);
  const color = generateAvatarColor(name);
  
  return `
    <div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: ${color};
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: ${size * 0.4}px;
      font-weight: 600;
    ">${initials}</div>
  `;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text, maxLength) {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

/**
 * Debounce function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function
 */
export function throttle(func, limit) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Parse query params from URL
 */
export function getQueryParams() {
  const hash = window.location.hash;
  const queryIndex = hash.indexOf('?');
  
  if (queryIndex === -1) return {};
  
  const queryString = hash.slice(queryIndex + 1);
  const params = {};
  
  new URLSearchParams(queryString).forEach((value, key) => {
    params[key] = decodeURIComponent(value);
  });
  
  return params;
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('已复制到剪贴板');
    return true;
  } catch (err) {
    showToast('复制失败');
    return false;
  }
}

/**
 * Check if element is in viewport
 */
export function isInViewport(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * Scroll to element smoothly
 */
export function scrollToElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/**
 * Format number with commas
 */
export function formatNumber(num) {
  if (num === undefined || num === null) return '0';
  return num.toLocaleString('zh-CN');
}

/**
 * Generate star rating HTML
 */
export function generateStarRating(rating, size = 12) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  
  let html = '';
  
  // Full stars
  for (let i = 0; i < fullStars; i++) {
    html += `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#FF9633"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  }
  
  // Half star
  if (hasHalfStar) {
    html += `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><defs><linearGradient id="half"><stop offset="50%" stop-color="#FF9633"/><stop offset="50%" stop-color="#E0E0E0"/></linearGradient></defs><path fill="url(#half)" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  }
  
  // Empty stars
  for (let i = 0; i < emptyStars; i++) {
    html += `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#E0E0E0"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
  }
  
  return html;
}

/**
 * Local storage helpers
 */
export const storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  
  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },
  
  clear() {
    try {
      localStorage.clear();
      return true;
    } catch {
      return false;
    }
  }
};
