/**
 * Profile Page (User Dashboard)
 * User info, stats, quick actions, skills
 */

const { get } = require('../../utils/request.js');
const { formatDate } = require('../../utils/format.js');

// Role display names
const ROLE_NAMES = {
  learner: '学习者',
  opc: 'OPC',
  enterprise: '企业'
};

// Stats configuration by role
const STATS_CONFIG = {
  learner: [
    { key: 'learningDays', label: '学习天数', unit: '天', icon: '📚', theme: 'primary' },
    { key: 'completedCourses', label: '完成课程', unit: '个', icon: '🎓', theme: 'secondary' },
    { key: 'earnedSkills', label: '获得技能', unit: '个', icon: '⭐', theme: 'accent' }
  ],
  opc: [
    { key: 'completedProjects', label: '完成项目', unit: '个', icon: '📁', theme: 'primary' },
    { key: 'rating', label: '好评率', unit: '%', icon: '❤️', theme: 'secondary' },
    { key: 'totalIncome', label: '总收入', unit: '元', icon: '💰', theme: 'accent' }
  ],
  enterprise: [
    { key: 'publishedDemands', label: '发布需求', unit: '个', icon: '📝', theme: 'primary' },
    { key: 'ongoingProjects', label: '进行中项目', unit: '个', icon: '🚀', theme: 'secondary' },
    { key: 'partnerOpcCount', label: '合作OPC数', unit: '人', icon: '🤝', theme: 'accent' }
  ]
};

// Quick actions
const QUICK_ACTIONS = [
  { key: 'courses', label: '我的课程', icon: '📖', url: '/pages/my-courses/my-courses' },
  { key: 'orders', label: '我的订单', icon: '📋', url: '/pages/my-orders/my-orders' },
  { key: 'report', label: '职业报告', icon: '📊', url: '/pages/career-report/career-report' },
  { key: 'messages', label: '消息中心', icon: '💬', url: '/pages/message-center/message-center' }
];

Page({
  /**
   * Page initial data
   */
  data: {
    // User info
    userInfo: null,
    // User role
    userRole: '',
    roleName: '',
    // Member since
    memberSince: '',
    // User stats
    stats: {},
    // Stats config
    statsConfig: [],
    // Skills
    skills: [],
    // Quick actions
    quickActions: QUICK_ACTIONS,
    // Loading state
    loading: true
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadUserData();
  },

  /**
   * Lifecycle onShow
   */
  onShow() {
    // Refresh data when page shows
    this.loadUserData();
  },

  /**
   * Load user data
   */
  async loadUserData() {
    this.setData({ loading: true });
    
    try {
      // Get user info
      const userRes = await get('/users/me');
      
      if (userRes) {
        const userRole = userRes.role || 'learner';
        const roleName = ROLE_NAMES[userRole] || '学习者';
        const memberSince = userRes.created_at 
          ? formatDate(userRes.created_at, 'YYYY.MM') 
          : '';
        
        // Get stats config for role
        const statsConfig = STATS_CONFIG[userRole] || STATS_CONFIG.learner;
        
        // Prepare stats based on role
        const stats = this.prepareStats(userRole, userRes);
        
        this.setData({
          userInfo: userRes,
          userRole,
          roleName,
          memberSince,
          stats,
          statsConfig,
          loading: false
        });
        
        // Load skills
        this.loadUserSkills();
      }
    } catch (err) {
      console.error('Failed to load user data:', err);
      this.setData({ loading: false });
      
      // Use mock data for development
      this.setMockData();
    }
  },

  /**
   * Prepare stats based on user role
   */
  prepareStats(role, userData) {
    const stats = {};
    
    switch (role) {
      case 'learner':
        stats.learningDays = userData.learning_days || 0;
        stats.completedCourses = userData.completed_courses || 0;
        stats.earnedSkills = userData.earned_skills || 0;
        break;
      case 'opc':
        stats.completedProjects = userData.completed_projects || 0;
        stats.rating = userData.rating ? Math.round(userData.rating * 20) : 0;
        stats.totalIncome = userData.total_income || 0;
        break;
      case 'enterprise':
        stats.publishedDemands = userData.published_demands || 0;
        stats.ongoingProjects = userData.ongoing_projects || 0;
        stats.partnerOpcCount = userData.partner_opc_count || 0;
        break;
      default:
        stats.learningDays = 0;
        stats.completedCourses = 0;
        stats.earnedSkills = 0;
    }
    
    return stats;
  },

  /**
   * Load user skills
   */
  async loadUserSkills() {
    try {
      const res = await get('/users/me/skills');
      if (res && res.skills) {
        this.setData({
          skills: res.skills.slice(0, 8) // Limit to 8 skills
        });
      }
    } catch (err) {
      console.error('Failed to load user skills:', err);
      // Use mock skills
      this.setData({
        skills: ['JavaScript', 'Python', 'UI设计', '产品经理']
      });
    }
  },

  /**
   * Set mock data for development
   */
  setMockData() {
    const mockUserInfo = {
      id: '1',
      nickname: '用户昵称',
      avatar: '',
      role: 'learner'
    };
    
    this.setData({
      userInfo: mockUserInfo,
      userRole: 'learner',
      roleName: '学习者',
      memberSince: '2024.01',
      stats: {
        learningDays: 128,
        completedCourses: 12,
        earnedSkills: 8
      },
      statsConfig: STATS_CONFIG.learner,
      skills: ['JavaScript', 'Python', 'UI设计', '产品经理', '数据分析', 'React'],
      loading: false
    });
  },

  /**
   * Handle edit profile tap
   */
  onEditProfile() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  },

  /**
   * Handle quick action tap
   */
  onQuickActionTap(e) {
    const { url } = e.currentTarget.dataset;
    if (url) {
      wx.navigateTo({ url });
    }
  },

  /**
   * Handle skill tag tap
   */
  onSkillTap(e) {
    const { skill } = e.currentTarget.dataset;
    wx.showToast({
      title: skill,
      icon: 'none'
    });
  },

  /**
   * Handle stat card tap
   */
  onStatTap(e) {
    const { label } = e.detail;
    wx.showToast({
      title: label,
      icon: 'none'
    });
  }
});
