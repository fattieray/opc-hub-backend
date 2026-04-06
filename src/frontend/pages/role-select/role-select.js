const auth = require('../../utils/auth');
const request = require('../../utils/request');

Page({
  /**
   * Page initial data
   */
  data: {
    selectedRole: '',
    isLoading: false
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    // Check if already has role
    const userRole = auth.getUserRole();
    if (userRole) {
      this.navigateToHome();
    }
  },

  /**
   * Select role
   */
  onSelectRole(e) {
    const role = e.currentTarget.dataset.role;
    this.setData({
      selectedRole: role
    });
  },

  /**
   * Confirm role selection
   */
  onConfirm() {
    const { selectedRole } = this.data;
    
    if (!selectedRole) {
      wx.showToast({
        title: '请选择一个身份',
        icon: 'none'
      });
      return;
    }

    this.setData({ isLoading: true });

    // Get user info from storage
    const userInfo = auth.getUserInfo();
    
    if (!userInfo || !userInfo.id) {
      wx.showToast({
        title: '用户信息获取失败，请重新登录',
        icon: 'none'
      });
      this.setData({ isLoading: false });
      return;
    }

    // Update user role via API
    request.put(`/users/${userInfo.id}/role`, { role: selectedRole })
      .then((res) => {
        this.setData({ isLoading: false });
        
        // Save role locally
        auth.setUserRole(selectedRole);
        
        wx.showToast({
          title: '设置成功',
          icon: 'success',
          duration: 1500,
          success: () => {
            setTimeout(() => {
              this.navigateToHome();
            }, 1500);
          }
        });
      })
      .catch((err) => {
        this.setData({ isLoading: false });
        console.error('Role update error:', err);
        wx.showToast({
          title: '设置失败，请重试',
          icon: 'none'
        });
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
