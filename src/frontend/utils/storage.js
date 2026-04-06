/**
 * Storage Utility
 * 
 * Wrapper for WeChat storage API with additional
 * features like expiration, namespacing, and typed storage.
 */

const STORAGE_PREFIX = 'opchub_';

/**
 * Generate storage key with prefix
 * @param {string} key
 * @returns {string}
 */
const getKey = (key) => {
  return `${STORAGE_PREFIX}${key}`;
};

/**
 * Set item in storage
 * @param {string} key
 * @param {*} value
 * @param {number} expireIn - Expiration time in seconds (optional)
 * @returns {boolean}
 */
const set = (key, value, expireIn = null) => {
  try {
    const data = {
      value,
      timestamp: Date.now()
    };
    
    if (expireIn) {
      data.expireAt = Date.now() + (expireIn * 1000);
    }
    
    wx.setStorageSync(getKey(key), data);
    return true;
  } catch (e) {
    console.error('Storage set error:', e);
    return false;
  }
};

/**
 * Get item from storage
 * @param {string} key
 * @param {*} defaultValue - Default value if not found or expired
 * @returns {*}
 */
const get = (key, defaultValue = null) => {
  try {
    const data = wx.getStorageSync(getKey(key));
    
    if (!data) {
      return defaultValue;
    }
    
    // Check expiration
    if (data.expireAt && Date.now() > data.expireAt) {
      remove(key);
      return defaultValue;
    }
    
    return data.value;
  } catch (e) {
    console.error('Storage get error:', e);
    return defaultValue;
  }
};

/**
 * Remove item from storage
 * @param {string} key
 * @returns {boolean}
 */
const remove = (key) => {
  try {
    wx.removeStorageSync(getKey(key));
    return true;
  } catch (e) {
    console.error('Storage remove error:', e);
    return false;
  }
};

/**
 * Clear all storage with prefix
 * @returns {boolean}
 */
const clear = () => {
  try {
    const keys = wx.getStorageInfoSync().keys;
    keys.forEach(key => {
      if (key.startsWith(STORAGE_PREFIX)) {
        wx.removeStorageSync(key);
      }
    });
    return true;
  } catch (e) {
    console.error('Storage clear error:', e);
    return false;
  }
};

/**
 * Get all storage keys
 * @returns {string[]}
 */
const keys = () => {
  try {
    const allKeys = wx.getStorageInfoSync().keys;
    return allKeys
      .filter(key => key.startsWith(STORAGE_PREFIX))
      .map(key => key.replace(STORAGE_PREFIX, ''));
  } catch (e) {
    console.error('Storage keys error:', e);
    return [];
  }
};

/**
 * Check if key exists and not expired
 * @param {string} key
 * @returns {boolean}
 */
const has = (key) => {
  try {
    const data = wx.getStorageSync(getKey(key));
    
    if (!data) {
      return false;
    }
    
    // Check expiration
    if (data.expireAt && Date.now() > data.expireAt) {
      remove(key);
      return false;
    }
    
    return true;
  } catch (e) {
    return false;
  }
};

/**
 * Get remaining time before expiration
 * @param {string} key
 * @returns {number|null} - Remaining seconds or null if not expiring
 */
const getExpireTime = (key) => {
  try {
    const data = wx.getStorageSync(getKey(key));
    
    if (!data || !data.expireAt) {
      return null;
    }
    
    const remaining = Math.floor((data.expireAt - Date.now()) / 1000);
    return remaining > 0 ? remaining : 0;
  } catch (e) {
    return null;
  }
};

/**
 * Set cache with expiration (convenience method)
 * @param {string} key
 * @param {*} value
 * @param {number} minutes - Cache duration in minutes
 * @returns {boolean}
 */
const setCache = (key, value, minutes = 5) => {
  return set(key, value, minutes * 60);
};

/**
 * Get cache with validation
 * @param {string} key
 * @param {*} defaultValue
 * @returns {*}
 */
const getCache = (key, defaultValue = null) => {
  return get(key, defaultValue);
};

module.exports = {
  set,
  get,
  remove,
  clear,
  keys,
  has,
  getExpireTime,
  setCache,
  getCache
};
