const request = require('../../utils/request');

Page({
  /**
   * Page initial data
   */
  data: {
    sessionId: '',
    currentStage: 0,
    totalStages: 5,
    stageNames: ['背景', '技能', '兴趣', '目标', '总结'],
    messages: [],
    inputValue: '',
    isLoading: false,
    isComplete: false,
    scrollToView: '',
    showQuickReplies: false,
    quickReplyOptions: [],
    statusBarHeight: 44
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    // Get system info for status bar height
    const systemInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: systemInfo.statusBarHeight
    });

    // Check for existing session
    const savedSessionId = wx.getStorageSync('assessment_session_id');
    if (savedSessionId) {
      this.setData({ sessionId: savedSessionId });
      // Resume session if exists
      this.resumeAssessment(savedSessionId);
    } else {
      // Start new assessment
      this.startAssessment();
    }
  },

  /**
   * Start new assessment session
   */
  startAssessment() {
    this.setData({ isLoading: true });

    request.post('/assessment/start', {})
      .then((res) => {
        this.setData({
          sessionId: res.session_id,
          currentStage: res.current_stage - 1, // Convert to 0-indexed
          isLoading: false
        });

        // Save session ID
        wx.setStorageSync('assessment_session_id', res.session_id);

        // Add initial agent message
        this.addAgentMessage(res.message, res.suggestions);
      })
      .catch((err) => {
        console.error('Failed to start assessment:', err);
        this.setData({ isLoading: false });
        this.showErrorAndRetry('启动评估失败', () => this.startAssessment());
      });
  },

  /**
   * Resume existing assessment session
   */
  resumeAssessment(sessionId) {
    this.setData({ isLoading: true });

    request.get(`/assessment/${sessionId}/progress`)
      .then((res) => {
        this.setData({
          currentStage: res.current_stage - 1,
          isComplete: res.is_complete,
          isLoading: false
        });

        // Load chat history
        if (res.messages && res.messages.length > 0) {
          const formattedMessages = res.messages.map(msg => ({
            type: msg.role === 'agent' ? 'agent' : 'user',
            content: msg.content,
            timestamp: msg.timestamp,
            suggestions: msg.suggestions || []
          }));
          this.setData({ messages: formattedMessages });
          this.scrollToBottom();
        } else {
          // If no messages, start fresh
          this.startAssessment();
        }
      })
      .catch((err) => {
        console.error('Failed to resume assessment:', err);
        // Clear invalid session and start new
        wx.removeStorageSync('assessment_session_id');
        this.startAssessment();
      });
  },

  /**
   * Send message to assessment API
   */
  sendMessage(message) {
    if (!message.trim() || this.data.isLoading) return;

    // Add user message to chat
    this.addUserMessage(message);

    // Clear input and quick replies
    this.setData({
      inputValue: '',
      showQuickReplies: false,
      quickReplyOptions: [],
      isLoading: true
    });

    // Send to API
    request.post('/assessment/answer', {
      session_id: this.data.sessionId,
      message: message
    })
      .then((res) => {
        this.setData({
          currentStage: res.current_stage - 1,
          isLoading: false,
          isComplete: res.is_complete
        });

        // Add agent response
        this.addAgentMessage(res.message, res.suggestions);

        // If complete, show completion
        if (res.is_complete) {
          wx.removeStorageSync('assessment_session_id');
        }
      })
      .catch((err) => {
        console.error('Failed to send message:', err);
        this.setData({ isLoading: false });
        this.showErrorAndRetry('发送失败', () => this.sendMessage(message));
      });
  },

  /**
   * Add agent message to chat
   */
  addAgentMessage(content, suggestions = []) {
    const message = {
      id: `msg_${Date.now()}`,
      type: 'agent',
      content: content,
      timestamp: this.formatTime(new Date()),
      suggestions: suggestions
    };

    const messages = [...this.data.messages, message];
    this.setData({
      messages: messages,
      showQuickReplies: suggestions && suggestions.length > 0,
      quickReplyOptions: suggestions.map((s, i) => ({
        label: s,
        value: s,
        index: i
      }))
    });

    this.scrollToBottom();
  },

  /**
   * Add user message to chat
   */
  addUserMessage(content) {
    const message = {
      id: `msg_${Date.now()}`,
      type: 'user',
      content: content,
      timestamp: this.formatTime(new Date())
    };

    const messages = [...this.data.messages, message];
    this.setData({ messages: messages });
    this.scrollToBottom();
  },

  /**
   * Handle quick reply selection
   */
  onQuickReplySelect(e) {
    const { value } = e.detail;
    if (value) {
      this.sendMessage(value);
    }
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
   * Handle send button tap
   */
  onSendTap() {
    const message = this.data.inputValue.trim();
    if (message) {
      this.sendMessage(message);
    }
  },

  /**
   * Handle input confirm (keyboard done)
   */
  onInputConfirm() {
    this.onSendTap();
  },

  /**
   * Navigate to report page
   */
  onViewReport() {
    wx.navigateTo({
      url: '/pages/career-report/career-report'
    });
  },

  /**
   * Navigate back
   */
  onBackTap() {
    // Save session before leaving
    if (this.data.sessionId && !this.data.isComplete) {
      wx.setStorageSync('assessment_session_id', this.data.sessionId);
    }
    wx.navigateBack();
  },

  /**
   * Scroll to bottom of chat
   */
  scrollToBottom() {
    setTimeout(() => {
      const lastMessageId = this.data.messages.length > 0 
        ? this.data.messages[this.data.messages.length - 1].id 
        : '';
      this.setData({ scrollToView: lastMessageId });
    }, 100);
  },

  /**
   * Format timestamp
   */
  formatTime(date) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  },

  /**
   * Show error and retry option
   */
  showErrorAndRetry(message, retryCallback) {
    wx.showModal({
      title: '提示',
      content: message,
      confirmText: '重试',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm && retryCallback) {
          retryCallback();
        }
      }
    });
  },

  /**
   * Lifecycle onUnload
   */
  onUnload() {
    // Save session before leaving if not complete
    if (this.data.sessionId && !this.data.isComplete) {
      wx.setStorageSync('assessment_session_id', this.data.sessionId);
    }
  }
});
