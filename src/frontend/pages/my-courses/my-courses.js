const { get } = require('../../utils/request.js');
const { formatRelativeTime } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    activeTab: 'in_progress',
    courses: [],
    isLoading: false,
    isLoadingMore: false,
    hasMore: true,
    page: 1,
    pageSize: 10,
    inProgressCount: 0,
    completedCount: 0
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    // Check if tab is specified in options
    if (options.tab) {
      this.setData({ activeTab: options.tab });
    }
    this.loadCourses();
    this.loadCourseCounts();
  },

  /**
   * Lifecycle onPullDownRefresh
   */
  onPullDownRefresh() {
    this.setData({ page: 1 });
    Promise.all([
      this.loadCourses(),
      this.loadCourseCounts()
    ]).then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * Lifecycle onReachBottom
   */
  onReachBottom() {
    if (this.data.hasMore && !this.data.isLoadingMore) {
      this.loadMoreCourses();
    }
  },

  /**
   * Load course counts for badges
   */
  async loadCourseCounts() {
    try {
      const res = await get('/enrollments/counts');
      if (res && res.data) {
        this.setData({
          inProgressCount: res.data.in_progress || 0,
          completedCount: res.data.completed || 0
        });
      }
    } catch (error) {
      console.error('Failed to load course counts:', error);
    }
  },

  /**
   * Load courses
   */
  async loadCourses() {
    this.setData({ isLoading: true });
    
    try {
      const { activeTab, page, pageSize } = this.data;
      const status = activeTab === 'in_progress' ? 'active' : 'completed';
      
      const res = await get('/enrollments', {
        data: { 
          status, 
          page, 
          page_size: pageSize 
        }
      });
      
      if (res && res.data) {
        const courses = (res.data.items || []).map(item => ({
          ...item,
          isCompleted: activeTab === 'completed',
          lastAccessedText: item.lastAccessedAt 
            ? formatRelativeTime(item.lastAccessedAt)
            : null
        }));
        
        this.setData({
          courses,
          hasMore: courses.length === pageSize,
          isLoading: false
        });
      } else {
        this.setData({
          courses: [],
          hasMore: false,
          isLoading: false
        });
      }
    } catch (error) {
      console.error('Failed to load courses:', error);
      this.setData({ isLoading: false });
      
      // Set mock data for demo
      this.setMockData();
    }
  },

  /**
   * Set mock data for demo
   */
  setMockData() {
    const mockCourses = this.data.activeTab === 'in_progress' ? [
      {
        id: '1',
        title: '微信小程序开发实战',
        provider: '腾讯课堂',
        progress: 65,
        coverImage: '',
        lastAccessedAt: new Date(Date.now() - 86400000).toISOString(),
        lastAccessedText: '1天前'
      },
      {
        id: '2',
        title: 'UI/UX设计基础',
        provider: '网易云课堂',
        progress: 30,
        coverImage: '',
        lastAccessedAt: new Date(Date.now() - 172800000).toISOString(),
        lastAccessedText: '2天前'
      },
      {
        id: '3',
        title: 'Python数据分析入门',
        provider: '慕课网',
        progress: 10,
        coverImage: '',
        lastAccessedAt: null,
        lastAccessedText: null
      }
    ] : [
      {
        id: '4',
        title: 'JavaScript高级程序设计',
        provider: '极客时间',
        progress: 100,
        coverImage: '',
        isCompleted: true,
        lastAccessedAt: new Date(Date.now() - 604800000).toISOString(),
        lastAccessedText: '7天前'
      }
    ];
    
    this.setData({
      courses: mockCourses,
      inProgressCount: 3,
      completedCount: 1
    });
  },

  /**
   * Load more courses
   */
  async loadMoreCourses() {
    if (this.data.isLoadingMore) return;
    
    this.setData({ isLoadingMore: true });
    
    try {
      const nextPage = this.data.page + 1;
      const { activeTab, pageSize, courses } = this.data;
      const status = activeTab === 'in_progress' ? 'active' : 'completed';
      
      const res = await get('/enrollments', {
        data: { 
          status, 
          page: nextPage, 
          page_size: pageSize 
        }
      });
      
      if (res && res.data) {
        const newCourses = (res.data.items || []).map(item => ({
          ...item,
          isCompleted: activeTab === 'completed',
          lastAccessedText: item.lastAccessedAt 
            ? formatRelativeTime(item.lastAccessedAt)
            : null
        }));
        
        this.setData({
          courses: [...courses, ...newCourses],
          page: nextPage,
          hasMore: newCourses.length === pageSize,
          isLoadingMore: false
        });
      } else {
        this.setData({
          hasMore: false,
          isLoadingMore: false
        });
      }
    } catch (error) {
      console.error('Failed to load more courses:', error);
      this.setData({ isLoadingMore: false });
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
      courses: [],
      hasMore: true
    }, () => {
      this.loadCourses();
    });
  },

  /**
   * Handle course tap
   */
  onCourseTap(e) {
    const courseId = e.currentTarget.dataset.courseId;
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${courseId}`
    });
  },

  /**
   * Handle browse courses tap
   */
  onBrowseCourses() {
    wx.switchTab({
      url: '/pages/home/home'
    });
  }
});
