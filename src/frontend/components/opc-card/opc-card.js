/**
 * OPC Card Component
 * Card for OPC (One Person Company) profiles
 * Shows: avatar, name, title, rating stars, skills tags (max 3)
 */

const { formatCompactNumber } = require('../../utils/format.js');

Component({
  /**
   * Component properties
   */
  properties: {
    // OPC User ID
    userId: {
      type: String,
      value: ''
    },
    // User name
    name: {
      type: String,
      value: ''
    },
    // Professional title
    title: {
      type: String,
      value: ''
    },
    // Avatar URL
    avatar: {
      type: String,
      value: ''
    },
    // Rating (0-5)
    rating: {
      type: Number,
      value: 0
    },
    // Number of ratings/reviews
    ratingCount: {
      type: Number,
      value: 0
    },
    // Skills array (max 3 displayed)
    skills: {
      type: Array,
      value: []
    },
    // Completed orders count
    completedOrders: {
      type: Number,
      value: 0
    },
    // Response rate percentage
    responseRate: {
      type: Number,
      value: 0
    },
    // Verified badge
    isVerified: {
      type: Boolean,
      value: false
    },
    // Online status
    isOnline: {
      type: Boolean,
      value: false
    }
  },

  /**
   * Component data
   */
  data: {
    displayRating: [],
    displaySkills: [],
    formattedCompletedOrders: '',
    formattedResponseRate: ''
  },

  /**
   * Observers
   */
  observers: {
    'rating': function(rating) {
      // Generate array for star rendering
      const stars = [];
      for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) {
          stars.push('full');
        } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
          stars.push('half');
        } else {
          stars.push('empty');
        }
      }
      this.setData({ displayRating: stars });
    },
    'skills': function(skills) {
      // Limit to max 3 skills
      this.setData({
        displaySkills: (skills || []).slice(0, 3)
      });
    },
    'completedOrders': function(count) {
      this.setData({
        formattedCompletedOrders: formatCompactNumber(count)
      });
    },
    'responseRate': function(rate) {
      this.setData({
        formattedResponseRate: Math.round(rate) + '%'
      });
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
        userId: this.properties.userId,
        opc: this.properties
      });
    },

    /**
     * Handle avatar tap
     */
    onAvatarTap(e) {
      e.stopPropagation();
      this.triggerEvent('avatartap', {
        userId: this.properties.userId
      });
    },

    /**
     * Handle skill tag tap
     */
    onSkillTap(e) {
      e.stopPropagation();
      const { skill } = e.currentTarget.dataset;
      this.triggerEvent('skilltap', { skill });
    },

    /**
     * Handle image load error
     */
    onImageError() {
      this.setData({
        avatar: '/assets/icons/default-avatar.png'
      });
    }
  }
});
