/**
 * API Request Utility
 * 
 * HTTP request wrapper with authentication handling,
 * error management, and request/response interceptors.
 */

const app = getApp();

// Base URL configuration
const BASE_URL = 'http://localhost:80/api/v1';

/**
 * Make an HTTP request
 * @param {Object} options - Request options
 * @param {string} options.url - API endpoint (without base URL)
 * @param {string} options.method - HTTP method (GET, POST, PUT, DELETE)
 * @param {Object} options.data - Request body data
 * @param {Object} options.header - Additional headers
 * @param {boolean} options.requiresAuth - Whether request requires authentication
 * @returns {Promise} - Promise resolving to response data
 */
const request = (options) => {
  return new Promise((resolve, reject) => {
    // Get auth token
    const token = wx.getStorageSync('token');
    
    // Check if auth is required but no token exists
    if (options.requiresAuth !== false && !token) {
      // Redirect to login if not authenticated
      wx.redirectTo({ url: '/pages/login/login' });
      reject(new Error('Authentication required'));
      return;
    }

    // Build request headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.header
    };

    // Add auth header if token exists
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Get API base URL from app global data or use default
    const apiBaseUrl = (app && app.globalData && app.globalData.apiBaseUrl) || BASE_URL;

    wx.request({
      url: `${apiBaseUrl}${options.url}`,
      method: options.method || 'GET',
      data: options.data || {},
      header: headers,
      timeout: options.timeout || 30000,
      success: (res) => {
        // Handle HTTP status codes
        if (res.statusCode === 200 || res.statusCode === 201) {
          // Success
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // Unauthorized - token expired or invalid
          handleAuthError();
          reject(new Error('Unauthorized'));
        } else if (res.statusCode === 403) {
          // Forbidden
          wx.showToast({
            title: '没有权限访问',
            icon: 'none'
          });
          reject(new Error('Forbidden'));
        } else if (res.statusCode === 404) {
          // Not found
          reject(new Error('Not found'));
        } else if (res.statusCode >= 500) {
          // Server error
          wx.showToast({
            title: '服务器错误，请稍后重试',
            icon: 'none'
          });
          reject(new Error('Server error'));
        } else {
          // Other errors
          const errorMsg = res.data && res.data.message ? res.data.message : '请求失败';
          reject(new Error(errorMsg));
        }
      },
      fail: (err) => {
        // Network error
        wx.showToast({
          title: '网络连接失败，请检查网络',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
};

/**
 * Handle authentication errors
 */
const handleAuthError = () => {
  // Clear stored auth data
  wx.removeStorageSync('token');
  wx.removeStorageSync('userInfo');
  wx.removeStorageSync('userRole');
  
  // Update app global data
  if (app) {
    app.globalData.token = null;
    app.globalData.userInfo = null;
    app.globalData.userRole = null;
  }
  
  // Redirect to login
  wx.redirectTo({
    url: '/pages/login/login'
  });
};

/**
 * HTTP method shortcuts
 */
const get = (url, options = {}) => {
  return request({ ...options, url, method: 'GET' });
};

const post = (url, data, options = {}) => {
  return request({ ...options, url, method: 'POST', data });
};

const put = (url, data, options = {}) => {
  return request({ ...options, url, method: 'PUT', data });
};

const del = (url, options = {}) => {
  return request({ ...options, url, method: 'DELETE' });
};

/**
 * Upload file
 * @param {string} url - Upload endpoint
 * @param {string} filePath - Local file path
 * @param {string} name - Form field name
 * @param {Object} formData - Additional form data
 */
const upload = (url, filePath, name = 'file', formData = {}) => {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token');
    const apiBaseUrl = (app && app.globalData && app.globalData.apiBaseUrl) || BASE_URL;

    wx.uploadFile({
      url: `${apiBaseUrl}${url}`,
      filePath,
      name,
      formData,
      header: {
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          // Parse response data if it's JSON
          let data = res.data;
          try {
            data = JSON.parse(res.data);
          } catch (e) {
            // Not JSON, keep as string
          }
          resolve(data);
        } else if (res.statusCode === 401) {
          handleAuthError();
          reject(new Error('Unauthorized'));
        } else {
          reject(new Error('Upload failed'));
        }
      },
      fail: reject
    });
  });
};

module.exports = {
  BASE_URL,
  request,
  get,
  post,
  put,
  del,
  upload
};
