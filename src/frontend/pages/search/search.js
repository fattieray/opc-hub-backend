/**
 * Search Page
 * Search functionality with trending, recent searches, and results
 */

const { get, del } = require('../../utils/request.js');

// Search result tabs
const RESULT_TABS = [
  { key: 'all', label: '全部' },
  { key: 'course', label: '课程' },
  { key: 'order', label: '需求' },
  { key: 'opc', label: 'OPC' }
];

Page({
  /**
   * Page initial data
   */
  data: {
    // Search input
    keyword: '',
    // Has searched
    hasSearched: false,
    // Search loading
    loading: false,
    // Trending searches
    trendingSearches: [],
    // Recent searches
    recentSearches: [],
    // Search results
    results: {
      courses: [],
      orders: [],
      opcs: []
    },
    // Result tabs
    resultTabs: RESULT_TABS,
    activeTab: 'all',
    // Pagination
    page: 1,
    pageSize: 10,
    hasMore: true,
    // Empty state
    isEmpty: false
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadTrendingSearches();
    this.loadRecentSearches();
  },

  /**
   * Lifecycle onShow
   */
  onShow() {
    // Refresh recent searches when page shows
    this.loadRecentSearches();
  },

  /**
   * Load trending searches
   */
  async loadTrendingSearches() {
    try {
      const res = await get('/search/trending');
      if (res && res.trending) {
        this.setData({
          trendingSearches: res.trending.map((item, index) => ({
            ...item,
            rank: index + 1
          }))
        });
      }
    } catch (err) {
      console.error('Failed to load trending searches:', err);
      // Use mock data if API fails
      this.setData({
        trendingSearches: [
          { keyword: 'Python入门', count: 1250 },
          { keyword: 'UI设计', count: 980 },
          { keyword: '小程序开发', count: 856 },
          { keyword: '产品经理', count: 723 },
          { keyword: '数据分析', count: 654 },
          { keyword: '前端开发', count: 521 },
          { keyword: 'Java后端', count: 489 },
          { keyword: '品牌设计', count: 367 }
        ].map((item, index) => ({ ...item, rank: index + 1 }))
      });
    }
  },

  /**
   * Load recent searches
   */
  async loadRecentSearches() {
    try {
      const res = await get('/search/recent');
      if (res && res.recent) {
        this.setData({
          recentSearches: res.recent
        });
      }
    } catch (err) {
      console.error('Failed to load recent searches:', err);
      // Use local storage as fallback
      const localRecent = wx.getStorageSync('recentSearches') || [];
      this.setData({ recentSearches: localRecent });
    }
  },

  /**
   * Save search to recent
   */
  async saveRecentSearch(keyword) {
    if (!keyword.trim()) return;
    
    try {
      // API will handle saving, just refresh the list
      this.loadRecentSearches();
    } catch (err) {
      // Fallback to local storage
      let recent = wx.getStorageSync('recentSearches') || [];
      recent = recent.filter(item => item !== keyword);
      recent.unshift(keyword);
      recent = recent.slice(0, 10);
      wx.setStorageSync('recentSearches', recent);
      this.setData({ recentSearches: recent });
    }
  },

  /**
   * Clear all recent searches
   */
  async clearRecentSearches() {
    wx.showModal({
      title: '清除历史',
      content: '确定要清除所有搜索历史吗？',
      confirmColor: '#FF4059',
      success: async (res) => {
        if (res.confirm) {
          try {
            await del('/search/recent');
            this.setData({ recentSearches: [] });
          } catch (err) {
            // Fallback to local storage
            wx.removeStorageSync('recentSearches');
            this.setData({ recentSearches: [] });
          }
        }
      }
    });
  },

  /**
   * Handle input change
   */
  onInputChange(e) {
    this.setData({
      keyword: e.detail.value
    });
  },

  /**
   * Handle input confirm (keyboard search)
   */
  onInputConfirm() {
    this.performSearch();
  },

  /**
   * Handle search button tap
   */
  onSearchTap() {
    this.performSearch();
  },

  /**
   * Handle trending search tap
   */
  onTrendingTap(e) {
    const { keyword } = e.currentTarget.dataset;
    this.setData({ keyword }, () => {
      this.performSearch();
    });
  },

  /**
   * Handle recent search tap
   */
  onRecentTap(e) {
    const { keyword } = e.currentTarget.dataset;
    this.setData({ keyword }, () => {
      this.performSearch();
    });
  },

  /**
   * Handle recent search delete
   */
  onRecentDelete(e) {
    const { keyword, index } = e.currentTarget.dataset;
    
    const recentSearches = [...this.data.recentSearches];
    recentSearches.splice(index, 1);
    
    this.setData({ recentSearches });
    
    // Update local storage
    wx.setStorageSync('recentSearches', recentSearches);
  },

  /**
   * Perform search
   */
  async performSearch() {
    const keyword = this.data.keyword.trim();
    if (!keyword) {
      wx.showToast({
        title: '请输入搜索关键词',
        icon: 'none'
      });
      return;
    }
    
    // Save to recent
    this.saveRecentSearch(keyword);
    
    this.setData({
      hasSearched: true,
      loading: true,
      page: 1,
      hasMore: true,
      results: { courses: [], orders: [], opcs: [] },
      isEmpty: false
    });
    
    try {
      const params = {
        q: keyword,
        page: 1,
        page_size: this.data.pageSize
      };
      
      // Add type filter if not 'all'
      if (this.data.activeTab !== 'all') {
        params.type = this.data.activeTab;
      }
      
      const res = await get('/search', { data: params });
      
      if (res) {
        const results = {
          courses: res.courses || [],
          orders: res.orders || [],
          opcs: res.opcs || []
        };
        
        const totalCount = results.courses.length + results.orders.length + results.opcs.length;
        
        this.setData({
          results,
          isEmpty: totalCount === 0,
          page: 2,
          hasMore: res.has_more || false,
          loading: false
        });
      }
    } catch (err) {
      console.error('Search failed:', err);
      this.setData({
        loading: false,
        isEmpty: true
      });
      
      wx.showToast({
        title: '搜索失败，请重试',
        icon: 'none'
      });
    }
  },

  /**
   * Handle result tab change
   */
  onTabChange(e) {
    const { key } = e.currentTarget.dataset;
    if (key === this.data.activeTab) return;
    
    this.setData({
      activeTab: key,
      page: 1,
      hasMore: true
    }, () => {
      if (this.data.hasSearched) {
        this.performSearch();
      }
    });
  },

  /**
   * Handle course card tap
   */
  onCourseTap(e) {
    const { courseId } = e.detail;
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${courseId}`
    });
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
   * Handle OPC card tap
   */
  onOpcTap(e) {
    const { userId } = e.detail;
    wx.navigateTo({
      url: `/pages/opc-profile/opc-profile?id=${userId}`
    });
  },

  /**
   * Clear search and go back to default state
   */
  onClearSearch() {
    this.setData({
      keyword: '',
      hasSearched: false,
      results: { courses: [], orders: [], opcs: [] },
      activeTab: 'all'
    });
  },

  /**
   * Load more results
   */
  async loadMore() {
    if (this.data.loading || !this.data.hasMore) return;
    
    this.setData({ loading: true });
    
    try {
      const params = {
        q: this.data.keyword,
        page: this.data.page,
        page_size: this.data.pageSize
      };
      
      if (this.data.activeTab !== 'all') {
        params.type = this.data.activeTab;
      }
      
      const res = await get('/search', { data: params });
      
      if (res) {
        const results = {
          courses: [...this.data.results.courses, ...(res.courses || [])],
          orders: [...this.data.results.orders, ...(res.orders || [])],
          opcs: [...this.data.results.opcs, ...(res.opcs || [])]
        };
        
        this.setData({
          results,
          page: this.data.page + 1,
          hasMore: res.has_more || false,
          loading: false
        });
      }
    } catch (err) {
      console.error('Failed to load more results:', err);
      this.setData({ loading: false });
    }
  }
});
