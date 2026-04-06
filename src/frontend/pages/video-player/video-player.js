const { get, put } = require('../../utils/request.js');
const { formatVideoDuration } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    courseId: '',
    lessonId: '',
    isLoading: false,
    lesson: null,
    lessons: [],
    currentLessonIndex: 0,
    hasPrevLesson: false,
    hasNextLesson: false,
    showLessonList: false,
    videoContext: null,
    watchProgress: 0,
    lastReportedProgress: 0
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    const { courseId, lessonId, preview } = options;
    
    if (!courseId) {
      wx.showToast({
        title: '课程ID无效',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ 
      courseId,
      lessonId: lessonId || '',
      isPreview: preview === 'true'
    });
    
    // Get video context
    this.data.videoContext = wx.createVideoContext('courseVideo');
    
    // Load data
    this.loadLessons(courseId);
    
    if (lessonId) {
      this.loadLessonDetail(courseId, lessonId);
    }
  },

  /**
   * Lifecycle onUnload
   */
  onUnload() {
    // Save progress before leaving
    this.saveProgress();
  },

  /**
   * Load all lessons for the course
   */
  async loadLessons(courseId) {
    try {
      const res = await get(`/courses/${courseId}/lessons`);
      
      if (res && res.data) {
        const lessons = (res.data.items || []).map((lesson, index) => ({
          ...lesson,
          formattedDuration: lesson.duration ? formatVideoDuration(lesson.duration) : '',
          index
        }));
        
        this.setData({ lessons });
        
        // If no specific lesson selected, load the first one
        if (!this.data.lessonId && lessons.length > 0) {
          const firstUncompleted = lessons.find(l => !l.isCompleted) || lessons[0];
          this.loadLessonDetail(courseId, firstUncompleted.id);
        } else if (this.data.lessonId) {
          this.updateNavigationState();
        }
      }
    } catch (error) {
      console.error('Failed to load lessons:', error);
      // Set mock data for demo
      this.setMockLessons();
    }
  },

  /**
   * Load specific lesson detail
   */
  async loadLessonDetail(courseId, lessonId) {
    this.setData({ isLoading: true });
    
    try {
      const res = await get(`/courses/${courseId}/lessons/${lessonId}`);
      
      if (res && res.data) {
        const lesson = res.data;
        lesson.formattedDuration = lesson.duration ? formatVideoDuration(lesson.duration) : '';
        
        this.setData({
          lesson,
          lessonId,
          isLoading: false
        }, () => {
          this.updateNavigationState();
        });
      } else {
        this.setData({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load lesson:', error);
      this.setData({ isLoading: false });
      
      // Set mock data for demo
      this.setMockLesson();
    }
  },

  /**
   * Set mock lessons for demo
   */
  setMockLessons() {
    const mockLessons = [
      { id: '1', title: '课程介绍与环境搭建', duration: 600, isCompleted: true, isLocked: false, progress: 100 },
      { id: '2', title: '小程序框架原理', duration: 1200, isCompleted: true, isLocked: false, progress: 100 },
      { id: '3', title: '页面结构与样式', duration: 1800, isCompleted: false, isLocked: false, progress: 50 },
      { id: '4', title: '数据绑定与事件处理', duration: 1500, isCompleted: false, isLocked: false, progress: 0 },
      { id: '5', title: '常用组件详解', duration: 2400, isCompleted: false, isLocked: true, progress: 0 },
      { id: '6', title: 'API调用与网络请求', duration: 1800, isCompleted: false, isLocked: true, progress: 0 }
    ].map((l, i) => ({
      ...l,
      formattedDuration: formatVideoDuration(l.duration),
      index: i
    }));
    
    this.setData({ lessons: mockLessons });
    
    if (!this.data.lessonId) {
      this.setMockLesson();
    }
  },

  /**
   * Set mock lesson for demo
   */
  setMockLesson() {
    const currentIndex = this.data.lessons.findIndex(l => l.id === this.data.lessonId) || 0;
    const lesson = this.data.lessons[currentIndex] || this.data.lessons[0];
    
    if (lesson) {
      this.setData({
        lesson: {
          ...lesson,
          videoUrl: 'https://example.com/video.mp4',
          description: '本节课将详细介绍小程序的页面结构和样式系统，包括WXML、WXSS的使用方法。'
        },
        currentLessonIndex: currentIndex,
        isLoading: false
      }, () => {
        this.updateNavigationState();
      });
    }
  },

  /**
   * Update navigation state (prev/next buttons)
   */
  updateNavigationState() {
    const { lessons, lessonId } = this.data;
    const currentIndex = lessons.findIndex(l => l.id === lessonId);
    
    this.setData({
      currentLessonIndex: currentIndex,
      hasPrevLesson: currentIndex > 0,
      hasNextLesson: currentIndex < lessons.length - 1
    });
  },

  /**
   * Handle video play
   */
  onVideoPlay() {
    console.log('Video started playing');
  },

  /**
   * Handle video pause
   */
  onVideoPause() {
    console.log('Video paused');
    this.saveProgress();
  },

  /**
   * Handle video ended
   */
  onVideoEnded() {
    console.log('Video ended');
    this.setData({ watchProgress: 100 });
    this.saveProgress(100);
    
    // Auto mark as complete
    if (!this.data.lesson.isCompleted) {
      this.markLessonComplete();
    }
  },

  /**
   * Handle time update
   */
  onTimeUpdate(e) {
    const { currentTime, duration } = e.detail;
    if (duration > 0) {
      const progress = Math.floor((currentTime / duration) * 100);
      this.setData({ watchProgress: progress });
      
      // Report progress every 10%
      if (progress > 0 && progress % 10 === 0 && progress !== this.data.lastReportedProgress) {
        this.setData({ lastReportedProgress: progress });
        this.saveProgress(progress);
      }
    }
  },

  /**
   * Handle video error
   */
  onVideoError(e) {
    console.error('Video error:', e);
    wx.showToast({
      title: '视频加载失败',
      icon: 'none'
    });
  },

  /**
   * Save progress to server
   */
  async saveProgress(progress = null) {
    const { courseId, lessonId, watchProgress } = this.data;
    const saveProgress = progress !== null ? progress : watchProgress;
    
    try {
      await put(`/lessons/${lessonId}/progress`, {
        course_id: courseId,
        progress: saveProgress
      });
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  },

  /**
   * Mark lesson as complete
   */
  async markLessonComplete() {
    const { courseId, lessonId } = this.data;
    
    try {
      await put(`/lessons/${lessonId}/progress`, {
        course_id: courseId,
        progress: 100,
        completed: true
      });
      
      // Update local state
      this.setData({
        'lesson.isCompleted': true,
        'lesson.progress': 100
      });
      
      // Update lessons list
      const lessons = this.data.lessons.map(l => {
        if (l.id === lessonId) {
          return { ...l, isCompleted: true, progress: 100 };
        }
        return l;
      });
      this.setData({ lessons });
      
      wx.showToast({
        title: '已完成本节课',
        icon: 'success'
      });
    } catch (error) {
      console.error('Failed to mark complete:', error);
    }
  },

  /**
   * Handle mark complete button tap
   */
  onMarkComplete() {
    if (this.data.lesson.isCompleted) return;
    this.markLessonComplete();
  },

  /**
   * Handle previous lesson
   */
  onPrevLesson() {
    if (!this.data.hasPrevLesson) return;
    
    const prevIndex = this.data.currentLessonIndex - 1;
    const prevLesson = this.data.lessons[prevIndex];
    
    if (prevLesson) {
      this.saveProgress();
      this.loadLessonDetail(this.data.courseId, prevLesson.id);
    }
  },

  /**
   * Handle next lesson
   */
  onNextLesson() {
    if (!this.data.hasNextLesson) return;
    
    const nextIndex = this.data.currentLessonIndex + 1;
    const nextLesson = this.data.lessons[nextIndex];
    
    if (nextLesson && !nextLesson.isLocked) {
      this.saveProgress();
      this.loadLessonDetail(this.data.courseId, nextLesson.id);
    } else if (nextLesson && nextLesson.isLocked) {
      wx.showToast({
        title: '请先完成前面的课程',
        icon: 'none'
      });
    }
  },

  /**
   * Handle lesson select from list
   */
  onLessonSelect(e) {
    const index = e.currentTarget.dataset.index;
    const lesson = this.data.lessons[index];
    
    if (lesson.isLocked) {
      wx.showToast({
        title: '请先完成前面的课程',
        icon: 'none'
      });
      return;
    }
    
    if (lesson.id !== this.data.lessonId) {
      this.saveProgress();
      this.loadLessonDetail(this.data.courseId, lesson.id);
    }
    
    this.setData({ showLessonList: false });
  },

  /**
   * Toggle lesson list visibility
   */
  onToggleLessonList() {
    this.setData({
      showLessonList: !this.data.showLessonList
    });
  }
});
