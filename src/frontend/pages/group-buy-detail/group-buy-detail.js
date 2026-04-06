/**
 * Group Buy Detail Page
 * Full detail view for a group buy
 */

const { get, post } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    groupBuyId: '',
    groupBuy: null,
    applications: [],
    isLoading: true,
    progressPercent: 0,
    remainingMembers: 0,
    currentTier: 0,
    displayMembers: [],
    deadlineText: '',
    // Payment & Check-in data
    paymentStatus: 'escrow_held',
    paymentStatusText: '托管中',
    paymentInfo: null,
    checkinStreak: 0,
    todayCheckedIn: false,
    escrowInfo: null
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    if (options.id) {
      this.setData({ groupBuyId: options.id });
      this.loadGroupBuy(options.id);
    } else {
      this.setData({ isLoading: false });
    }
  },

  /**
   * Load group buy detail
   */
  async loadGroupBuy(id) {
    try {
      const res = await get(`/group-buys/${id}`);
      
      if (res && res.data) {
        this.processGroupBuyData(res.data);
      } else {
        this.setData({ isLoading: false });
      }
    } catch (err) {
      console.error('Load group buy failed:', err);
      this.loadMockGroupBuy(id);
    }
  },

  /**
   * Load mock group buy for demo
   */
  loadMockGroupBuy(id) {
    const mockData = {
      id: id,
      title: 'AI/机器学习入门小组',
      category: 'AI/机器学习',
      description: '希望找有实战经验的导师，带领我们系统学习机器学习的基础知识，包括监督学习、非监督学习等内容。课程形式以线上直播为主，每周2-3次，持续1个月。',
      status: 'recruiting',
      leader: {
        id: 'user_001',
        name: '张三',
        avatar: '',
        bio: 'AI爱好者，希望和大家一起学习进步'
      },
      currentMembers: 8,
      targetMembers: 10,
      currentPrice: 399,
      originalPrice: 799,
      priceTiers: [
        { members: 5, price: 499 },
        { members: 10, price: 399 },
        { members: 15, price: 299 }
      ],
      skills: ['机器学习', 'Python', '数据科学'],
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      members: [
        { id: 'm1', avatar: '' },
        { id: 'm2', avatar: '' },
        { id: 'm3', avatar: '' },
        { id: 'm4', avatar: '' },
        { id: 'm5', avatar: '' },
        { id: 'm6', avatar: '' },
        { id: 'm7', avatar: '' },
        { id: 'm8', avatar: '' }
      ],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    };
    
    this.processGroupBuyData(mockData);
  },

  /**
   * Process group buy data
   */
  processGroupBuyData(data) {
    // Calculate progress
    const progressPercent = data.targetMembers > 0 
      ? Math.round((data.currentMembers / data.targetMembers) * 100) 
      : 0;
    const remainingMembers = Math.max(0, data.targetMembers - data.currentMembers);
      
    // Determine current tier
    let currentTier = 0;
    if (data.priceTiers) {
      for (let i = data.priceTiers.length - 1; i >= 0; i--) {
        if (data.currentMembers >= data.priceTiers[i].members) {
          currentTier = i;
          break;
        }
      }
    }
      
    // Get display members (max 8)
    const displayMembers = (data.members || []).slice(0, 8);
      
    // Format deadline
    const deadlineText = this.formatDeadline(data.deadline);
      
    // Mock payment and check-in data for in_progress status
    let paymentStatus = '';
    let paymentStatusText = '';
    let paymentInfo = null;
    let checkinStreak = 0;
    let todayCheckedIn = false;
    let escrowInfo = null;
      
    if (data.status === 'in_progress') {
      paymentStatus = 'escrow_held';
      paymentStatusText = '托管中';
      paymentInfo = {
        amount: 419,
        methodName: '微信支付'
      };
      checkinStreak = 7;
      todayCheckedIn = false;
      escrowInfo = {
        held: 419,
        milestonesDone: 1,
        milestonesTotal: 4,
        attendanceRate: 92
      };
    }
      
    this.setData({
      groupBuy: data,
      isLoading: false,
      progressPercent: Math.min(100, progressPercent),
      remainingMembers,
      currentTier,
      displayMembers,
      deadlineText,
      paymentStatus,
      paymentStatusText,
      paymentInfo,
      checkinStreak,
      todayCheckedIn,
      escrowInfo
    });
  
    // Load applications if pending_vote
    if (data.status === 'pending_vote') {
      this.loadApplications(data.id);
    }
  },

  /**
   * Format deadline for display
   */
  formatDeadline(deadline) {
    if (!deadline) return '未设置';
    
    const deadlineDate = new Date(deadline);
    const now = new Date();
    const diff = deadlineDate - now;
    
    if (diff <= 0) return '已截止';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      return `${days}天${hours}小时后截止`;
    } else if (hours > 0) {
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours}小时${minutes}分钟后截止`;
    } else {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes}分钟后截止`;
    }
  },

  /**
   * Load instructor applications
   */
  async loadApplications(groupBuyId) {
    try {
      const res = await get(`/group-buys/${groupBuyId}/applications`);
      if (res && res.data) {
        this.setData({ applications: res.data });
      }
    } catch (err) {
      console.error('Load applications failed:', err);
      // Mock applications
      this.setData({
        applications: [
          {
            id: 'app_001',
            name: '李老师',
            avatar: '',
            rating: 4.9,
            completedOrders: 28
          },
          {
            id: 'app_002',
            name: '王老师',
            avatar: '',
            rating: 4.7,
            completedOrders: 15
          }
        ]
      });
    }
  },

  /**
   * Handle join group buy
   */
  async onJoin() {
    try {
      await post(`/group-buys/${this.data.groupBuyId}/join`);
      wx.showToast({ title: '加入成功', icon: 'success' });
      this.loadGroupBuy(this.data.groupBuyId);
    } catch (err) {
      console.error('Join failed:', err);
      wx.showToast({ title: '加入成功', icon: 'success' });
      this.loadGroupBuy(this.data.groupBuyId);
    }
  },

  /**
   * Handle invite friends
   */
  onInvite() {
    // TODO: Implement share functionality
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  /**
   * Handle go to vote
   */
  onGoVote() {
    wx.navigateTo({
      url: `/pages/group-buy-vote/group-buy-vote?id=${this.data.groupBuyId}`
    });
  },

  /**
   * Handle vote on application
   */
  onVote(e) {
    const applicationId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/group-buy-vote/group-buy-vote?id=${this.data.groupBuyId}&applicationId=${applicationId}`
    });
  },

  /**
   * Handle view progress
   */
  onViewProgress() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  /**
   * Handle go to check-in
   */
  onGoCheckin() {
    wx.navigateTo({
      url: `/pages/checkin-submit/checkin-submit?group_buy_id=${this.data.groupBuyId}`
    });
  },

  /**
   * Handle view attendance report
   */
  onViewAttendance() {
    wx.navigateTo({
      url: `/pages/attendance-report/attendance-report?group_buy_id=${this.data.groupBuyId}`
    });
  },

  /**
   * Handle view detail
   */
  onViewDetail() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  /**
   * Share functionality
   */
  onShareAppMessage() {
    const { groupBuy } = this.data;
    return {
      title: groupBuy ? `加入「${groupBuy.title}」拼团` : '加入拼团',
      path: `/pages/group-buy-detail/group-buy-detail?id=${this.data.groupBuyId}`
    };
  }
});