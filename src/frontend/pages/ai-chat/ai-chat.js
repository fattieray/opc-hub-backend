/**
 * AI Chat Page
 * Universal chat page for all 4 agents (career, demand, sales, pm)
 * Receives agent_type parameter via URL query: ?agent=career|demand|sales|pm
 */

const { get, post } = require('../../utils/request.js');
const { formatRelativeTime } = require('../../utils/format.js');

// Agent configuration
const AGENT_CONFIG = {
  career: {
    title: '职业规划',
    agentName: '职业规划助手',
    agentAvatar: '/assets/icons/ai-career.png',
    steps: ['兴趣探索', '技能评估', '职业匹配', '学习路径', '发展规划'],
    showStepIndicator: true
  },
  demand: {
    title: '需求引导',
    agentName: '需求分析助手',
    agentAvatar: '/assets/icons/ai-demand.png',
    steps: ['需求背景', '目标用户', '功能范围', '技术要求', '预算时间', '总结确认'],
    showStepIndicator: true
  },
  sales: {
    title: '销售助手',
    agentName: '销售顾问',
    agentAvatar: '/assets/icons/ai-sales.png',
    steps: [],
    showStepIndicator: false
  },
  pm: {
    title: '项目管理',
    agentName: '项目助手',
    agentAvatar: '/assets/icons/ai-pm.png',
    steps: [],
    showStepIndicator: false
  }
};

Page({
  /**
   * Page initial data
   */
  data: {
    // Agent type from query
    agentType: '',
    // Agent configuration
    agentConfig: null,
    // Chat messages
    messages: [],
    // Input value
    inputValue: '',
    // Current step (for agents with steps)
    currentStep: 0,
    // Loading state
    loading: false,
    // Quick reply options
    quickReplies: [],
    // Scroll to message id
    scrollToMessage: '',
    // Page number for history
    page: 1,
    // Has more history
    hasMoreHistory: true,
    // Loading history
    loadingHistory: false
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    const agentType = options.agent || 'career';
    const config = AGENT_CONFIG[agentType] || AGENT_CONFIG.career;
    
    // Set navigation bar title
    wx.setNavigationBarTitle({
      title: config.title
    });
    
    this.setData({
      agentType,
      agentConfig: config
    });
    
    // Load chat history
    this.loadChatHistory();
  },

  /**
   * Lifecycle onReady
   */
  onReady() {
    // Scroll to bottom after initial render
    this.scrollToBottom();
  },

  /**
   * Load chat history from agent logs
   */
  async loadChatHistory() {
    if (this.data.loadingHistory || !this.data.hasMoreHistory) return;
    
    this.setData({ loadingHistory: true });
    
    try {
      const res = await get('/agents/logs', {
        data: {
          agent_type: this.data.agentType,
          page: this.data.page,
          page_size: 20
        }
      });
      
      if (res && res.logs) {
        const formattedMessages = res.logs.map(log => ({
          id: log.id,
          type: log.role === 'user' ? 'user' : 'agent',
          content: log.content,
          timestamp: formatRelativeTime(log.created_at),
          rawTimestamp: log.created_at,
          agentName: this.data.agentConfig.agentName,
          agentAvatar: this.data.agentConfig.agentAvatar
        }));
        
        // Prepend to existing messages
        const newMessages = [...formattedMessages.reverse(), ...this.data.messages];
        
        this.setData({
          messages: newMessages,
          page: this.data.page + 1,
          hasMoreHistory: res.logs.length === 20,
          loadingHistory: false
        });
        
        // If first load, scroll to bottom
        if (this.data.page === 2) {
          setTimeout(() => this.scrollToBottom(), 100);
        }
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
      this.setData({ loadingHistory: false });
    }
  },

  /**
   * Load more history (pull down)
   */
  onPullDownRefresh() {
    this.loadChatHistory().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * Send message
   */
  async sendMessage() {
    const content = this.data.inputValue.trim();
    if (!content || this.data.loading) return;
    
    // Add user message
    const userMessage = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: content,
      timestamp: '刚刚',
      rawTimestamp: new Date().toISOString()
    };
    
    const messages = [...this.data.messages, userMessage];
    
    this.setData({
      messages,
      inputValue: '',
      loading: true,
      quickReplies: []
    });
    
    this.scrollToBottom();
    
    try {
      // Call agent API
      const res = await post(`/agents/${this.data.agentType}/chat`, {
        message: content,
        context: this.getChatContext()
      });
      
      if (res && res.response) {
        // Add agent response
        const agentMessage = {
          id: `agent-${Date.now()}`,
          type: 'agent',
          content: res.response,
          timestamp: '刚刚',
          rawTimestamp: new Date().toISOString(),
          agentName: this.data.agentConfig.agentName,
          agentAvatar: this.data.agentConfig.agentAvatar
        };
        
        const newMessages = [...this.data.messages, agentMessage];
        
        // Update step if provided
        let currentStep = this.data.currentStep;
        if (res.current_step !== undefined) {
          currentStep = res.current_step;
        }
        
        this.setData({
          messages: newMessages,
          loading: false,
          currentStep,
          quickReplies: res.quick_replies || []
        });
        
        this.scrollToBottom();
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      
      // Add error message
      const errorMessage = {
        id: `error-${Date.now()}`,
        type: 'agent',
        content: '抱歉，我遇到了一些问题，请稍后再试。',
        timestamp: '刚刚',
        agentName: this.data.agentConfig.agentName,
        agentAvatar: this.data.agentConfig.agentAvatar
      };
      
      this.setData({
        messages: [...this.data.messages, errorMessage],
        loading: false
      });
      
      this.scrollToBottom();
    }
  },

  /**
   * Get chat context for API
   */
  getChatContext() {
    // Get last 10 messages for context
    return this.data.messages.slice(-10).map(msg => ({
      role: msg.type === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));
  },

  /**
   * Handle input change
   */
  onInputChange(e) {
    this.setData({
      inputValue: e.detail.value
    });
  },

  /**
   * Handle input confirm (keyboard send)
   */
  onInputConfirm() {
    this.sendMessage();
  },

  /**
   * Handle send button tap
   */
  onSendTap() {
    this.sendMessage();
  },

  /**
   * Handle quick reply select
   */
  onQuickReplySelect(e) {
    const { value, option } = e.detail;
    if (value !== null) {
      this.setData({
        inputValue: option.label
      }, () => {
        this.sendMessage();
      });
    }
  },

  /**
   * Scroll to bottom of chat
   */
  scrollToBottom() {
    const messages = this.data.messages;
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      this.setData({
        scrollToMessage: lastMessage.id
      });
    }
  },

  /**
   * Handle step change
   */
  onStepChange(e) {
    const { currentStep } = e.detail;
    this.setData({ currentStep });
  }
});
