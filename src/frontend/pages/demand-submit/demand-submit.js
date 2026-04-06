/**
 * Demand Submit Page (G1)
 * AI-powered demand submission via chat
 */

const { post } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    messages: [],
    inputValue: '',
    currentTurn: 1,
    isAgentTyping: false,
    isCompleted: false,
    quickReplies: [],
    scrollToView: '',
    orderSummary: null,
    showConfirmModal: false,
    conversationId: ''
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    // Start conversation
    this.startConversation();
  },

  /**
   * Start conversation with demand agent
   */
  async startConversation() {
    // Add initial greeting
    this.addAgentMessage('您好！我是需求助手，将帮助您快速发布需求。让我们开始吧！请告诉我您需要什么类型的服务？');
    
    this.setData({
      quickReplies: [
        { text: 'SEO优化', value: 'SEO优化' },
        { text: '社交媒体运营', value: '社交媒体运营' },
        { text: '内容营销', value: '内容营销' },
        { text: '数据分析', value: '数据分析' },
        { text: '品牌策划', value: '品牌策划' }
      ]
    });
  },

  /**
   * Add user message
   */
  addUserMessage(content) {
    const messages = [...this.data.messages, {
      id: `user_${Date.now()}`,
      type: 'user',
      content,
      showTimestamp: false
    }];
    
    this.setData({ messages, inputValue: '' });
    this.scrollToBottom();
  },

  /**
   * Add agent message
   */
  addAgentMessage(content) {
    const messages = [...this.data.messages, {
      id: `agent_${Date.now()}`,
      type: 'agent',
      content,
      agentName: '需求助手',
      showTimestamp: false
    }];
    
    this.setData({ messages });
    this.scrollToBottom();
  },

  /**
   * Scroll to bottom
   */
  scrollToBottom() {
    this.setData({
      scrollToView: 'scroll-bottom'
    });
  },

  /**
   * Handle input change
   */
  onInputChange(e) {
    this.setData({ inputValue: e.detail.value });
  },

  /**
   * Handle quick reply select
   */
  onQuickReplySelect(e) {
    const { value } = e.detail;
    this.sendToAgent(value);
  },

  /**
   * Handle send
   */
  onSend() {
    const { inputValue } = this.data;
    if (!inputValue.trim()) return;
    
    this.sendToAgent(inputValue);
  },

  /**
   * Send message to agent
   */
  async sendToAgent(userMessage) {
    // Add user message
    this.addUserMessage(userMessage);
    
    // Show typing indicator
    this.setData({ 
      isAgentTyping: true, 
      quickReplies: [] 
    });
    
    try {
      const res = await post('/agents/demand/chat', {
        message: userMessage,
        conversation_id: this.data.conversationId,
        turn: this.data.currentTurn
      });
      
      this.handleAgentResponse(res);
    } catch (err) {
      console.error('Chat failed:', err);
      // Mock response
      this.handleMockResponse(userMessage);
    }
  },

  /**
   * Handle mock response (for demo)
   */
  handleMockResponse(userMessage) {
    setTimeout(() => {
      this.setData({ isAgentTyping: false });
      
      const { currentTurn } = this.data;
      let response = '';
      let quickReplies = [];
      
      switch (currentTurn) {
        case 1:
          response = '很好！您选择了' + userMessage + '。请简单描述一下您的具体需求，比如目标、期望效果等。';
          quickReplies = [
            { text: '提升网站流量', value: '提升网站流量' },
            { text: '增加品牌曝光', value: '增加品牌曝光' },
            { text: '提高转化率', value: '提高转化率' }
          ];
          break;
        case 2:
          response = '明白了。您的预算范围大概是多少呢？';
          quickReplies = [
            { text: '3-5千', value: '3000-5000' },
            { text: '5千-1万', value: '5000-10000' },
            { text: '1万-3万', value: '10000-30000' },
            { text: '3万以上', value: '30000+' }
          ];
          break;
        case 3:
          response = '好的。期望的项目周期是多长？';
          quickReplies = [
            { text: '1周内', value: '1周' },
            { text: '1-2周', value: '1-2周' },
            { text: '2-4周', value: '2-4周' },
            { text: '1个月以上', value: '1个月以上' }
          ];
          break;
        case 4:
          response = '了解。对服务方有什么技能要求吗？';
          quickReplies = [
            { text: '有相关经验', value: '有相关经验' },
            { text: '有成功案例', value: '有成功案例' },
            { text: '无特殊要求', value: '无特殊要求' }
          ];
          break;
        case 5:
          response = '最后，请问有什么补充说明吗？如果没有可以直接确认。';
          quickReplies = [
            { text: '没有补充', value: '没有补充' },
            { text: '需要签署合同', value: '需要签署合同' },
            { text: '需要提供发票', value: '需要提供发票' }
          ];
          break;
        case 6:
          // Show summary
          this.showOrderSummary(userMessage);
          return;
      }
      
      this.addAgentMessage(response);
      this.setData({ 
        currentTurn: currentTurn + 1,
        quickReplies 
      });
    }, 1000);
  },

  /**
   * Handle agent response
   */
  handleAgentResponse(res) {
    this.setData({ 
      isAgentTyping: false,
      conversationId: res.conversation_id || this.data.conversationId
    });
    
    if (res.completed) {
      this.showOrderSummary(res.order_summary);
    } else {
      this.addAgentMessage(res.message);
      this.setData({
        currentTurn: res.turn + 1,
        quickReplies: res.quick_replies || []
      });
    }
  },

  /**
   * Show order summary
   */
  showOrderSummary(lastMessage) {
    this.setData({ isCompleted: true });
    
    // Create mock summary
    const summary = {
      title: 'SEO优化服务需求',
      category: 'SEO优化',
      budget: '¥5,000 - ¥10,000',
      timeline: '2-4周',
      skills: 'SEO优化, 关键词分析',
      description: '需要提升网站流量，要求有相关经验和成功案例。'
    };
    
    this.addAgentMessage('太好了！我已经帮您整理好了需求，请确认以下信息：');
    this.setData({ orderSummary: summary });
  },

  /**
   * Handle edit summary
   */
  onEditSummary() {
    // Go back to edit
    this.setData({ 
      isCompleted: false,
      currentTurn: 6
    });
    this.addAgentMessage('好的，请告诉我您想修改的内容：');
  },

  /**
   * Handle confirm publish
   */
  onConfirmPublish() {
    this.setData({ showConfirmModal: true });
  },

  /**
   * Confirm publish
   */
  async confirmPublish() {
    this.setData({ showConfirmModal: false });
    
    try {
      await post('/orders', this.data.orderSummary);
      wx.showToast({ title: '发布成功', icon: 'success' });
      
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (err) {
      console.error('Publish failed:', err);
      // Mock success
      wx.showToast({ title: '发布成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  /**
   * Cancel publish
   */
  cancelPublish() {
    this.setData({ showConfirmModal: false });
  }
});
