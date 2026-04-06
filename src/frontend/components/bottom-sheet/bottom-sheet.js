/**
 * Bottom Sheet Component
 * Slide-up bottom panel
 * Props: visible, title, height, scrollable
 * Events: close
 */

Component({
  /**
   * Component properties
   */
  properties: {
    // Whether bottom sheet is visible
    visible: {
      type: Boolean,
      value: false
    },
    // Sheet title
    title: {
      type: String,
      value: ''
    },
    // Sheet height (CSS value)
    height: {
      type: String,
      value: 'auto'
    },
    // Whether content is scrollable
    scrollable: {
      type: Boolean,
      value: true
    },
    // Close on overlay tap
    closeOnOverlay: {
      type: Boolean,
      value: true
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Handle overlay tap
     */
    onOverlayTap() {
      if (this.properties.closeOnOverlay) {
        this.onClose();
      }
    },

    /**
     * Prevent event bubble
     */
    preventBubble() {},

    /**
     * Prevent scroll on overlay
     */
    preventMove() {},

    /**
     * Handle close action
     */
    onClose() {
      this.triggerEvent('close');
    }
  }
});
