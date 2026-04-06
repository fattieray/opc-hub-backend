/**
 * OPC Hub WeChat Mini Program App
 * 
 * This is the main application entry point for the WeChat Mini Program.
 * Handles global app initialization and state management.
 */
App({
  /**
   * Global data shared across all pages
   */
  globalData: {
    // API base URL - will be set based on environment
    apiBaseUrl: '',
    
    // User information
    userInfo: null,
    
    // Authentication token
    token: null,
    
    // User role: 'learner' or 'provider'
    userRole: null,
    
    // System information
    systemInfo: null
  },

  /**
   * Lifecycle callback - triggered when the app is launched
   */
  onLaunch() {
    console.log('OPC Hub App launched');
    
    // Set API base URL based on environment
    this.setApiBaseUrl();
    
    // Get system information
    this.getSystemInfo();
    
    // Check for stored token and user info
    this.checkStoredAuth();
  },

  /**
   * Lifecycle callback - triggered when the app is shown
   */
  onShow() {
    console.log('OPC Hub App shown');
  },

  /**
   * Lifecycle callback - triggered when the app is hidden
   */
  onHide() {
    console.log('OPC Hub App hidden');
  },

  /**
   * Lifecycle callback - triggered when an error occurs
   */
  onError(msg) {
    console.error('OPC Hub App error:', msg);
  },

  /**
   * Set the API base URL based on the current environment
   */
  setApiBaseUrl() {
    const accountInfo = wx.getAccountInfoSync();
    const env = accountInfo.miniProgram.envVersion;
    
    switch (env) {
      case 'develop':
        // Development environment
        this.globalData.apiBaseUrl = 'http://localhost:8000/api/v1';
        break;
      case 'trial':
        // Experience/Preview environment
        this.globalData.apiBaseUrl = 'https://api-staging.opchub.com/api/v1';
        break;
      case 'release':
        // Production environment
        this.globalData.apiBaseUrl = 'https://api.opchub.com/api/v1';
        break;
      default:
        this.globalData.apiBaseUrl = 'http://localhost:8000/api/v1';
    }
    
    console.log('API Base URL:', this.globalData.apiBaseUrl);
  },

  /**
   * Get system information
   */
  getSystemInfo() {
    wx.getSystemInfo({
      success: (res) => {
        this.globalData.systemInfo = res;
        console.log('System Info:', res);
      }
    });
  },

  /**
   * Check for stored authentication data
   */
  checkStoredAuth() {
    try {
      const token = wx.getStorageSync('token');
      const userInfo = wx.getStorageSync('userInfo');
      const userRole = wx.getStorageSync('userRole');
      
      if (token) {
        this.globalData.token = token;
      }
      
      if (userInfo) {
        this.globalData.userInfo = userInfo;
      }
      
      if (userRole) {
        this.globalData.userRole = userRole;
      }
      
      console.log('Stored auth checked:', { token: !!token, userInfo: !!userInfo, userRole });
    } catch (e) {
      console.error('Error checking stored auth:', e);
    }
  },

  /**
   * Save authentication data to storage
   */
  saveAuth(token, userInfo, userRole) {
    try {
      wx.setStorageSync('token', token);
      wx.setStorageSync('userInfo', userInfo);
      wx.setStorageSync('userRole', userRole);
      
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
      this.globalData.userRole = userRole;
      
      console.log('Auth saved successfully');
    } catch (e) {
      console.error('Error saving auth:', e);
    }
  },

  /**
   * Clear authentication data
   */
  clearAuth() {
    try {
      wx.removeStorageSync('token');
      wx.removeStorageSync('userInfo');
      wx.removeStorageSync('userRole');
      
      this.globalData.token = null;
      this.globalData.userInfo = null;
      this.globalData.userRole = null;
      
      console.log('Auth cleared successfully');
    } catch (e) {
      console.error('Error clearing auth:', e);
    }
  }
});
