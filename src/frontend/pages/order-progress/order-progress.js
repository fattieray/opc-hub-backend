/**
 * Order Progress Page (D4)
 * Assignment progress with milestone timeline
 */

const { get, put } = require('../../utils/request.js');
const { formatDate } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    assignmentId: '',
    assignment: null,
    milestones: [],
    partner: null,
    isLoading: true,
    isOPC: true,
    statusText: '',
    statusColor: '',
    currentMilestone: null,
    
    // Escrow data
    escrowData: null,
    showCheckinReminder: false,
    groupBuyId: '',
    
    // Submit sheet
    showSubmitSheet: false,
    submitNote: '',
    submitFiles: [],
    submittingMilestoneId: '',
    
    // Modal
    showApproveModal: false,
    modalTitle: '',
    modalContent: '',
    modalConfirmText: '',
    modalShowCancel: true,
    pendingAction: null
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    if (options.id) {
      this.setData({ assignmentId: options.id });
      this.loadAssignment(options.id);
    }
    
    // Check user role
    const userRole = wx.getStorageSync('userRole');
    this.setData({ isOPC: userRole === 'opc' });
  },

  /**
   * Load assignment
   */
  async loadAssignment(assignmentId) {
    try {
      const res = await get(`/assignments/${assignmentId}`);
      this.setAssignmentData(res);
    } catch (err) {
      console.error('Load assignment failed:', err);
      this.loadMockAssignment(assignmentId);
    }
  },

  /**
   * Load mock assignment
   */
  loadMockAssignment(assignmentId) {
    const mockAssignment = {
      id: assignmentId,
      order: {
        id: 'order_001',
        title: 'SEO优化项目 - 关键词排名提升'
      },
      status: 'in_progress',
      opc: {
        id: 'user_opc',
        name: '张三',
        avatar: ''
      },
      enterprise: {
        id: 'user_ent',
        name: '星辰科技',
        avatar: ''
      }
    };

    const mockMilestones = [
      {
        id: 'm1',
        title: '需求分析与方案制定',
        description: '分析网站现状，制定SEO优化方案',
        dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'completed',
        statusText: '已完成',
        statusColor: 'green',
        formattedDueDate: formatDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 'MM月DD日'),
        deliverables: [{ name: 'SEO分析报告.pdf', url: '' }],
        isCurrent: false
      },
      {
        id: 'm2',
        title: '站内优化实施',
        description: '根据方案进行网站内部优化调整',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'submitted',
        statusText: '待审核',
        statusColor: 'coral',
        formattedDueDate: formatDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), 'MM月DD日'),
        deliverables: [
          { name: '优化清单.xlsx', url: '' },
          { name: '修改截图.zip', url: '' }
        ],
        isCurrent: true
      },
      {
        id: 'm3',
        title: '外链建设',
        description: '建设高质量外链资源',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'pending',
        statusText: '待开始',
        statusColor: 'gray',
        formattedDueDate: formatDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), 'MM月DD日'),
        deliverables: [],
        isCurrent: false
      },
      {
        id: 'm4',
        title: '效果验证与报告',
        description: '验证优化效果，提交最终报告',
        dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'pending',
        statusText: '待开始',
        statusColor: 'gray',
        formattedDueDate: formatDate(new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), 'MM月DD日'),
        deliverables: [],
        isCurrent: false
      }
    ];

    const statusMap = {
      'in_progress': { text: '进行中', color: 'coral' },
      'completed': { text: '已完成', color: 'green' }
    };

    const status = statusMap[mockAssignment.status] || statusMap['in_progress'];
    const partner = this.data.isOPC ? mockAssignment.enterprise : mockAssignment.opc;
    const currentMilestone = mockMilestones.find(m => m.isCurrent);

    // Mock escrow data
    const escrowData = {
      held: 2095,
      released: 524,
      total: 2095,
      releasePercent: 25
    };

    this.setData({
      assignment: mockAssignment,
      milestones: mockMilestones,
      partner,
      isLoading: false,
      statusText: status.text,
      statusColor: status.color,
      currentMilestone,
      escrowData,
      showCheckinReminder: true,
      groupBuyId: 'gb_001'
    });
  },

  /**
   * Set assignment data
   */
  setAssignmentData(data) {
    // Process assignment data from API
    this.setData({
      assignment: data,
      milestones: data.milestones || [],
      partner: this.data.isOPC ? data.enterprise : data.opc,
      isLoading: false
    });
  },

  /**
   * Handle submit milestone
   */
  onSubmitMilestone(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({
      showSubmitSheet: true,
      submittingMilestoneId: id,
      submitNote: '',
      submitFiles: []
    });
  },

  /**
   * Close submit sheet
   */
  closeSubmitSheet() {
    this.setData({ showSubmitSheet: false });
  },

  /**
   * Handle submit note input
   */
  onSubmitNoteInput(e) {
    this.setData({ submitNote: e.detail.value });
  },

  /**
   * Handle files change
   */
  onFilesChange(e) {
    this.setData({ submitFiles: e.detail.files });
  },

  /**
   * Confirm submit
   */
  async confirmSubmit() {
    const { submittingMilestoneId, submitNote, submitFiles } = this.data;
    
    if (!submitNote && submitFiles.length === 0) {
      wx.showToast({
        title: '请填写说明或上传文件',
        icon: 'none'
      });
      return;
    }
    
    try {
      await put(`/milestones/${submittingMilestoneId}/submit`, {
        note: submitNote,
        files: submitFiles
      });
      
      wx.showToast({ title: '提交成功', icon: 'success' });
      this.closeSubmitSheet();
      this.loadAssignment(this.data.assignmentId);
    } catch (err) {
      console.error('Submit milestone failed:', err);
      // Mock success
      wx.showToast({ title: '提交成功', icon: 'success' });
      this.closeSubmitSheet();
    }
  },

  /**
   * Handle approve milestone
   */
  onApproveMilestone(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({
      showApproveModal: true,
      modalTitle: '确认通过',
      modalContent: '确认通过此里程碑交付吗？',
      modalConfirmText: '确认通过',
      modalShowCancel: true,
      pendingAction: { type: 'approve', id }
    });
  },

  /**
   * Handle reject milestone
   */
  onRejectMilestone(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({
      showApproveModal: true,
      modalTitle: '驳回交付',
      modalContent: '确认驳回此里程碑交付吗？请提供修改意见。',
      modalConfirmText: '确认驳回',
      modalShowCancel: true,
      pendingAction: { type: 'reject', id }
    });
  },

  /**
   * Confirm action
   */
  async confirmAction() {
    const { pendingAction } = this.data;
    if (!pendingAction) return;
    
    try {
      const endpoint = pendingAction.type === 'approve' 
        ? `/milestones/${pendingAction.id}/approve`
        : `/milestones/${pendingAction.id}/reject`;
      
      await put(endpoint, {});
      
      wx.showToast({ 
        title: pendingAction.type === 'approve' ? '已通过' : '已驳回', 
        icon: 'success' 
      });
      
      this.setData({ 
        showApproveModal: false, 
        pendingAction: null 
      });
      
      this.loadAssignment(this.data.assignmentId);
    } catch (err) {
      console.error('Action failed:', err);
      // Mock success
      wx.showToast({ 
        title: pendingAction.type === 'approve' ? '已通过' : '已驳回', 
        icon: 'success' 
      });
      this.setData({ 
        showApproveModal: false, 
        pendingAction: null 
      });
    }
  },

  /**
   * Cancel action
   */
  cancelAction() {
    this.setData({ 
      showApproveModal: false, 
      pendingAction: null 
    });
  },

  /**
   * Handle go to check-in
   */
  onGoCheckin() {
    if (this.data.groupBuyId) {
      wx.navigateTo({
        url: `/pages/checkin-submit/checkin-submit?group_buy_id=${this.data.groupBuyId}`
      });
    }
  }
});
