/**
 * Attendance Report Page
 * Group buy attendance dashboard
 */

const { get, put } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    groupBuyId: '',
    groupBuy: null,
    overallRate: 0,
    members: [],
    pendingVerifications: [],
    isLeader: false,
    ruleFrequency: '周',
    ruleCount: 3,
    isLoading: true
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    if (options.group_buy_id) {
      this.setData({ groupBuyId: options.group_buy_id });
      this.loadAttendanceData(options.group_buy_id);
    } else {
      this.loadMockData();
    }
    
    // Check if user is leader
    const userInfo = wx.getStorageSync('userInfo');
    // In real app, check if current user is the leader
  },

  /**
   * Load attendance data from API
   */
  async loadAttendanceData(groupBuyId) {
    try {
      const res = await get(`/group-buys/${groupBuyId}/attendance`);
      this.processAttendanceData(res.data);
    } catch (err) {
      console.error('Load attendance data failed:', err);
      this.loadMockData();
    }
  },

  /**
   * Load mock data for demo
   */
  loadMockData() {
    const mockGroupBuy = {
      id: 'gb_001',
      title: 'AI/机器学习入门小组'
    };
    
    const mockMembers = [
      { id: 'm1', nickname: '张三', avatar: '', role: 'leader', checkIns: 12, missed: 1, rate: 92, status: 'normal', statusText: '正常' },
      { id: 'm2', nickname: '李四', avatar: '', role: 'member', checkIns: 10, missed: 3, rate: 77, status: 'warning', statusText: '警告' },
      { id: 'm3', nickname: '王五', avatar: '', role: 'member', checkIns: 8, missed: 5, rate: 62, status: 'warning', statusText: '警告' },
      { id: 'm4', nickname: '赵六', avatar: '', role: 'member', checkIns: 13, missed: 0, rate: 100, status: 'normal', statusText: '正常' },
      { id: 'm5', nickname: '钱七', avatar: '', role: 'member', checkIns: 5, missed: 8, rate: 38, status: 'danger', statusText: '不合格' }
    ];
    
    const mockPendingVerifications = [
      {
        id: 'v1',
        nickname: '李四',
        avatar: '',
        checkInDate: '2026-04-03',
        notes: '今天完成了机器学习第三章的学习，了解了决策树和随机森林的原理'
      },
      {
        id: 'v2',
        nickname: '王五',
        avatar: '',
        checkInDate: '2026-04-03',
        notes: '复习了之前的代码，做了一些练习题'
      }
    ];
    
    // Calculate overall rate
    const totalRate = mockMembers.reduce((sum, m) => sum + m.rate, 0);
    const overallRate = Math.round(totalRate / mockMembers.length);
    
    this.setData({
      groupBuy: mockGroupBuy,
      members: mockMembers,
      pendingVerifications: mockPendingVerifications,
      overallRate,
      isLeader: true, // Mock as leader
      isLoading: false
    });
  },

  /**
   * Process attendance data from API
   */
  processAttendanceData(data) {
    this.setData({
      groupBuy: data.groupBuy,
      members: data.members,
      pendingVerifications: data.pendingVerifications || [],
      overallRate: data.overallRate,
      isLeader: data.isLeader,
      ruleFrequency: data.ruleFrequency === 'weekly' ? '周' : '天',
      ruleCount: data.ruleCount || 3,
      isLoading: false
    });
  },

  /**
   * Handle member tap
   */
  onMemberTap(e) {
    const memberId = e.currentTarget.dataset.id;
    wx.showToast({
      title: '查看成员详情',
      icon: 'none'
    });
  },

  /**
   * Handle approve verification
   */
  async onApproveVerification(e) {
    const verificationId = e.currentTarget.dataset.id;
    
    try {
      await put(`/checkins/${verificationId}/verify`, { approved: true });
      
      wx.showToast({
        title: '已通过审核',
        icon: 'success'
      });
      
      this.removeVerification(verificationId);
    } catch (err) {
      console.error('Approve verification failed:', err);
      // Mock success
      wx.showToast({
        title: '已通过审核',
        icon: 'success'
      });
      this.removeVerification(verificationId);
    }
  },

  /**
   * Handle reject verification
   */
  async onRejectVerification(e) {
    const verificationId = e.currentTarget.dataset.id;
    
    try {
      await put(`/checkins/${verificationId}/verify`, { approved: false });
      
      wx.showToast({
        title: '已拒绝',
        icon: 'none'
      });
      
      this.removeVerification(verificationId);
    } catch (err) {
      console.error('Reject verification failed:', err);
      // Mock success
      wx.showToast({
        title: '已拒绝',
        icon: 'none'
      });
      this.removeVerification(verificationId);
    }
  },

  /**
   * Remove verification from list
   */
  removeVerification(verificationId) {
    const pendingVerifications = this.data.pendingVerifications.filter(
      v => v.id !== verificationId
    );
    this.setData({ pendingVerifications });
  },

  /**
   * Handle view my check-ins
   */
  onViewMyCheckins() {
    wx.navigateTo({
      url: `/pages/checkin-submit/checkin-submit?group_buy_id=${this.data.groupBuyId}`
    });
  },

  /**
   * Share functionality
   */
  onShareAppMessage() {
    const { groupBuy } = this.data;
    return {
      title: groupBuy ? `${groupBuy.title} 出勤报告` : '出勤报告',
      path: `/pages/attendance-report/attendance-report?group_buy_id=${this.data.groupBuyId}`
    };
  }
});
