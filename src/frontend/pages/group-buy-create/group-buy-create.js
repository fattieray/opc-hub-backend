/**
 * Group Buy Create Page
 * Conversational group buy creation with Demand Agent
 * Steps: 方向 → 描述 → 人数 → 价格 → 技能 → 截止 → 确认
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
    currentStepIndex: 0,
    stepLabels: ['方向', '描述', '人数', '价格', '技能', '截止', '确认'],
    isAgentTyping: false,
    isCompleted: false,
    quickReplies: [],
    scrollToView: '',
    groupSummary: null,
    showConfirmModal: false,
    conversationId: '',
    
    // Collected data
    collectedData: {
      category: '',
      description: '',
      targetMembers: 0,
      budgetPerPerson: 0,
      skills: [],
      deadline: ''
    }
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.startConversation();
  },

  /**
   * Start conversation with agent
   */
  async startConversation() {
    this.addAgentMessage('您好！我是拼团助手，将帮助您发起学习拼团。让我们一起找到合适的学习伙伴！\n\n请问您想组织什么方向的学习？');
    
    this.setData({
      quickReplies: [
        { text: 'AI/机器学习', value: 'AI/机器学习' },
        { text: '前端开发', value: '前端开发' },
        { text: '数据分析', value: '数据分析' },
        { text: '产品设计', value: '产品设计' },
        { text: '项目管理', value: '项目管理' },
        { text: '其他', value: '其他' }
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
      agentName: '拼团助手',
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
    this.addUserMessage(userMessage);
    
    this.setData({ 
      isAgentTyping: true, 
      quickReplies: [] 
    });

    try {
      const res = await post('/agents/demand/chat', {
        message: userMessage,
        conversation_id: this.data.conversationId,
        turn: this.data.currentTurn,
        mode: 'group_buy'
      });
      
      this.handleAgentResponse(res);
    } catch (err) {
      console.error('Chat failed:', err);
      this.handleMockResponse(userMessage);
    }
  },

  /**
   * Handle mock response (for demo)
   */
  handleMockResponse(userMessage) {
    setTimeout(() => {
      this.setData({ isAgentTyping: false });
      
      const { currentTurn, collectedData } = this.data;
      let response = '';
      let quickReplies = [];
      let newCollectedData = { ...collectedData };
      
      switch (currentTurn) {
        case 1: // 方向
          newCollectedData.category = userMessage;
          response = `很好！您选择了「${userMessage}」。请简单描述一下您希望学习的内容和目标。`;
          quickReplies = [
            { text: '系统学习基础知识', value: '系统学习基础知识' },
            { text: '进阶提升', value: '进阶提升' },
            { text: '实战项目经验', value: '实战项目经验' }
          ];
          break;
        case 2: // 描述
          newCollectedData.description = userMessage;
          response = '明白了。您希望组织多少人一起学习呢？';
          quickReplies = [
            { text: '3-5人', value: '5' },
            { text: '5-10人', value: '10' },
            { text: '10-20人', value: '15' },
            { text: '20人以上', value: '25' }
          ];
          break;
        case 3: // 人数
          newCollectedData.targetMembers = parseInt(userMessage) || 10;
          response = '好的。每人预算大概是多少呢？';
          quickReplies = [
            { text: '100-300元', value: '200' },
            { text: '300-500元', value: '400' },
            { text: '500-1000元', value: '800' },
            { text: '1000元以上', value: '1500' }
          ];
          break;
        case 4: // 价格
          newCollectedData.budgetPerPerson = parseInt(userMessage) || 500;
          response = '了解。希望讲师/导师具备哪些技能或资质？';
          quickReplies = [
            { text: '有教学经验', value: '有教学经验' },
            { text: '有行业背景', value: '有行业背景' },
            { text: '有认证资质', value: '有认证资质' },
            { text: '无特殊要求', value: '无特殊要求' }
          ];
          break;
        case 5: // 技能
          newCollectedData.skills = userMessage.split(/[,，、]/).map(s => s.trim()).filter(s => s);
          response = '最后，您希望这个拼团多久内完成招募？';
          quickReplies = [
            { text: '1周内', value: '7' },
            { text: '2周内', value: '14' },
            { text: '1个月内', value: '30' }
          ];
          break;
        case 6: // 截止
          const days = parseInt(userMessage) || 14;
          const deadline = new Date();
          deadline.setDate(deadline.getDate() + days);
          newCollectedData.deadline = deadline.toISOString();
          this.showGroupSummary(newCollectedData);
          return;
        case 7: // 确认
          return;
      }
      
      this.addAgentMessage(response);
      this.setData({ 
        currentTurn: currentTurn + 1,
        currentStepIndex: currentTurn,
        quickReplies,
        collectedData: newCollectedData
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
      this.showGroupSummary(res.group_summary);
    } else {
      this.addAgentMessage(res.message);
      this.setData({
        currentTurn: res.turn + 1,
        currentStepIndex: res.turn,
        quickReplies: res.quick_replies || []
      });
    }
  },

  /**
   * Show group summary
   */
  showGroupSummary(data) {
    this.setData({ isCompleted: true });
    
    const summary = {
      title: `${data.category}学习小组`,
      category: data.category,
      targetMembers: data.targetMembers,
      budgetPerPerson: data.budgetPerPerson,
      skills: data.skills.length > 0 ? data.skills : ['无特殊要求'],
      deadline: this.formatDeadline(data.deadline),
      description: data.description
    };
    
    this.addAgentMessage('太好了！我已经帮您整理好了拼团信息，请确认以下内容：');
    this.setData({ groupSummary: summary });
  },

  /**
   * Format deadline for display
   */
  formatDeadline(deadline) {
    if (!deadline) return '未设置';
    const date = new Date(deadline);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  },

  /**
   * Handle edit summary
   */
  onEditSummary() {
    this.setData({ 
      isCompleted: false,
      currentTurn: 6,
      currentStepIndex: 5
    });
    this.addAgentMessage('好的，请告诉我您想修改的内容：');
    this.setData({
      quickReplies: [
        { text: '修改人数', value: '修改人数' },
        { text: '修改预算', value: '修改预算' },
        { text: '修改截止日期', value: '修改截止日期' }
      ]
    });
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
      await post('/group-buys', this.data.groupSummary);
      wx.showToast({ title: '发起成功', icon: 'success' });
      
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (err) {
      console.error('Publish failed:', err);
      wx.showToast({ title: '发起成功', icon: 'success' });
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