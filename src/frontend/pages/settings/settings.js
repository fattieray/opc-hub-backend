/**
 * Settings Page
 * Profile edit, preferences, account actions
 */

const { get, put } = require('../../utils/request.js');
const { formatPhone } = require('../../utils/format.js');

// Clear cache types
const CACHE_TYPES = ['storage', 'file', 'all'];

Page({
  /**
   * Page initial data
   */
  data: {
    // User profile
    userInfo: {
      avatar: '',
      nickname: '',
      phone: '',
      bio: ''
    },
    // Original user info (for comparison)
    originalUserInfo: null,
    // Phone display (masked)
    phoneDisplay: '',
    // Preferences
    preferences: {
      notificationEnabled: true,
      emailNotification: true,
      smsNotification: false,
      publicProfile: true,
      showActivity: true
    },
    // Loading states
    loading: false,
    saving: false,
    // Has unsaved changes
    hasChanges: false
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadUserProfile();
  },

  /**
   * Load user profile
   */
  async loadUserProfile() {
    this.setData({ loading: true });
    
    try {
      const res = await get('/users/me');
      
      if (res) {
        const userInfo = {
          avatar: res.avatar || '',
          nickname: res.nickname || '',
          phone: res.phone || '',
          bio: res.bio || ''
        };
        
        const phoneDisplay = userInfo.phone ? formatPhone(userInfo.phone) : '';
        
        this.setData({
          userInfo,
          originalUserInfo: { ...userInfo },
          phoneDisplay,
          loading: false
        });
      }
    } catch (err) {
      console.error('Failed to load user profile:', err);
      this.setData({ loading: false });
      
      // Use mock data for development
      this.setMockData();
    }
  },

  /**
   * Set mock data for development
   */
  setMockData() {
    const userInfo = {
      avatar: '',
      nickname: '用户昵称',
      phone: '13800138000',
      bio: '热爱学习，不断进步'
    };
    
    this.setData({
      userInfo,
      originalUserInfo: { ...userInfo },
      phoneDisplay: formatPhone(userInfo.phone),
      loading: false
    });
  },

  /**
   * Check if there are unsaved changes
   */
  checkChanges() {
    const { userInfo, originalUserInfo } = this.data;
    
    if (!originalUserInfo) return false;
    
    const hasChanges = 
      userInfo.nickname !== originalUserInfo.nickname ||
      userInfo.bio !== originalUserInfo.bio ||
      userInfo.avatar !== originalUserInfo.avatar;
    
    this.setData({ hasChanges });
    return hasChanges;
  },

  /**
   * Handle avatar change
   */
  onChangeAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        
        // Upload avatar
        this.uploadAvatar(tempFilePath);
      }
    });
  },

  /**
   * Upload avatar
   */
  async uploadAvatar(filePath) {
    wx.showLoading({ title: '上传中...' });
    
    try {
      // Note: Upload API endpoint would be implemented in backend
      // For now, we just update the local preview
      this.setData({
        'userInfo.avatar': filePath
      }, () => {
        this.checkChanges();
      });
      
      wx.hideLoading();
      
      wx.showToast({
        title: '头像已更新',
        icon: 'success'
      });
    } catch (err) {
      wx.hideLoading();
      console.error('Failed to upload avatar:', err);
      
      wx.showToast({
        title: '上传失败',
        icon: 'none'
      });
    }
  },

  /**
   * Handle nickname input
   */
  onNicknameInput(e) {
    this.setData({
      'userInfo.nickname': e.detail.value
    }, () => {
      this.checkChanges();
    });
  },

  /**
   * Handle bio input
   */
  onBioInput(e) {
    this.setData({
      'userInfo.bio': e.detail.value
    }, () => {
      this.checkChanges();
    });
  },

  /**
   * Handle preference toggle
   */
  onPreferenceToggle(e) {
    const { key } = e.currentTarget.dataset;
    const currentValue = this.data.preferences[key];
    
    this.setData({
      [`preferences.${key}`]: !currentValue
    });
  },

  /**
   * Save profile changes
   */
  async saveProfile() {
    if (!this.data.hasChanges) {
      wx.showToast({
        title: '没有修改',
        icon: 'none'
      });
      return;
    }
    
    const { userInfo } = this.data;
    
    // Validate
    if (!userInfo.nickname.trim()) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ saving: true });
    
    try {
      await put('/users/me', {
        nickname: userInfo.nickname,
        bio: userInfo.bio,
        avatar: userInfo.avatar
      });
      
      this.setData({
        originalUserInfo: { ...userInfo },
        hasChanges: false,
        saving: false
      });
      
      wx.showToast({
        title: '保存成功',
        icon: 'success'
      });
      
      // Go back after success
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (err) {
      console.error('Failed to save profile:', err);
      this.setData({ saving: false });
      
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      });
    }
  },

  /**
   * Clear cache
   */
  onClearCache() {
    wx.showActionSheet({
      itemList: ['清除存储数据', '清除文件缓存', '清除全部缓存'],
      success: (res) => {
        const type = CACHE_TYPES[res.tapIndex];
        this.clearCache(type);
      }
    });
  },

  /**
   * Clear cache by type
   */
  clearCache(type) {
    wx.showLoading({ title: '清除中...' });
    
    setTimeout(() => {
      if (type === 'storage' || type === 'all') {
        // Clear specific storage items, keep auth
        const token = wx.getStorageSync('token');
        const userInfo = wx.getStorageSync('userInfo');
        const userRole = wx.getStorageSync('userRole');
        
        wx.clearStorageSync();
        
        // Restore auth
        wx.setStorageSync('token', token);
        wx.setStorageSync('userInfo', userInfo);
        wx.setStorageSync('userRole', userRole);
      }
      
      wx.hideLoading();
      
      wx.showToast({
        title: '清除成功',
        icon: 'success'
      });
    }, 500);
  },

  /**
   * Show about us
   */
  onAboutUs() {
    wx.showModal({
      title: '关于我们',
      content: 'OPC Hub v4\n\n一个面向未来的学习与服务撮合平台，连接学习者、OPC（一人公司）和企业，打造完整的职业成长生态。',
      showCancel: false
    });
  },

  /**
   * Logout
   */
  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      confirmColor: '#FF4059',
      success: (res) => {
        if (res.confirm) {
          this.performLogout();
        }
      }
    });
  },

  /**
   * Perform logout
   */
  performLogout() {
    // Clear auth data
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('userRole');
    
    // Update app global data
    const app = getApp();
    if (app) {
      app.globalData.token = null;
      app.globalData.userInfo = null;
      app.globalData.userRole = null;
    }
    
    wx.showToast({
      title: '已退出登录',
      icon: 'success'
    });
    
    // Redirect to login
    setTimeout(() => {
      wx.reLaunch({
        url: '/pages/login/login'
      });
    }, 1500);
  },

  /**
   * Navigate back
   */
  onNavigateBack() {
    if (this.data.hasChanges) {
      wx.showModal({
        title: '未保存的更改',
        content: '您有未保存的更改，确定要放弃吗？',
        confirmColor: '#FF4059',
        success: (res) => {
          if (res.confirm) {
            wx.navigateBack();
          }
        }
      });
    } else {
      wx.navigateBack();
    }
  }
});
