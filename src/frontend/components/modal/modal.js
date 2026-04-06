/**
 * Modal Component
 * Confirmation/alert modal dialog
 * Props: visible, title, content, confirmText, cancelText, showCancel
 * Events: confirm, cancel
 */

Component({
  /**
   * Component properties
   */
  properties: {
    // Whether modal is visible
    visible: {
      type: Boolean,
      value: false
    },
    // Modal title
    title: {
      type: String,
      value: ''
    },
    // Modal content
    content: {
      type: String,
      value: ''
    },
    // Confirm button text
    confirmText: {
      type: String,
      value: '确定'
    },
    // Cancel button text
    cancelText: {
      type: String,
      value: '取消'
    },
    // Show cancel button
    showCancel: {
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
        this.triggerEvent('cancel');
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
     * Handle confirm button tap
     */
    onConfirm() {
      this.triggerEvent('confirm');
    },

    /**
     * Handle cancel button tap
     */
    onCancel() {
      this.triggerEvent('cancel');
    }
  }
});
