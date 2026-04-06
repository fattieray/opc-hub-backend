const { get } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    // Category tabs
    activeTab: 'all',
    tabs: [
      { key: 'all', label: '全部' },
      { key: 'course', label: '课程' },
      { key: 'order', label: '需求' },
      { key: 'opc', label: 'OPC' }
    ],
    
    // Feed data
    feedItems: [],
    isLoading: false,
    isLoadingMore: false,
    hasMore: true,
    page: 1,
    pageSize: 10,
    
    // Search
    trendingKeywords: []
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadFeed();
    this.loadTrendingKeywords();
  },

  /**
   * Lifecycle onPullDownRefresh
   */
  onPullDownRefresh() {
    this.refreshFeed();
  },

  /**
   * Lifecycle onReachBottom
   */
  onReachBottom() {
    if (this.data.hasMore && !this.data.isLoadingMore) {
      this.loadMoreFeed();
    }
  },

  /**
   * Load feed data
   */
  async loadFeed() {
    this.setData({ isLoading: true });
    
    try {
      const { activeTab, page, pageSize } = this.data;
      const category = activeTab === 'all' ? '' : activeTab;
      
      const res = await get('/feed', {
        data: { 
          category, 
          page, 
          page_size: pageSize 
        }
      });
      
      if (res && res.data) {
        const newItems = res.data.items || [];
        this.setData({
          feedItems: newItems,
          hasMore: newItems.length === pageSize,
          isLoading: false
        });
      } else {
        this.setData({
          feedItems: [],
          hasMore: false,
          isLoading: false
        });
      }
    } catch (error) {
      console.error('Failed to load feed:', error);
      this.setData({ isLoading: false });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  /**
   * Refresh feed (pull down)
   */
  async refreshFeed() {
    this.setData({ page: 1 });
    await this.loadFeed();
    wx.stopPullDownRefresh();
  },

  /**
   * Load more feed items
   */
  async loadMoreFeed() {
    if (this.data.isLoadingMore) return;
    
    this.setData({ isLoadingMore: true });
    
    try {
      const nextPage = this.data.page + 1;
      const { activeTab, pageSize, feedItems } = this.data;
      const category = activeTab === 'all' ? '' : activeTab;
      
      const res = await get('/feed', {
        data: { 
          category, 
          page: nextPage, 
          page_size: pageSize 
        }
      });
      
      if (res && res.data) {
        const newItems = res.data.items || [];
        this.setData({
          feedItems: [...feedItems, ...newItems],
          page: nextPage,
          hasMore: newItems.length === pageSize,
          isLoadingMore: false
        });
      } else {
        this.setData({
          hasMore: false,
          isLoadingMore: false
        });
      }
    } catch (error) {
      console.error('Failed to load more feed:', error);
      this.setData({ isLoadingMore: false });
    }
  },

  /**
   * Load trending search keywords
   */
  async loadTrendingKeywords() {
    try {
      const res = await get('/search/trending');
      if (res && res.data) {
        this.setData({
          trendingKeywords: res.data.keywords || []
        });
      }
    } catch (error) {
      console.error('Failed to load trending keywords:', error);
    }
  },

  /**
   * Handle tab change
   */
  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === this.data.activeTab) return;
    
    this.setData({
      activeTab: tab,
      page: 1,
      feedItems: [],
      hasMore: true
    }, () => {
      this.loadFeed();
    });
  },

  /**
   * Handle search bar tap
   */
  onSearchTap() {
    wx.navigateTo({
      url: '/pages/search/search'
    });
  },

  /**
   * Handle item tap (generic)
   */
  onItemTap(e) {
    const { item } = e.detail;
    
    switch (item.type) {
      case 'order':
        this.navigateToOrderDetail(item.id);
        break;
      case 'course':
        this.navigateToCourseDetail(item.id);
        break;
      case 'opc':
        this.navigateToOpcProfile(item.id);
        break;
      case 'group_buy':
        this.navigateToGroupBuyDetail(item.id);
        break;
    }
  },

  /**
   * Handle order card tap
   */
  onOrderTap(e) {
    const { orderId } = e.detail;
    this.navigateToOrderDetail(orderId);
  },

  /**
   * Handle course card tap
   */
  onCourseTap(e) {
    const { courseId } = e.detail;
    this.navigateToCourseDetail(courseId);
  },

  /**
   * Handle OPC card tap
   */
  onOpcTap(e) {
    const { userId } = e.detail;
    this.navigateToOpcProfile(userId);
  },

  /**
   * Handle group buy card tap
   */
  onGroupBuyTap(e) {
    const { groupBuyId } = e.detail;
    this.navigateToGroupBuyDetail(groupBuyId);
  },

  /**
   * Navigate to order detail
   */
  navigateToOrderDetail(orderId) {
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?id=${orderId}`
    });
  },

  /**
   * Navigate to course detail
   */
  navigateToCourseDetail(courseId) {
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${courseId}`
    });
  },

  /**
   * Navigate to OPC profile
   */
  navigateToOpcProfile(userId) {
    wx.navigateTo({
      url: `/pages/profile-detail/profile-detail?id=${userId}`
    });
  },

  /**
   * Navigate to group buy detail
   */
  navigateToGroupBuyDetail(groupBuyId) {
    wx.navigateTo({
      url: `/pages/group-buy-detail/group-buy-detail?id=${groupBuyId}`
    });
  }
});
