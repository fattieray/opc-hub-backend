Component({
  /**
   * Component properties
   */
  properties: {
    // Button text
    text: {
      type: String,
      value: ''
    },
    // Button type: primary, secondary, ghost, danger
    type: {
      type: String,
      value: 'primary'
    },
    // Button size: small, medium, large
    size: {
      type: String,
      value: 'medium'
    },
    // Disabled state
    disabled: {
      type: Boolean,
      value: false
    },
    // Loading state
    loading: {
      type: Boolean,
      value: false
    },
    // Full width block
    block: {
      type: Boolean,
      value: false
    },
    // Left icon path
    leftIcon: {
      type: String,
      value: ''
    },
    // Right icon path
    rightIcon: {
      type: String,
      value: ''
    },
    // Additional CSS class
    className: {
      type: String,
      value: ''
    },
    // Custom inline styles
    customStyle: {
      type: String,
      value: ''
    }
  },

  /**
   * Component methods
   */
  methods: {
    onTap(e) {
      if (this.properties.disabled || this.properties.loading) {
        return;
      }
      
      // Add press animation feedback
      wx.vibrateShort({
        type: 'light',
        fail: () => {} // Ignore if not supported
      });
      
      this.triggerEvent('tap', e.detail);
    }
  }
});
