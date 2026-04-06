const request = require('../../utils/request');

Page({
  /**
   * Page initial data
   */
  data: {
    isLoading: false,
    introData: null
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadAssessmentIntro();
  },

  /**
   * Load assessment intro data
   */
  loadAssessmentIntro() {
    this.setData({ isLoading: true });

    request.get('/assessment/intro')
      .then((res) => {
        this.setData({
          introData: res,
          isLoading: false
        });
      })
      .catch((err) => {
        console.error('Failed to load assessment intro:', err);
        // Use default static data if API fails
        this.setData({
          introData: this.getDefaultIntroData(),
          isLoading: false
        });
      });
  },

  /**
   * Get default intro data (static fallback)
   */
  getDefaultIntroData() {
    return {
      title: '发现你的职业方向',
      subtitle: '通过AI智能评估，获得专属职业发展建议',
      duration: '约10分钟',
      stages: 5,
      output: '职业报告 + 学习路径'
    };
  },

  /**
   * Navigate to assessment chat page
   */
  onStartAssessment() {
    wx.navigateTo({
      url: '/pages/assessment-chat/assessment-chat'
    });
  },

  /**
   * Skip assessment and go to home
   */
  onSkipAssessment() {
    wx.switchTab({
      url: '/pages/home/home'
    });
  },

  /**
   * Navigate back
   */
  onBackTap() {
    wx.navigateBack();
  }
});
