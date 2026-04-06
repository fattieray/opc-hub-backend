/**
 * Order Hall Page (D1)
 * Order marketplace with filtering and sorting
 */

const { get } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    // Categories
    categories: [
      { label: '全部', value: '' },
      { label: 'SEO优化', value: 'seo' },
      { label: '社交媒体', value: 'social' },
      { label: '内容营销', value: 'content' },
      { label: '数据分析', value: 'data' },
      { label: '品牌策划', value: 'brand' },
      { label: '学习团购', value: 'group_buy' }
    ],
    activeCategory: '',
    
    // Sort options
    sortOptions: [
      { label: '最新发布', value: 'newest' },
      { label: '预算最高', value: 'budget_high' },
      { label: '截止最近', value: 'deadline' }
    ],
    activeSort: 'newest',
    
    // Orders
    orders: [],
    
    // Group Buys (when category is group_buy)
    groupBuys: [],
    
    // Pagination
    page: 1,
    pageSize: 10,
    hasMore: true,
    
    // Loading states
    isLoading: true,
    isLoadingMore: false,
    isRefreshing: false,
    
    // User role
    isEnterprise: false
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    // Check user role
    const userRole = wx.getStorageSync('userRole');
    this.setData({
      isEnterprise: userRole === 'enterprise'
    });
    
    // Get category from options
    if (options.category) {
      this.setData({ activeCategory: options.category });
    }
    
    // Load orders
    this.loadOrders();
  },

  /**
   * Lifecycle onShow
   */
  onShow() {
    // Refresh list when page shows
    if (this.data.orders.length > 0) {
      this.refreshOrders();
    }
  },

  /**
   * Load orders from API
   */
  async loadOrders(append = false) {
    const { activeCategory } = this.data;
    
    // If group buy category, load group buys instead
    if (activeCategory === 'group_buy') {
      return this.loadGroupBuys(append);
    }
    
    const { activeSort, page, pageSize, orders } = this.data;
    
    try {
      const res = await get('/orders', {
        category: activeCategory,
        sort: activeSort,
        page: page,
        page_size: pageSize
      });
      
      const newOrders = res.items || res.data || [];
      const total = res.total || 0;
      
      this.setData({
        orders: append ? [...orders, ...newOrders] : newOrders,
        hasMore: newOrders.length >= pageSize,
        isLoading: false,
        isLoadingMore: false,
        isRefreshing: false
      });
    } catch (err) {
      console.error('Load orders failed:', err);
      this.setData({
        isLoading: false,
        isLoadingMore: false,
        isRefreshing: false
      });
      
      // Load mock data for demo
      this.loadMockOrders(append);
    }
  },

  /**
   * Load mock orders for demo
   */
  loadMockOrders(append) {
    const { page, pageSize, orders, activeCategory } = this.data;
    
    // Generate mock orders
    const mockOrders = this.generateMockOrders(activeCategory, page, pageSize);
    
    this.setData({
      orders: append ? [...orders, ...mockOrders] : mockOrders,
      hasMore: page < 3, // Mock: 3 pages max
      isLoading: false,
      isLoadingMore: false,
      isRefreshing: false
    });
  },

  /**
   * Load group buys
   */
  async loadGroupBuys(append = false) {
    const { page, pageSize, groupBuys } = this.data;
    
    try {
      const res = await get('/group-buys', {
        status: 'recruiting',
        page: page,
        page_size: pageSize
      });
      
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
        id: `gb_${page}_1`,
        title: 'AI/机器学习入门小组',
        category: 'AI/机器学习',
        leaderName: '张三',
        leaderAvatar: '',
        currentMembers: 8,
        targetMembers: 10,
        currentPrice: 399,
        originalPrice: 799,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'recruiting'
      },
      {
        id: `gb_${page}_2`,
        title: 'Python数据分析实战',
        category: '数据分析',
        leaderName: '李四',
        leaderAvatar: '',
        currentMembers: 12,
        targetMembers: 15,
        currentPrice: 299,
        originalPrice: 599,
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'recruiting'
      },
      {
        id: `gb_${page}_3`,
        title: '前端进阶训练营',
        category: '前端开发',
        leaderName: '王五',
        leaderAvatar: '',
        currentMembers: 15,
        targetMembers: 20,
        currentPrice: 199,
        originalPrice: 499,
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'recruiting'
      }
    ];
    
    this.setData({
      groupBuys: append ? [...groupBuys, ...mockGroupBuys] : mockGroupBuys,
      hasMore: page < 2,
      isLoading: false,
      isLoadingMore: false,
      isRefreshing: false
    });
  },

  /**
   * Generate mock orders
   */
  generateMockOrders(category, page, pageSize) {
    const categories = ['SEO优化', '社交媒体', '内容营销', '数据分析', '品牌策划'];
    const skills = [
      ['SEO', '关键词优化', '网站分析'],
      ['微信运营', '微博营销', '短视频运营'],
      ['文案策划', '内容创作', '公众号运营'],
      ['数据分析', 'Python', 'SQL'],
      ['品牌定位', 'VI设计', '营销策划']
    ];
    
    const orders = [];
    const startIndex = (page - 1) * pageSize;
    
    for (let i = 0; i < pageSize; i++) {
      const catIndex = Math.floor(Math.random() * categories.length);
      const cat = categories[catIndex];
      
      // Filter by category if specified
      if (category) {
        const catMap = {
          'seo': 'SEO优化',
          'social': '社交媒体',
          'content': '内容营销',
          'data': '数据分析',
          'brand': '品牌策划'
        };
        if (catMap[category] !== cat) continue;
      }
      
      orders.push({
        id: `order_${startIndex + i}`,
        title: `${cat}项目需求 - ${(startIndex + i + 1).toString().padStart(3, '0')}`,
        category: cat,
        budget: {
          min: Math.floor(Math.random() * 5 + 1) * 1000,
          max: Math.floor(Math.random() * 10 + 5) * 1000
        },
        timeline: `${Math.floor(Math.random() * 20 + 5)}天`,
        status: 'open',
        skills: skills[catIndex].slice(0, Math.floor(Math.random() * 2) + 1),
        publisher: {
          name: `企业${String.fromCharCode(65 + (startIndex + i) % 26)}`,
          avatar: ''
        },
        publishedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        applicationCount: Math.floor(Math.random() * 20)
      });
    }
    
    return orders;
  },

  /**
   * Refresh orders
   */
  refreshOrders() {
    this.setData({
      page: 1,
      hasMore: true
    });
    this.loadOrders();
  },

  /**
   * Handle category change
   */
  onCategoryChange(e) {
    const { value } = e.currentTarget.dataset;
    
    if (value !== this.data.activeCategory) {
      this.setData({
        activeCategory: value,
        page: 1,
        isLoading: true,
        orders: []
      });
      this.loadOrders();
    }
  },

  /**
   * Handle sort change
   */
  onSortChange(e) {
    const { value } = e.currentTarget.dataset;
    
    if (value !== this.data.activeSort) {
      this.setData({
        activeSort: value,
        page: 1,
        isLoading: true,
        orders: []
      });
      this.loadOrders();
    }
  },

  /**
   * Handle pull to refresh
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
   * Handle order card tap
   */
  onOrderTap(e) {
    const { orderId } = e.detail;
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?id=${orderId}`
    });
  },

  /**
   * Handle group buy card tap
   */
  onGroupBuyTap(e) {
    const { groupBuyId } = e.detail;
    wx.navigateTo({
      url: `/pages/group-buy-detail/group-buy-detail?id=${groupBuyId}`
    });
  },

  /**
   * Handle publish button tap
   */
  onPublishTap() {
    wx.navigateTo({
      url: '/pages/demand-submit/demand-submit'
    });
  }
});
