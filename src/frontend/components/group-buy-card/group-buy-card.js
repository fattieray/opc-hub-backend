/**
 * Group Buy Card Component
 * Card for displaying group buys in feed and lists
 * Props: title, category, leaderName, leaderAvatar, currentMembers, targetMembers,
 *        currentPrice, originalPrice, deadline, status
 */

const { formatRelativeTime } = require('../../utils/format.js');

Component({
  /**
   * Component properties
   */
  properties: {
    // Group buy ID
    groupBuyId: {
      type: String,
      value: ''
    },
    // Title
    title: {
      type: String,
      value: ''
    },
    // Category name
    category: {
      type: String,
      value: ''
    },
    // Leader info
    leaderName: {
      type: String,
      value: ''
    },
    leaderAvatar: {
      type: String,
      value: ''
    },
    // Members
    currentMembers: {
      type: Number,
      value: 0
    },
    targetMembers: {
      type: Number,
      value: 10
    },
    // Price
    currentPrice: {
      type: Number,
      value: 0
    },
    originalPrice: {
      type: Number,
      value: 0
    },
    // Deadline (ISO string or timestamp)
    deadline: {
      type: String,
      value: ''
    },
    // Status: 'recruiting', 'pending_vote', 'in_progress', 'completed', 'cancelled'
    status: {
      type: String,
      value: 'recruiting'
    }
  },

  /**
   * Component data
   */
  data: {
    progressPercent: 0,
    remainingMembers: 0,
    deadlineText: '',
    statusText: '',
    statusMap: {
      'recruiting': '加入拼团',
      'pending_vote': '去投票',
      'in_progress': '进行中',
      'completed': '已完成',
      'cancelled': '已取消'
    }
  },

  /**
   * Component observers
   */
  observers: {
    'currentMembers, targetMembers': function(current, target) {
      const percent = target > 0 ? Math.round((current / target) * 100) : 0;
      const remaining = Math.max(0, target - current);
      this.setData({
        progressPercent: Math.min(100, percent),
        remainingMembers: remaining
      });
    },
    'deadline': function(deadline) {
      if (!deadline) {
        this.setData({ deadlineText: '已截止' });
        return;
      }
      
      const deadlineDate = new Date(deadline);
      const now = new Date();
      const diff = deadlineDate - now;
      
      if (diff <= 0) {
        this.setData({ deadlineText: '已截止' });
        return;
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      
      if (days > 0) {
        this.setData({ deadlineText: `${days}天${hours}小时后截止` });
      } else if (hours > 0) {
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        this.setData({ deadlineText: `${hours}小时${minutes}分钟后截止` });
      } else {
        const minutes = Math.floor(diff / (1000 * 60));
        this.setData({ deadlineText: `${minutes}分钟后截止` });
      }
    },
    'status': function(status) {
      this.setData({
        statusText: this.data.statusMap[status] || '加入拼团'
      });
    }
  },

  /**
   * Component lifecycle
   */
  lifetimes: {
    attached() {
      // Trigger observers
      const { currentMembers, targetMembers, deadline, status } = this.properties;
      this.observers['currentMembers, targetMembers'].call(this, currentMembers, targetMembers);
      this.observers['deadline'].call(this, deadline);
      this.observers['status'].call(this, status);
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Handle card tap
     */
    onTap() {
      this.triggerEvent('tap', {
        groupBuyId: this.properties.groupBuyId,
        groupBuy: this.properties
      });
    }
  }
});