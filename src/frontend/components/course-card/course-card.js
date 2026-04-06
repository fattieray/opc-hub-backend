/**
 * Course Card Component
 * Card for courses in feed
 * Shows: cover image, title, provider, price (or "免费"), enrollment count
 */

const { formatCurrency, formatCompactNumber } = require('../../utils/format.js');

Component({
  /**
   * Component properties
   */
  properties: {
    // Course ID
    courseId: {
      type: String,
      value: ''
    },
    // Course title
    title: {
      type: String,
      value: ''
    },
    // Cover image URL
    coverImage: {
      type: String,
      value: ''
    },
    // Provider name
    provider: {
      type: String,
      value: ''
    },
    // Price (null or 0 for free)
    price: {
      type: Number,
      value: null
    },
    // Original price (for discounts)
    originalPrice: {
      type: Number,
      value: null
    },
    // Enrollment count
    enrollmentCount: {
      type: Number,
      value: 0
    },
    // Rating (0-5)
    rating: {
      type: Number,
      value: 0
    },
    // Duration in minutes
    duration: {
      type: Number,
      value: 0
    },
    // Course category
    category: {
      type: String,
      value: ''
    },
    // Whether user is enrolled
    isEnrolled: {
      type: Boolean,
      value: false
    },
    // Progress percentage (0-100)
    progress: {
      type: Number,
      value: 0
    }
  },

  /**
   * Component data
   */
  data: {
    formattedPrice: '',
    formattedOriginalPrice: '',
    formattedEnrollment: '',
    isFree: false,
    displayRating: []
  },

  /**
   * Observers
   */
  observers: {
    'price': function(price) {
      const isFree = price === null || price === 0;
      this.setData({
        isFree: isFree,
        formattedPrice: isFree ? '免费' : formatCurrency(price, true, 0)
      });
    },
    'originalPrice': function(originalPrice) {
      if (originalPrice && originalPrice > 0) {
        this.setData({
          formattedOriginalPrice: formatCurrency(originalPrice, true, 0)
        });
      }
    },
    'enrollmentCount': function(count) {
      this.setData({
        formattedEnrollment: formatCompactNumber(count)
      });
    },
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
        courseId: this.properties.courseId,
        course: this.properties
      });
    },

    /**
     * Handle image load error
     */
    onImageError() {
      this.setData({
        coverImage: '/assets/icons/course-default.png'
      });
    }
  }
});
