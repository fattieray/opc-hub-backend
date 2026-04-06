/**
 * Order Detail Page (D2)
 * Order detail with poster info and application
 */

const { get, post } = require('../../utils/request.js');
const { formatCurrency, formatPriceRange, formatDate } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    orderId: '',
    order: null,
    applications: [],
    isLoading: true,
    isOwner: false,
    isCollected: false,
    showApplyModal: false,
    statusText: '',
    statusColor: '',
    formattedBudget: '',
    formattedDeadline: ''
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    if (options.id) {
      this.setData({ orderId: options.id });
      this.loadOrderDetail(options.id);
    }
  },

  /**
   * Load order detail
   */
  async loadOrderDetail(orderId) {
    try {
      const res = await get(`/orders/${orderId}`);
      this.setOrderData(res);
    } catch (err) {
      console.error('Load order detail failed:', err);
      // Load mock data
      this.loadMockOrderDetail(orderId);
    }
  },

  /**
   * Load mock order detail
   */
  loadMockOrderDetail(orderId) {
    const mockOrder = {
      id: orderId,
      title: 'SEO优化项目需求 - 品牌官网关键词排名提升',
      category: 'SEO优化',
      status: 'open',
      budget: {
        min: 5000,
        max: 15000
      },
      timeline: '30天',
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      description: '我们是一家新兴品牌，需要专业的SEO团队帮助优化官网关键词排名。目标是让3-5个核心关键词在百度首页出现。具体要求：\n\n1. 网站现状分析\n2. 关键词策略制定\n3. 站内优化方案\n4. 外链建设\n5. 定期效果报告',
      skills: ['SEO', '关键词优化', '网站分析'],
      publisher: {
        id: 'user_001',
        name: '星辰科技',
        avatar: '',
        verified: true,
        orderCount: 12
      },
      applicationCount: 5,
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    };

    const mockApplications = [
      { id: 'app_1', user: { name: '张三', avatar: '' }, quote: 8000 },
      { id: 'app_2', user: { name: '李四', avatar: '' }, quote: 10000 }
    ];

    this.setOrderData({
      ...mockOrder,
      applications: mockApplications
    });

    // Check if owner (mock: not owner)
    const userId = wx.getStorageSync('userId');
    this.setData({
      isOwner: mockOrder.publisher.id === userId
    });
  },

  /**
   * Set order data and format
   */
  setOrderData(data) {
    const statusMap = {
      'open': { text: '招募中', color: 'green' },
      'in_progress': { text: '进行中', color: 'coral' },
      'completed': { text: '已完成', color: 'gray' },
      'cancelled': { text: '已取消', color: 'gray' }
    };

    const status = statusMap[data.status] || statusMap['open'];

    this.setData({
      order: data,
      applications: data.applications || [],
      isLoading: false,
      statusText: status.text,
      statusColor: status.color,
      formattedBudget: data.budget ? formatPriceRange(data.budget.min, data.budget.max) : '面议',
      formattedDeadline: data.deadline ? formatDate(data.deadline, 'YYYY年MM月DD日') : ''
    });
  },

  /**
   * Handle collect tap
   */
  onCollectTap() {
    this.setData({
      isCollected: !this.data.isCollected
    });
    
    wx.showToast({
      title: this.data.isCollected ? '已收藏' : '已取消收藏',
      icon: 'success'
    });
  },

  /**
   * Handle apply tap
   */
  onApplyTap() {
    this.setData({ showApplyModal: true });
  },

  /**
   * Confirm apply
   */
  async confirmApply() {
    this.setData({ showApplyModal: false });
    
    wx.navigateTo({
      url: `/pages/order-apply/order-apply?id=${this.data.orderId}`
    });
  },

  /**
   * Cancel apply
   */
  cancelApply() {
    this.setData({ showApplyModal: false });
  },

  /**
   * Handle edit tap (for owner)
   */
  onEditTap() {
    wx.navigateTo({
      url: `/pages/demand-submit/demand-submit?id=${this.data.orderId}&mode=edit`
    });
  },

  /**
   * Handle manage applications tap
   */
  onManageTap() {
    wx.navigateTo({
      url: `/pages/my-orders/my-orders?tab=applications&orderId=${this.data.orderId}`
    });
  },

  /**
   * View all applications
   */
  viewApplications() {
    wx.navigateTo({
      url: `/pages/my-orders/my-orders?tab=applications&orderId=${this.data.orderId}`
    });
  },

  /**
   * Handle back tap
   */
  onBackTap() {
    wx.navigateBack();
  }
});
