const auth = require('../../utils/auth');
const request = require('../../utils/request');

Page({
  /**
   * Page initial data
   */
  data: {
    isLoading: false,
    agreed: false
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    // Check if already logged in
    if (auth.isLoggedIn()) {
      this.navigateToHome();
    }
  },

  /**
   * Toggle terms agreement
   */
  onToggleAgreement() {
    this.setData({
      agreed: !this.data.agreed
    });
  },

  /**
   * WeChat login
   */
  onWeChatLogin() {
    if (!this.data.agreed) {
      wx.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      });
      return;
    }

    this.setData({ isLoading: true });

    // Get WeChat login code
    wx.login({
      success: (res) => {
        if (res.code) {
          this.handleWeChatAuth(res.code);
        } else {
          this.setData({ isLoading: false });
          wx.showToast({
            title: '登录失败，请重试',
            icon: 'none'
          });
        }
      },
      fail: () => {
        this.setData({ isLoading: false });
        wx.showToast({
          title: '登录失败，请重试',
          icon: 'none'
        });
      }
    });
  },

  /**
   * Handle WeChat authentication with backend
   */
  handleWeChatAuth(code) {
    request.post('/auth/wechat-login', { code })
      .then((res) => {
        this.setData({ isLoading: false });
        
        if (res.token) {
          // Save auth data
          auth.saveAuth(res.token, res.user, res.user.role);
          
          // Check if user needs to select role
          if (!res.user.role) {
            wx.redirectTo({
              url: '/pages/role-select/role-select'
            });
          } else {
            this.navigateToHome();
          }
        }
      })
      .catch((err) => {
        this.setData({ isLoading: false });
        console.error('Login error:', err);
        wx.showToast({
          title: '登录失败，请重试',
          icon: 'none'
        });
      });
  },

  /**
   * Phone login (placeholder)
   */
  onPhoneLogin() {
    if (!this.data.agreed) {
      wx.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      });
      return;
    }

    wx.showToast({
      title: '手机号登录开发中',
      icon: 'none'
    });
  },

  /**
   * View user agreement
   */
  onViewUserAgreement() {
    wx.navigateTo({
      url: '/pages/webview/webview?url=user-agreement'
    });
  },

  /**
   * View privacy policy
   */
  onViewPrivacyPolicy() {
    wx.navigateTo({
      url: '/pages/webview/webview?url=privacy-policy'
    });
  },

  /**
   * Navigate to home page
   */
  navigateToHome() {
    wx.switchTab({
      url: '/pages/home/home'
    });
  }
});
