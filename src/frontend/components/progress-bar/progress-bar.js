/**
 * Progress Bar Component
 * Linear progress bar with animated fill
 * Props: percent (0-100), color, height, showLabel
 */

Component({
  /**
   * Component properties
   */
  properties: {
    // Progress percentage (0-100)
    percent: {
      type: Number,
      value: 0,
      observer(newVal) {
        this.updateProgress(newVal);
      }
    },
    // Bar color (hex, rgb, or css variable)
    color: {
      type: String,
      value: '#FF4059' // Default coral
    },
    // Background color
    bgColor: {
      type: String,
      value: '#EEEEEE'
    },
    // Bar height in rpx
    height: {
      type: Number,
      value: 8
    },
    // Border radius
    radius: {
      type: Number,
      value: 9999
    },
    // Show percentage label
    showLabel: {
      type: Boolean,
      value: false
    },
    // Label position: 'right', 'inside'
    labelPosition: {
      type: String,
      value: 'right'
    },
    // Animation duration in ms
    duration: {
      type: Number,
      value: 500
    },
    // Enable animation
    animated: {
      type: Boolean,
      value: true
    }
  },

  /**
   * Component data
   */
  data: {
    displayPercent: 0,
    barStyle: '',
    fillStyle: ''
  },

  /**
   * Component lifecycle
   */
  lifetimes: {
    attached() {
      this.updateStyles();
      this.updateProgress(this.properties.percent);
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Update progress bar styles
     */
    updateStyles() {
      const { height, radius, bgColor, color, duration, animated } = this.properties;
      
      const barStyle = `height: ${height}rpx; background: ${bgColor}; border-radius: ${radius}rpx;`;
      
      let fillStyle = `background: ${color}; border-radius: ${radius}rpx;`;
      if (animated) {
        fillStyle += ` transition: width ${duration}ms ease-out;`;
      }
      
      this.setData({ barStyle, fillStyle });
    },

    /**
     * Update progress value with animation
     */
    updateProgress(percent) {
      // Clamp value between 0 and 100
      const clampedPercent = Math.max(0, Math.min(100, percent));
      
      this.setData({
        displayPercent: clampedPercent
      });
    },

    /**
     * Set progress programmatically
     */
    setProgress(percent) {
      this.updateProgress(percent);
    }
  }
});
