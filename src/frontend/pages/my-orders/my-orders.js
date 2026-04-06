/**
 * My Orders Page (D3)
 * User's orders with role-based tabs
 */

const { get } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    userRole: 'opc', // 'enterprise' or 'opc'
    tabs: [],
    activeTab: '',
    orders: [],
    groupBuys: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    isLoading: true,
    isLoadingMore: false,
    isRefreshing: false,
    
    // Empty state content
    emptyTitle: '',
    emptyDesc: '',
    emptyBtn: ''
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    // Get user role
    const userRole = wx.getStorageSync('userRole') || 'opc';
    
    // Set up tabs based on role
    const tabs = this.getTabsForRole(userRole);
    
    // Get initial tab from options
    const activeTab = options.tab || tabs[0].value;
    
    this.setData({
      userRole,
      tabs,
      activeTab
    });
    
    this.loadOrders();
  },

  /**
   * Lifecycle onShow
   */
  onShow() {
    if (this.data.orders.length > 0) {
      this.refreshOrders();
    }
  },

  /**
   * Get tabs based on user role
   */
  getTabsForRole(role) {
    if (role === 'enterprise') {
      return [
        { label: '已发布', value: 'published', count: 0 },
        { label: '进行中', value: 'in_progress', count: 0 },
        { label: '已完成', value: 'completed', count: 0 },
        { label: '我的拼团', value: 'group_buys', count: 0 }
      ];
    } else {
      return [
        { label: '已申请', value: 'applied', count: 0 },
        { label: '进行中', value: 'in_progress', count: 0 },
        { label: '已完成', value: 'completed', count: 0 },
        { label: '我的拼团', value: 'group_buys', count: 0 }
      ];
    }
  },

  /**
   * Load orders
   */
  async loadOrders(append = false) {
    const { activeTab } = this.data;
    
    // If group buys tab, load group buys instead
    if (activeTab === 'group_buys') {
      return this.loadGroupBuys(append);
    }
    
    const { userRole, page, pageSize, orders } = this.data;
    
    this.updateEmptyState(activeTab);
    
    try {
      const endpoint = userRole === 'enterprise' ? '/orders' : '/applications';
      const res = await get(endpoint, {
        status: activeTab,
        owner: 'me',
        page,
        page_size: pageSize
      });
      
      const newOrders = res.items || res.data || [];
      
      this.setData({
        orders: append ? [...orders, ...newOrders] : newOrders,
        hasMore: newOrders.length >= pageSize,
        isLoading: false,
        isLoadingMore: false,
        isRefreshing: false
      });
      
      this.updateTabCounts();
    } catch (err) {
      console.error('Load orders failed:', err);
      this.loadMockOrders(append);
    }
  },

  /**
   * Load mock orders
   */
  loadMockOrders(append) {
    const { userRole, activeTab, page, pageSize, orders } = this.data;
    
    const mockOrders = this.generateMockOrders(userRole, activeTab, page, pageSize);
    
    this.setData({
      orders: append ? [...orders, ...mockOrders] : mockOrders,
      hasMore: page < 2,
      isLoading: false,
      isLoadingMore: false,
      isRefreshing: false
    });
    
    this.updateEmptyState(activeTab);
  },

  /**
   * Generate mock orders
   */
  generateMockOrders(role, status, page, pageSize) {
    const categories = ['SEO优化', '社交媒体', '内容营销'];
    const statusMap = {
      'published': 'open',
      'applied': 'open',
      'in_progress': 'in_progress',
      'completed': 'completed'
    };
    
    const orders = [];
    const startIndex = (page - 1) * pageSize;
    
    for (let i = 0; i < pageSize; i++) {
      const cat = categories[Math.floor(Math.random() * categories.length)];
      
      orders.push({
        id: `order_${startIndex + i}`,
        title: `${cat}项目 - ${(startIndex + i + 1).toString().padStart(3, '0')}`,
        category: cat,
        budget: {
          min: Math.floor(Math.random() * 5 + 1) * 1000,
          max: Math.floor(Math.random() * 10 + 5) * 1000
        },
        timeline: `${Math.floor(Math.random() * 20 + 5)}天`,
        status: statusMap[status] || 'open',
        skills: ['技能1', '技能2'],
        publisher: role === 'opc' ? { name: '企业A', avatar: '' } : null,
        publishedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        applicationCount: Math.floor(Math.random() * 10)
      });
    }
    
    return orders;
  },

  /**
   * Update empty state content
   */
  updateEmptyState(tab) {
    const { userRole } = this.data;
    const emptyStates = {
      enterprise: {
        published: { title: '暂无发布的需求', desc: '发布您的第一个需求，找到合适的OPC', btn: '发布需求' },
        in_progress: { title: '暂无进行中的项目', desc: '当有OPC接单后，项目会显示在这里', btn: '' },
        completed: { title: '暂无已完成的项目', desc: '完成的项目会显示在这里', btn: '' },
        group_buys: { title: '暂无参与的拼团', desc: '发起或加入一个拼团吧', btn: '发起拼团' }
      },
      opc: {
        applied: { title: '暂无申请记录', desc: '去需求大厅找找感兴趣的项目吧', btn: '去需求大厅' },
        in_progress: { title: '暂无进行中的项目', desc: '申请通过后，项目会显示在这里', btn: '' },
        completed: { title: '暂无已完成的项目', desc: '完成的项目会显示在这里', btn: '' },
        group_buys: { title: '暂无参与的拼团', desc: '去学习中心看看有什么热门拼团', btn: '去看看' }
      }
    };
    
    const state = emptyStates[userRole][tab];
    this.setData({
      emptyTitle: state.title,
      emptyDesc: state.desc,
      emptyBtn: state.btn
    });
  },

  /**
   * Update tab counts
   */
  updateTabCounts() {
    const { tabs } = this.data;
    // In real app, this would fetch counts from API
    this.setData({ tabs });
  },

  /**
   * Handle tab change
   */
  onTabChange(e) {
    const { value } = e.currentTarget.dataset;
    
    if (value !== this.data.activeTab) {
      this.setData({
        activeTab: value,
        page: 1,
        isLoading: true,
        orders: []
      });
      this.loadOrders();
    }
  },

  /**
   * Handle refresh
   */
  onRefresh() {
    this.setData({
      isRefreshing: true,
      page: 1
    });
    this.loadOrders();
  },

  /**
   * Handle load more
   */
  onLoadMore() {
    if (this.data.isLoadingMore || !this.data.hasMore) return;
    
    this.setData({
      isLoadingMore: true,
      page: this.data.page + 1
    });
    this.loadOrders(true);
  },

  /**
   * Handle order tap
   */
  onOrderTap(e) {
    const { orderId } = e.detail;
    const { userRole, activeTab } = this.data;
    
    if (activeTab === 'in_progress') {
      // Go to order progress page
      wx.navigateTo({
        url: `/pages/order-progress/order-progress?id=${orderId}`
      });
    } else {
      // Go to order detail
      wx.navigateTo({
        url: `/pages/order-detail/order-detail?id=${orderId}`
      });
    }
  },

  /**
   * Handle empty state action
   */
  onEmptyAction() {
    const { userRole, activeTab } = this.data;
    
    if (userRole === 'enterprise' && activeTab === 'published') {
      wx.navigateTo({
        url: '/pages/demand-submit/demand-submit'
      });
    } else if (userRole === 'opc' && activeTab === 'applied') {
      wx.switchTab({
        url: '/pages/order-hall/order-hall'
      });
    } else if (activeTab === 'group_buys') {
      if (userRole === 'enterprise') {
        wx.navigateTo({
          url: '/pages/group-buy-create/group-buy-create'
        });
      } else {
        wx.switchTab({
          url: '/pages/learning-hub/learning-hub'
        });
      }
    }
  },

  /**
   * Load group buys
   */
  async loadGroupBuys(append = false) {
    const { page, pageSize, groupBuys } = this.data;
    
    this.updateEmptyState('group_buys');
    
    try {
      const res = await get('/group-buys/my');
      
      const newGroupBuys = res.items || res.data || [];
      
      this.setData({
        groupBuys: append ? [...groupBuys, ...newGroupBuys] : newGroupBuys,
        hasMore: newGroupBuys.length >= pageSize,
        isLoading: false,
        isLoadingMore: false,
        isRefreshing: false
      });
    } catch (err) {
      console.error('Load group buys failed:', err);
      this.loadMockGroupBuys(append);
    }
  },

  /**
   * Load mock group buys for demo
   */
  loadMockGroupBuys(append) {
    const { page, pageSize, groupBuys } = this.data;
    
    const mockGroupBuys = [
      {
        id: 'gb_my_1',
        title: 'AI/机器学习入门小组',
        category: 'AI/机器学习',
        leaderName: '我',
        leaderAvatar: '',
        currentMembers: 8,
        targetMembers: 10,
        currentPrice: 399,
        originalPrice: 799,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'recruiting',
        role: 'leader'
      },
      {
        id: 'gb_my_2',
        title: 'Python数据分析实战',
        category: '数据分析',
        leaderName: '李四',
        leaderAvatar: '',
        currentMembers: 12,
        targetMembers: 15,
        currentPrice: 299,
        originalPrice: 599,
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'in_progress',
        role: 'member'
      }
    ];
    
    this.setData({
      groupBuys: append ? [...groupBuys, ...mockGroupBuys] : mockGroupBuys,
      hasMore: false,
      isLoading: false,
      isLoadingMore: false,
      isRefreshing: false
    });
  },

  /**
   * Handle group buy tap
   */
  onGroupBuyTap(e) {
    const { groupBuyId } = e.detail;
    wx.navigateTo({
      url: `/pages/group-buy-detail/group-buy-detail?id=${groupBuyId}`
    });
  }
});
