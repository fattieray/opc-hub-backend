/**
 * Format Utility
 * 
 * Helper functions for formatting dates, currency, duration,
 * and other common data types.
 */

/**
 * Format date
 * @param {Date|string|number} date - Date to format
 * @param {string} format - Format pattern (default: 'YYYY-MM-DD')
 * @returns {string}
 */
const formatDate = (date, format = 'YYYY-MM-DD') => {
  if (!date) return '';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

/**
 * Format relative time (e.g., "2 hours ago")
 * @param {Date|string|number} date
 * @returns {string}
 */
const formatRelativeTime = (date) => {
  if (!date) return '';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);
  
  if (seconds < 60) {
    return '刚刚';
  } else if (minutes < 60) {
    return `${minutes}分钟前`;
  } else if (hours < 24) {
    return `${hours}小时前`;
  } else if (days < 30) {
    return `${days}天前`;
  } else if (months < 12) {
    return `${months}个月前`;
  } else {
    return `${years}年前`;
  }
};

/**
 * Format currency (RMB)
 * @param {number} amount
 * @param {boolean} showSymbol - Whether to show ¥ symbol
 * @param {number} decimals - Number of decimal places
 * @returns {string}
 */
const formatCurrency = (amount, showSymbol = true, decimals = 2) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return showSymbol ? '¥0.00' : '0.00';
  }
  
  const num = Number(amount);
  const formatted = num.toFixed(decimals);
  const parts = formatted.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  
  return showSymbol ? `¥${parts.join('.')}` : parts.join('.');
};

/**
 * Format price range
 * @param {number} min
 * @param {number} max
 * @returns {string}
 */
const formatPriceRange = (min, max) => {
  if (min === max) {
    return formatCurrency(min);
  }
  return `${formatCurrency(min)}-${formatCurrency(max, true, 0)}`;
};

/**
 * Format duration in seconds to readable string
 * @param {number} seconds
 * @returns {string}
 */
const formatDuration = (seconds) => {
  if (!seconds || seconds < 0) return '0秒';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}小时${minutes > 0 ? minutes + '分钟' : ''}`;
  } else if (minutes > 0) {
    return `${minutes}分钟${secs > 0 ? secs + '秒' : ''}`;
  } else {
    return `${secs}秒`;
  }
};

/**
 * Format video duration (MM:SS or HH:MM:SS)
 * @param {number} seconds
 * @returns {string}
 */
const formatVideoDuration = (seconds) => {
  if (!seconds || seconds < 0) return '00:00';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  const mins = String(minutes).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  
  if (hours > 0) {
    const hh = String(hours).padStart(2, '0');
    return `${hh}:${mins}:${ss}`;
  }
  
  return `${mins}:${ss}`;
};

/**
 * Format number with commas
 * @param {number} num
 * @returns {string}
 */
const formatNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return Number(num).toLocaleString('zh-CN');
};

/**
 * Format large number (e.g., 1.2k, 1.5w)
 * @param {number} num
 * @returns {string}
 */
const formatCompactNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  
  const n = Number(num);
  
  if (n >= 10000) {
    return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  } else if (n >= 1000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  
  return String(n);
};

/**
 * Format file size
 * @param {number} bytes
 * @returns {string}
 */
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  if (!bytes || bytes < 0) return '0 B';
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + units[i];
};

/**
 * Format percentage
 * @param {number} value
 * @param {number} decimals
 * @returns {string}
 */
const formatPercent = (value, decimals = 0) => {
  if (value === null || value === undefined || isNaN(value)) return '0%';
  return Number(value).toFixed(decimals) + '%';
};

/**
 * Truncate text with ellipsis
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
const truncateText = (text, maxLength) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Format phone number (hide middle digits)
 * @param {string} phone
 * @returns {string}
 */
const formatPhone = (phone) => {
  if (!phone || phone.length !== 11) return phone;
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
};

module.exports = {
  formatDate,
  formatRelativeTime,
  formatCurrency,
  formatPriceRange,
  formatDuration,
  formatVideoDuration,
  formatNumber,
  formatCompactNumber,
  formatFileSize,
  formatPercent,
  truncateText,
  formatPhone
};
