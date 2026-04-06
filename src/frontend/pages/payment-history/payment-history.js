/**
 * Payment History Page
 * Transaction history list
 */

const { get, post } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    transactions: [],
    filteredTransactions: [],
    currentFilter: 'all',
    isLoading: true
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    this.loadTransactions();
  },

  /**
   * Load transactions from API
   */
  async loadTransactions() {
    try {
      const res = await get('/payments/history');
      this.processTransactions(res.data);
    } catch (err) {
      console.error('Load transactions failed:', err);
      this.loadMockData();
    }
  },

  /**
   * Load mock data for demo
   */
  loadMockData() {
    const mockTransactions = [
      {
        id: 't1',
        title: 'AI/机器学习入门小组',
        groupBuyId: 'gb_001',
        amount: 399,
        fee: 20,
        total: 419,
        method: 'wechat_pay',
        methodIcon: '💚',
        methodName: '微信支付',
        status: 'escrow_held',
        statusText: '托管中',
        paidAt: '2026-04-01 14:30',
        escrow: {
          held: 419,
          released: 0,
          milestonesDone: 1,
          milestonesTotal: 4,
          milestonePercent: 25,
          attendanceCurrent: 92,
          attendanceThreshold: 80
        },
        expanded: false
      },
      {
        id: 't2',
        title: 'Python Web开发实战',
        groupBuyId: 'gb_002',
        amount: 299,
        fee: 15,
        total: 314,
        method: 'alipay',
        methodIcon: '🔵',
        methodName: '支付宝',
        status: 'released',
        statusText: '已释放',
        paidAt: '2026-03-15 10:20',
        escrow: {
          held: 0,
          released: 314,
          milestonesDone: 3,
          milestonesTotal: 3,
          milestonePercent: 100,
          attendanceCurrent: 95,
          attendanceThreshold: 80
        },
        expanded: false
      },
      {
        id: 't3',
        title: '数据分析入门课程',
        groupBuyId: 'gb_003',
        amount: 199,
        fee: 10,
        total: 209,
        method: 'wechat_pay',
        methodIcon: '💚',
        methodName: '微信支付',
        status: 'refunded',
        statusText: '已退款',
        paidAt: '2026-02-20 09:15',
        expanded: false
      },
      {
        id: 't4',
        title: '产品设计思维课',
        groupBuyId: 'gb_004',
        amount: 599,
        fee: 30,
        total: 629,
        method: 'wechat_pay',
        methodIcon: '💚',
        methodName: '微信支付',
        status: 'paid',
        statusText: '已支付',
        paidAt: '2026-01-10 16:45',
        expanded: false
      }
    ];
    
    this.processTransactions(mockTransactions);
  },

  /**
   * Process transactions data
   */
  processTransactions(data) {
    this.setData({
      transactions: data,
      filteredTransactions: data,
      isLoading: false
    });
  },

  /**
   * Handle filter change
   */
  onFilterChange(e) {
    const filter = e.currentTarget.dataset.filter;
    const filtered = filter === 'all' 
      ? this.data.transactions 
      : this.data.transactions.filter(t => t.status === filter);
    
    this.setData({
      currentFilter: filter,
      filteredTransactions: filtered
    });
  },

  /**
   * Handle toggle detail
   */
  onToggleDetail(e) {
    const id = e.currentTarget.dataset.id;
    const transactions = this.data.filteredTransactions.map(t => {
      if (t.id === id) {
        return { ...t, expanded: !t.expanded };
      }
      return t;
    });
    
    this.setData({ filteredTransactions: transactions });
  },

  /**
   * Handle view group buy
   */
  onViewGroupBuy(e) {
    const groupBuyId = e.currentTarget.dataset.id;
    if (groupBuyId) {
      wx.navigateTo({
        url: `/pages/group-buy-detail/group-buy-detail?id=${groupBuyId}`
      });
    }
  },

  /**
   * Handle refund request
   */
  async onRefund(e) {
    const transactionId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '申请退款',
      content: '确认申请退款吗？退款将在1-3个工作日内处理。',
      confirmText: '确认申请',
      confirmColor: '#EF4444',
      success: async (res) => {
        if (res.confirm) {
          try {
            await post(`/payments/${transactionId}/refund`);
            
            wx.showToast({
              title: '退款申请已提交',
              icon: 'success'
            });
          } catch (err) {
            console.error('Refund failed:', err);
            // Mock success
            wx.showToast({
              title: '退款申请已提交',
              icon: 'success'
            });
          }
        }
      }
    });
  },

  /**
   * Share functionality
   */
  onShareAppMessage() {
    return {
      title: '我的交易记录 - OPC Hub',
      path: '/pages/payment-history/payment-history'
    };
  }
});
