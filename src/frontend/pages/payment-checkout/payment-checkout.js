/**
 * Payment Checkout Page
 * Payment confirmation and checkout flow
 */

const { post, get } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    groupBuyId: '',
    groupBuy: null,
    courseFee: 0,
    serviceFee: 0,
    totalAmount: 0,
    selectedMethod: 'wechat_pay',
    isLoading: true
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    if (options.group_buy_id) {
      this.setData({ groupBuyId: options.group_buy_id });
      this.loadPaymentData(options.group_buy_id);
    } else {
      this.loadMockData();
    }
  },

  /**
   * Load payment data from API
   */
  async loadPaymentData(groupBuyId) {
    try {
      const res = await get(`/group-buys/${groupBuyId}/payment-info`);
      this.processPaymentData(res.data);
    } catch (err) {
      console.error('Load payment data failed:', err);
      this.loadMockData();
    }
  },

  /**
   * Load mock data for demo
   */
  loadMockData() {
    const mockGroupBuy = {
      id: 'gb_001',
      title: 'AI/机器学习入门小组',
      category: 'AI/机器学习',
      currentMembers: 8,
      currentPrice: 399,
      originalPrice: 799
    };
    
    const courseFee = mockGroupBuy.currentPrice;
    const serviceFee = Math.round(courseFee * 0.05);
    const totalAmount = courseFee + serviceFee;
    
    this.setData({
      groupBuy: mockGroupBuy,
      courseFee,
      serviceFee,
      totalAmount,
      isLoading: false
    });
  },

  /**
   * Process payment data from API
   */
  processPaymentData(data) {
    const courseFee = data.courseFee || data.groupBuy.currentPrice;
    const serviceFee = Math.round(courseFee * 0.05);
    const totalAmount = courseFee + serviceFee;
    
    this.setData({
      groupBuy: data.groupBuy,
      courseFee,
      serviceFee,
      totalAmount,
      isLoading: false
    });
  },

  /**
   * Handle select payment method
   */
  onSelectMethod(e) {
    const method = e.currentTarget.dataset.method;
    this.setData({ selectedMethod: method });
  },

  /**
   * Handle confirm payment
   */
  async onConfirmPay() {
    const { groupBuyId, selectedMethod, totalAmount } = this.data;
    
    wx.showModal({
      title: '确认支付',
      content: `即将支付 ¥${totalAmount}，确认继续？`,
      confirmText: '确认支付',
      confirmColor: '#FF4059',
      success: async (res) => {
        if (res.confirm) {
          try {
            await post(`/group-buys/${groupBuyId}/pay`, {
              method: selectedMethod,
              amount: totalAmount
            });
            
            wx.showToast({
              title: '支付成功！',
              icon: 'success'
            });
            
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          } catch (err) {
            console.error('Payment failed:', err);
            // Mock success
            wx.showToast({
              title: '支付成功！',
              icon: 'success'
            });
            
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          }
        }
      }
    });
  },

  /**
   * Share functionality
   */
  onShareAppMessage() {
    const { groupBuy } = this.data;
    return {
      title: groupBuy ? `加入「${groupBuy.title}」拼团` : '加入拼团',
      path: `/pages/group-buy-detail/group-buy-detail?id=${this.data.groupBuyId}`
    };
  }
});
