const { get } = require('../../utils/request.js');
const { formatRelativeTime } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    isLoading: false,
    activeCourses: [],
    recommendedCourses: [],
    hotGroupBuys: []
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
    // Refresh data when page becomes visible
    this.loadData();
  },

  /**
   * Lifecycle onPullDownRefresh
   */
  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * Load all page data
   */
  async loadData() {
    this.setData({ isLoading: true });
    
    try {
      await Promise.all([
        this.loadActiveCourses(),
        this.loadRecommendedCourses(),
        this.loadHotGroupBuys()
      ]);
    } catch (error) {
      console.error('Failed to load learning hub data:', error);
    } finally {
      this.setData({ isLoading: false });
    }
  },

  /**
   * Load active/enrolled courses
   */
  async loadActiveCourses() {
    try {
      const res = await get('/enrollments');
      
      if (res && res.data) {
        const courses = (res.data.items || []).map(item => ({
          ...item,
          lastAccessedText: item.lastAccessedAt 
            ? formatRelativeTime(item.lastAccessedAt) 
            : '未开始学习'
        }));
        
        this.setData({ activeCourses: courses });
      }
    } catch (error) {
      console.error('Failed to load active courses:', error);
      this.setData({ activeCourses: [] });
    }
  },

  /**
   * Load recommended courses
   */
  async loadRecommendedCourses() {
    try {
      const res = await get('/courses', {
        data: { category: 'recommended', limit: 6 }
      });
      
      if (res && res.data) {
        this.setData({ recommendedCourses: res.data.items || [] });
      }
    } catch (error) {
      console.error('Failed to load recommended courses:', error);
      this.setData({ recommendedCourses: [] });
    }
  },

  /**
   * Load hot group buys
   */
  async loadHotGroupBuys() {
    try {
      const res = await get('/group-buys', {
        data: { status: 'recruiting', limit: 4, sort: 'hot' }
      });
      
      if (res && res.data) {
        this.setData({ hotGroupBuys: res.data.items || [] });
      }
    } catch (error) {
      console.error('Failed to load hot group buys:', error);
      // Load mock data for demo
      this.setData({
        hotGroupBuys: [
          {
            id: 'gb_001',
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
            id: 'gb_002',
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
          }
        ]
      });
    }
  },

  /**
   * Handle course tap
   */
  onCourseTap(e) {
    const courseId = e.currentTarget.dataset.courseId || e.detail.courseId;
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${courseId}`
    });
  },

  /**
   * Handle view all courses tap
   */
  onViewAllCourses() {
    wx.navigateTo({
      url: '/pages/my-courses/my-courses'
    });
  },

  /**
   * Handle browse courses tap
   */
  onBrowseCourses() {
    wx.switchTab({
      url: '/pages/home/home'
    });
  },

  /**
   * Handle assessment tap
   */
  onAssessmentTap() {
    wx.navigateTo({
      url: '/pages/assessment-entry/assessment-entry'
    });
  },

  /**
   * Handle career report tap
   */
  onCareerReportTap() {
    wx.navigateTo({
      url: '/pages/career-report/career-report'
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
  },

  /**
   * Handle view all group buys
   */
  onViewAllGroupBuys() {
    wx.switchTab({
      url: '/pages/order-hall/order-hall'
    });
  }
});
