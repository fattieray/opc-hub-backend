/**
 * Authentication Utility
 * 
 * Helper functions for managing authentication state,
 * token management, and login state checks.
 */

const app = getApp();

/**
 * Check if user is logged in
 * @returns {boolean}
 */
const isLoggedIn = () => {
  const token = wx.getStorageSync('token');
  return !!token;
};

/**
 * Get current auth token
 * @returns {string|null}
 */
const getToken = () => {
  return wx.getStorageSync('token') || null;
};

/**
 * Set auth token
 * @param {string} token
 */
const setToken = (token) => {
  wx.setStorageSync('token', token);
  if (app) {
    app.globalData.token = token;
  }
};

/**
 * Get user info
 * @returns {Object|null}
 */
const getUserInfo = () => {
  return wx.getStorageSync('userInfo') || null;
};

/**
 * Set user info
 * @param {Object} userInfo
 */
const setUserInfo = (userInfo) => {
  wx.setStorageSync('userInfo', userInfo);
  if (app) {
    app.globalData.userInfo = userInfo;
  }
};

/**
 * Get user role
 * @returns {string|null}
 */
const getUserRole = () => {
  return wx.getStorageSync('userRole') || null;
};

/**
 * Set user role
 * @param {string} role
 */
const setUserRole = (role) => {
  wx.setStorageSync('userRole', role);
  if (app) {
    app.globalData.userRole = role;
  }
};

/**
 * Save complete auth data
 * @param {string} token
 * @param {Object} userInfo
 * @param {string} userRole
 */
const saveAuth = (token, userInfo, userRole) => {
  try {
    wx.setStorageSync('token', token);
    wx.setStorageSync('userInfo', userInfo);
    wx.setStorageSync('userRole', userRole);
    
    if (app) {
      app.globalData.token = token;
      app.globalData.userInfo = userInfo;
      app.globalData.userRole = userRole;
    }
    
    return true;
  } catch (e) {
    console.error('Error saving auth:', e);
    return false;
  }
};

/**
 * Clear all auth data (logout)
 */
const clearAuth = () => {
  try {
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('userRole');
    
    if (app) {
      app.globalData.token = null;
      app.globalData.userInfo = null;
      app.globalData.userRole = null;
    }
    
    return true;
  } catch (e) {
    console.error('Error clearing auth:', e);
    return false;
  }
};

/**
 * Navigate to login page
 * @param {boolean} redirect - Whether to redirect (clear history) or navigate
 */
const goToLogin = (redirect = true) => {
  if (redirect) {
    wx.redirectTo({
      url: '/pages/login/login'
    });
  } else {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  }
};

/**
 * Check login and redirect if not logged in
 * @param {boolean} redirect - Whether to redirect to login
 * @returns {boolean}
 */
const checkLogin = (redirect = true) => {
  if (!isLoggedIn()) {
    if (redirect) {
      goToLogin(true);
    }
    return false;
  }
  return true;
};

/**
 * WeChat login
 * @returns {Promise<string>} - WeChat login code
 */
const wxLogin = () => {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        if (res.code) {
          resolve(res.code);
        } else {
          reject(new Error(res.errMsg || 'Login failed'));
        }
      },
      fail: reject
    });
  });
};

/**
 * Get WeChat user profile (requires user authorization)
 * @returns {Promise<Object>}
 */
const getWxUserProfile = () => {
  return new Promise((resolve, reject) => {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        resolve(res.userInfo);
      },
      fail: reject
    });
  });
};

module.exports = {
  isLoggedIn,
  getToken,
  setToken,
  getUserInfo,
  setUserInfo,
  getUserRole,
  setUserRole,
  saveAuth,
  clearAuth,
  goToLogin,
  checkLogin,
  wxLogin,
  getWxUserProfile
};
