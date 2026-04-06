/**
 * Order Card Component
 * Card for service orders in feed
 * Shows: title, category tag, budget range, timeline, status badge
 */

const { formatPriceRange, formatRelativeTime } = require('../../utils/format.js');

Component({
  /**
   * Component properties
   */
  properties: {
    // Order ID
    orderId: {
      type: String,
      value: ''
    },
    // Order title
    title: {
      type: String,
      value: ''
    },
    // Category name
    category: {
      type: String,
      value: ''
    },
    // Budget range object {min, max}
    budget: {
      type: Object,
      value: null
    },
    // Timeline/duration
    timeline: {
      type: String,
      value: ''
    },
    // Status: 'open', 'in_progress', 'completed', 'cancelled'
    status: {
      type: String,
      value: 'open'
    },
    // Required skills array
    skills: {
      type: Array,
      value: []
    },
    // Publisher info
    publisher: {
      type: Object,
      value: null
    },
    // Published time
    publishedAt: {
      type: String,
      value: ''
    },
    // Number of applications
    applicationCount: {
      type: Number,
      value: 0
    }
  },

  /**
   * Component data
   */
  data: {
    formattedBudget: '',
    formattedTime: '',
    statusText: '',
    statusColor: ''
  },

  /**
   * Observers
   */
  observers: {
    'budget': function(budget) {
      if (budget && budget.min !== undefined && budget.max !== undefined) {
        const formatted = formatPriceRange(budget.min, budget.max);
        this.setData({ formattedBudget: formatted });
      }
    },
    'publishedAt': function(publishedAt) {
      if (publishedAt) {
        const formatted = formatRelativeTime(publishedAt);
        this.setData({ formattedTime: formatted });
      }
    },
    'status': function(status) {
      this.updateStatusDisplay(status);
    }
  },

  /**
   * Component lifecycle
   */
  lifetimes: {
    attached() {
      this.updateStatusDisplay(this.properties.status);
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Update status display based on status value
     */
    updateStatusDisplay(status) {
      const statusMap = {
        'open': { text: '招募中', color: 'green' },
        'in_progress': { text: '进行中', color: 'coral' },
        'completed': { text: '已完成', color: 'gray' },
        'cancelled': { text: '已取消', color: 'gray' }
      };
      
      const display = statusMap[status] || statusMap['open'];
      this.setData({
        statusText: display.text,
        statusColor: display.color
      });
    },

    /**
     * Handle card tap
     */
    onTap() {
      this.triggerEvent('tap', { 
        orderId: this.properties.orderId,
        order: this.properties
      });
    }
  }
});
