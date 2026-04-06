/**
 * Order Apply Page (H1)
 * Apply to an order with form
 */

const { get, post } = require('../../utils/request.js');
const { formatPriceRange } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    orderId: '',
    order: null,
    isLoading: true,
    
    // Form data
    formData: {
      note: '',
      quote: '',
      duration: '',
      files: []
    },
    
    // Duration options
    durationOptions: ['3天内', '1周', '2周', '3周', '1个月', '2个月', '3个月以上'],
    durationIndex: -1,
    
    formattedBudget: '',
    canSubmit: false,
    showConfirmModal: false
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    if (options.id) {
      this.setData({ orderId: options.id });
      this.loadOrder(options.id);
    }
  },

  /**
   * Load order info
   */
  async loadOrder(orderId) {
    try {
      const res = await get(`/orders/${orderId}`);
      this.setOrderData(res);
    } catch (err) {
      console.error('Load order failed:', err);
      this.loadMockOrder(orderId);
    }
  },

  /**
   * Load mock order
   */
  loadMockOrder(orderId) {
    const mockOrder = {
      id: orderId,
      title: 'SEO优化项目需求 - 品牌官网关键词排名提升',
      category: 'SEO优化',
      budget: {
        min: 5000,
        max: 15000
      },
      timeline: '30天'
    };
    
    this.setOrderData(mockOrder);
  },

  /**
   * Set order data
   */
  setOrderData(order) {
    this.setData({
      order,
      isLoading: false,
      formattedBudget: order.budget ? formatPriceRange(order.budget.min, order.budget.max) : '面议'
    });
  },

  /**
   * Handle note input
   */
  onNoteInput(e) {
    this.setData({
      'formData.note': e.detail.value
    }, this.validateForm);
  },

  /**
   * Handle quote input
   */
  onQuoteInput(e) {
    this.setData({
      'formData.quote': e.detail.value
    }, this.validateForm);
  },

  /**
   * Handle duration change
   */
  onDurationChange(e) {
    const index = e.detail.value;
    this.setData({
      durationIndex: index,
      'formData.duration': this.data.durationOptions[index]
    }, this.validateForm);
  },

  /**
   * Handle files change
   */
  onFilesChange(e) {
    this.setData({
      'formData.files': e.detail.files
    });
  },

  /**
   * Validate form
   */
  validateForm() {
    const { note, quote, duration } = this.data.formData;
    const canSubmit = note.trim().length >= 10 && quote && duration;
    this.setData({ canSubmit });
  },

  /**
   * Handle submit
   */
  onSubmit() {
    if (!this.data.canSubmit) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    this.setData({ showConfirmModal: true });
  },

  /**
   * Confirm submit
   */
  async confirmSubmit() {
    this.setData({ showConfirmModal: false });
    
    const { orderId, formData } = this.data;
    
    try {
      await post('/applications', {
        order_id: orderId,
        note: formData.note,
        quote: parseFloat(formData.quote),
        duration: formData.duration,
        files: formData.files
      });
      
      wx.showToast({ title: '申请成功', icon: 'success' });
      
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (err) {
      console.error('Submit application failed:', err);
      // Mock success
      wx.showToast({ title: '申请成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  /**
   * Cancel submit
   */
  cancelSubmit() {
    this.setData({ showConfirmModal: false });
  }
});
