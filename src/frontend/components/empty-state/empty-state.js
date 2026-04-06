/**
 * Empty State Component
 * Empty state placeholder
 * Props: image, title, description, buttonText
 * Events: buttonTap
 */

Component({
  /**
   * Component properties
   */
  properties: {
    // Preset image type: 'empty', 'search', 'error', 'network', 'nodata'
    image: {
      type: String,
      value: 'empty'
    },
    // Custom image URL
    imageSrc: {
      type: String,
      value: ''
    },
    // Title text
    title: {
      type: String,
      value: '暂无数据'
    },
    // Description text
    description: {
      type: String,
      value: ''
    },
    // Action button text
    buttonText: {
      type: String,
      value: ''
    }
  },

  /**
   * Component data
   */
  data: {
    imageEmoji: '📭'
  },

  /**
   * Component lifetimes
   */
  lifetimes: {
    attached() {
      this.updateImage();
    }
  },

  /**
   * Observers
   */
  observers: {
    'image': function() {
      this.updateImage();
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Update image based on preset
     */
    updateImage() {
      const emojiMap = {
        'empty': '📭',
        'search': '🔍',
        'error': '😅',
        'network': '📡',
        'nodata': '📋',
        'order': '📋',
        'message': '💬',
        'notification': '🔔'
      };

      this.setData({
        imageEmoji: emojiMap[this.properties.image] || '📭'
      });
    },

    /**
     * Handle button tap
     */
    onButtonTap() {
      this.triggerEvent('buttonTap');
    }
  }
});
