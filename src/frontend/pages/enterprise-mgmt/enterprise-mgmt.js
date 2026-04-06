/**
 * Enterprise Management Page (G2)
 * Enterprise dashboard with stats and quick actions
 */

const { get } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    enterprise: {
      name: '我的企业',
      logo: ''
    },
    stats: {
      publishedOrders: 0,
      activeProjects: 0,
      pendingApplications: 0,
      completedProjects: 0
    },
    recentOrders: [],
    isLoading: true
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadData();
  },

  /**
   * Lifecycle onShow
   */
  onShow() {
    this.loadData();
  },

  /**
   * Load data
   */
  async loadData() {
    try {
      const [ordersRes, appsRes] = await Promise.all([
        get('/orders', { owner: 'me', page_size: 5 }),
        get('/applications', { role: 'owner', status: 'pending' })
      ]);
      
      this.processData(ordersRes, appsRes);
    } catch (err) {
      console.error('Load data failed:', err);
      this.loadMockData();
    }
  },

  /**
   * Load mock data
   */
  loadMockData() {
    this.setData({
      enterprise: {
        name: '星辰科技有限公司',
        logo: ''
      },
      stats: {
        publishedOrders: 12,
        activeProjects: 3,
        pendingApplications: 5,
        completedProjects: 9
      },
      recentOrders: [
        {
          id: 'order_001',
          title: 'SEO优化项目需求',
          category: 'SEO优化',
          budget: { min: 5000, max: 15000 },
          timeline: '30天',
          status: 'open',
          skills: ['SEO', '关键词优化'],
          applicationCount: 8
        },
        {
          id: 'order_002',
          title: '品牌社交媒体运营',
          category: '社交媒体',
          budget: { min: 8000, max: 12000 },
          timeline: '60天',
          status: 'in_progress',
          skills: ['微信运营', '内容创作'],
          applicationCount: 0
        },
        {
          id: 'order_003',
          title: '数据报表分析',
          category: '数据分析',
          budget: { min: 3000, max: 5000 },
          timeline: '14天',
          status: 'completed',
          skills: ['Excel', '数据分析'],
          applicationCount: 0
        }
      ],
      isLoading: false
    });
  },

  /**
   * Process data from API
   */
  processData(ordersRes, appsRes) {
    const orders = ordersRes.items || ordersRes.data || [];
    const applications = appsRes.items || appsRes.data || [];
    
    const stats = {
      publishedOrders: orders.length,
      activeProjects: orders.filter(o => o.status === 'in_progress').length,
      pendingApplications: applications.length,
      completedProjects: orders.filter(o => o.status === 'completed').length
    };
    
    this.setData({
      recentOrders: orders.slice(0, 5),
      stats,
      isLoading: false
    });
  },

  /**
   * Navigate to orders
   */
  navigateToOrders(e) {
    const status = e.currentTarget.dataset.status;
    wx.navigateTo({
      url: `/pages/my-orders/my-orders${status ? '?status=' + status : ''}`
    });
  },

  /**
   * Navigate to applications
   */
  navigateToApplications() {
    wx.navigateTo({
      url: '/pages/my-orders/my-orders?tab=applications'
    });
  },

  /**
   * Navigate to projects
   */
  navigateToProjects() {
    wx.navigateTo({
      url: '/pages/my-orders/my-orders?tab=in_progress'
    });
  },

  /**
   * Navigate to stats
   */
  navigateToStats() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  /**
   * Publish demand
   */
  publishDemand() {
    wx.navigateTo({
      url: '/pages/demand-submit/demand-submit'
    });
  },

  /**
   * Handle order tap
   */
  onOrderTap(e) {
    const { orderId } = e.detail;
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?id=${orderId}`
    });
  }
});
