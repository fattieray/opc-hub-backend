const { get, post } = require('../../utils/request.js');
const { formatCurrency, formatVideoDuration } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    courseId: '',
    isLoading: false,
    course: null,
    lessons: [],
    reviews: [],
    activeTab: 'intro',
    displayRating: []
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    const courseId = options.id;
    if (!courseId) {
      wx.showToast({
        title: '课程ID无效',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ courseId });
    this.loadCourseDetail(courseId);
    this.loadLessons(courseId);
    this.loadReviews(courseId);
  },

  /**
   * Load course detail
   */
  async loadCourseDetail(courseId) {
    this.setData({ isLoading: true });
    
    try {
      const res = await get(`/courses/${courseId}`);
      
      if (res && res.data) {
        const course = res.data;
        
        // Format price
        const isFree = !course.price || course.price === 0;
        course.isFree = isFree;
        course.formattedPrice = isFree ? '免费' : formatCurrency(course.price, true, 0);
        course.formattedOriginalPrice = course.originalPrice 
          ? formatCurrency(course.originalPrice, true, 0) 
          : '';
        
        // Generate rating stars
        const displayRating = this.generateRatingStars(course.rating || 0);
        
        this.setData({
          course,
          displayRating,
          isLoading: false
        });
      } else {
        this.setData({ isLoading: false });
        wx.showToast({
          title: '课程不存在',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('Failed to load course:', error);
      this.setData({ isLoading: false });
      
      // Set mock data for demo
      this.setMockCourseData();
    }
  },

  /**
   * Set mock course data for demo
   */
  setMockCourseData() {
    const mockCourse = {
      id: this.data.courseId,
      title: '微信小程序开发实战',
      provider: '腾讯课堂',
      rating: 4.8,
      ratingCount: 128,
      enrollmentCount: 2560,
      price: 199,
      originalPrice: 299,
      isFree: false,
      formattedPrice: '¥199',
      formattedOriginalPrice: '¥299',
      isEnrolled: false,
      progress: 0,
      description: '本课程从零开始，系统讲解微信小程序的开发流程和核心技术。包括小程序框架、组件使用、API调用、数据绑定、云开发等内容。通过实战项目，帮助你快速掌握小程序开发技能。',
      tags: ['小程序', '前端开发', '实战'],
      learningOutcomes: [
        '掌握微信小程序开发框架',
        '熟练使用小程序组件和API',
        '完成一个完整的小程序项目',
        '了解小程序云开发技术'
      ],
      instructor: {
        name: '张老师',
        title: '资深前端工程师',
        avatar: ''
      }
    };
    
    this.setData({
      course: mockCourse,
      displayRating: this.generateRatingStars(4.8),
      isLoading: false
    });
    
    this.setMockLessons();
    this.setMockReviews();
  },

  /**
   * Set mock lessons for demo
   */
  setMockLessons() {
    const mockLessons = [
      { id: '1', title: '课程介绍与环境搭建', duration: 600, type: 'video', isLocked: false, isCompleted: true, progress: 100, formattedDuration: '10:00' },
      { id: '2', title: '小程序框架原理', duration: 1200, type: 'video', isLocked: false, isCompleted: true, progress: 100, formattedDuration: '20:00' },
      { id: '3', title: '页面结构与样式', duration: 1800, type: 'video', isLocked: false, isCompleted: false, progress: 50, formattedDuration: '30:00' },
      { id: '4', title: '数据绑定与事件处理', duration: 1500, type: 'video', isLocked: false, isCompleted: false, progress: 0, formattedDuration: '25:00' },
      { id: '5', title: '常用组件详解', duration: 2400, type: 'video', isLocked: true, isCompleted: false, progress: 0, formattedDuration: '40:00' },
      { id: '6', title: 'API调用与网络请求', duration: 1800, type: 'video', isLocked: true, isCompleted: false, progress: 0, formattedDuration: '30:00' }
    ];
    
    this.setData({ lessons: mockLessons });
  },

  /**
   * Set mock reviews for demo
   */
  setMockReviews() {
    const mockReviews = [
      {
        id: '1',
        user: { name: '小明', avatar: '' },
        rating: 5,
        content: '课程内容很详细，老师讲解清晰，实战项目很有帮助！',
        date: '2024-01-15'
      },
      {
        id: '2',
        user: { name: '小红', avatar: '' },
        rating: 4,
        content: '整体不错，希望能增加更多高级内容。',
        date: '2024-01-10'
      }
    ];
    
    this.setData({ reviews: mockReviews });
  },

  /**
   * Load lessons
   */
  async loadLessons(courseId) {
    try {
      const res = await get(`/courses/${courseId}/lessons`);
      
      if (res && res.data) {
        const lessons = (res.data.items || []).map(lesson => ({
          ...lesson,
          formattedDuration: lesson.duration ? formatVideoDuration(lesson.duration) : ''
        }));
        
        this.setData({ lessons });
      }
    } catch (error) {
      console.error('Failed to load lessons:', error);
    }
  },

  /**
   * Load reviews
   */
  async loadReviews(courseId) {
    try {
      const res = await get(`/courses/${courseId}/reviews`);
      
      if (res && res.data) {
        this.setData({ reviews: res.data.items || [] });
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
  },

  /**
   * Generate rating stars array
   */
  generateRatingStars(rating) {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        stars.push('full');
      } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
        stars.push('half');
      } else {
        stars.push('empty');
      }
    }
    return stars;
  },

  /**
   * Handle tab change
   */
  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
  },

  /**
   * Handle lesson tap
   */
  onLessonTap(e) {
    const { lessonId, index } = e.currentTarget.dataset;
    const lesson = this.data.lessons[index];
    
    if (lesson.isLocked) {
      wx.showToast({
        title: '请先完成前面的课程',
        icon: 'none'
      });
      return;
    }
    
    // Navigate to video player
    wx.navigateTo({
      url: `/pages/video-player/video-player?courseId=${this.data.courseId}&lessonId=${lessonId}`
    });
  },

  /**
   * Handle enroll/buy button tap
   */
  async onEnrollTap() {
    const { course, courseId } = this.data;
    
    if (course.isEnrolled) {
      // Continue learning - go to first incomplete lesson
      const currentLesson = this.data.lessons.find(l => !l.isCompleted) || this.data.lessons[0];
      if (currentLesson) {
        wx.navigateTo({
          url: `/pages/video-player/video-player?courseId=${courseId}&lessonId=${currentLesson.id}`
        });
      }
      return;
    }
    
    // Enroll in course
    try {
      wx.showLoading({ title: '处理中...' });
      
      await post('/enrollments', { course_id: courseId });
      
      wx.hideLoading();
      wx.showToast({
        title: '报名成功',
        icon: 'success'
      });
      
      // Update course status
      this.setData({
        'course.isEnrolled': true
      });
      
      // Navigate to first lesson
      if (this.data.lessons.length > 0) {
        setTimeout(() => {
          wx.navigateTo({
            url: `/pages/video-player/video-player?courseId=${courseId}&lessonId=${this.data.lessons[0].id}`
          });
        }, 1500);
      }
    } catch (error) {
      wx.hideLoading();
      console.error('Failed to enroll:', error);
      wx.showToast({
        title: '报名失败，请重试',
        icon: 'none'
      });
    }
  },

  /**
   * Handle preview video tap
   */
  onPreviewTap() {
    const { course } = this.data;
    if (course.previewVideo) {
      wx.navigateTo({
        url: `/pages/video-player/video-player?courseId=${course.id}&preview=true`
      });
    }
  }
});
