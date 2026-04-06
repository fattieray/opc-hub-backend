const request = require('../../utils/request');

Page({
  /**
   * Page initial data
   */
  data: {
    isLoading: false,
    recentConversations: [],
    agents: [
      {
        id: 'career',
        icon: '🎯',
        name: '职业规划',
        subtitle: 'Career Agent',
        description: 'AI评估你的技能，规划职业发展路径',
        route: '/pages/assessment-entry/assessment-entry'
      },
      {
        id: 'sales',
        icon: '💼',
        name: '销售助手',
        subtitle: 'Sales Agent',
        description: '智能匹配订单，助你高效接单',
        route: null, // Placeholder
        comingSoon: true
      },
      {
        id: 'demand',
        icon: '📋',
        name: '需求引导',
        subtitle: 'Demand Agent',
        description: 'AI引导发布需求，精准匹配服务商',
        route: null, // Placeholder
        comingSoon: true
      },
      {
        id: 'pm',
        icon: '📊',
        name: '项目管理',
        subtitle: 'PM Agent',
        description: '项目进度跟踪，交付质量把控',
        route: null, // Placeholder
        comingSoon: true
      }
    ]
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadRecentConversations();
  },

  /**
   * Lifecycle onShow - refresh data when page becomes visible
   */
  onShow() {
    this.loadRecentConversations();
  },

  /**
   * Pull down refresh
   */
  onPullDownRefresh() {
    this.loadRecentConversations().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * Load recent agent conversations
   */
  loadRecentConversations() {
    this.setData({ isLoading: true });

    return request.get('/agents/logs?limit=10')
      .then((res) => {
        const conversations = (res.logs || []).map(log => ({
          id: log.id,
          agentId: log.agent_id,
          agentName: this.getAgentName(log.agent_id),
          agentIcon: this.getAgentIcon(log.agent_id),
          lastMessage: log.last_message || '暂无消息',
          timestamp: this.formatTime(log.updated_at),
          sessionId: log.session_id
        }));

        this.setData({
          recentConversations: conversations,
          isLoading: false
        });
      })
      .catch((err) => {
        console.error('Failed to load recent conversations:', err);
        // Use empty array on error
        this.setData({
          recentConversations: [],
          isLoading: false
        });
      });
  },

  /**
   * Get agent name by ID
   */
  getAgentName(agentId) {
    const agentMap = {
      'career': '职业规划助手',
      'sales': '销售助手',
      'demand': '需求引导助手',
      'pm': '项目管理助手'
    };
    return agentMap[agentId] || 'AI助手';
  },

  /**
   * Get agent icon by ID
   */
  getAgentIcon(agentId) {
    const iconMap = {
      'career': '🎯',
      'sales': '💼',
      'demand': '📋',
      'pm': '📊'
    };
    return iconMap[agentId] || '🤖';
  },

  /**
   * Format timestamp
   */
  formatTime(timestamp) {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    // Less than 1 hour
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return minutes < 1 ? '刚刚' : `${minutes}分钟前`;
    }
    
    // Less than 24 hours
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours}小时前`;
    }
    
    // Less than 7 days
    if (diff < 604800000) {
      const days = Math.floor(diff / 86400000);
      return `${days}天前`;
    }
    
    // More than 7 days, show date
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${month}-${day}`;
  },

  /**
   * Handle agent card tap
   */
  onAgentTap(e) {
    const { agent } = e.currentTarget.dataset;
    
    if (agent.comingSoon) {
      wx.showToast({
        title: '即将开放，敬请期待',
        icon: 'none'
      });
      return;
    }

    if (agent.route) {
      if (agent.id === 'career') {
        // Navigate to assessment entry
        wx.navigateTo({
          url: agent.route
        });
      } else {
        // For other agents, navigate to generic chat
        wx.navigateTo({
          url: `/pages/ai-chat/ai-chat?agent=${agent.id}`
        });
      }
    }
  },

  /**
   * Handle conversation item tap
   */
  onConversationTap(e) {
    const { conversation } = e.currentTarget.dataset;
    
    if (conversation.agentId === 'career') {
      // Resume career assessment
      wx.navigateTo({
        url: '/pages/assessment-chat/assessment-chat'
      });
    } else {
      // Navigate to generic chat with session
      wx.navigateTo({
        url: `/pages/ai-chat/ai-chat?agent=${conversation.agentId}&session=${conversation.sessionId}`
      });
    }
  },

  /**
   * Navigate to assessment entry
   */
  onStartCareerAssessment() {
    wx.navigateTo({
      url: '/pages/assessment-entry/assessment-entry'
    });
  }
});
