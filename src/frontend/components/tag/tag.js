Component({
  /**
   * Component properties
   */
  properties: {
    // Tag text
    text: {
      type: String,
      value: ''
    },
    // Tag type: 'skill', 'status', 'category'
    type: {
      type: String,
      value: 'skill'
    },
    // Tag color: 'coral', 'blue', 'green', 'orange', 'gray'
    color: {
      type: String,
      value: 'coral'
    },
    // Show close button
    closable: {
      type: Boolean,
      value: false
    },
    // Show status dot (for status type)
    showDot: {
      type: Boolean,
      value: true
    },
    // Icon path
    icon: {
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
      this.triggerEvent('tap', e.detail);
    },

    onClose(e) {
      e.stopPropagation();
      this.triggerEvent('close', e.detail);
    }
  }
});
