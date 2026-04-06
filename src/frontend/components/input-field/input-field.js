Component({
  /**
   * Component properties
   */
  properties: {
    // Input label
    label: {
      type: String,
      value: ''
    },
    // Input placeholder
    placeholder: {
      type: String,
      value: ''
    },
    // Input value
    value: {
      type: String,
      value: ''
    },
    // Input type: text, number, idcard, digit, password
    type: {
      type: String,
      value: 'text'
    },
    // Error state
    error: {
      type: Boolean,
      value: false
    },
    // Error message
    errorMessage: {
      type: String,
      value: ''
    },
    // Disabled state
    disabled: {
      type: Boolean,
      value: false
    },
    // Required field indicator
    required: {
      type: Boolean,
      value: false
    },
    // Max length
    maxlength: {
      type: Number,
      value: -1
    },
    // Show clear button
    showClear: {
      type: Boolean,
      value: true
    },
    // Show character count
    showCount: {
      type: Boolean,
      value: false
    },
    // Focus state
    focus: {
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
    }
  },

  /**
   * Component methods
   */
  methods: {
    onInput(e) {
      const { value } = e.detail;
      this.setData({ value });
      this.triggerEvent('input', { value });
    },

    onFocus(e) {
      this.triggerEvent('focus', e.detail);
    },

    onBlur(e) {
      this.triggerEvent('blur', e.detail);
    },

    onConfirm(e) {
      this.triggerEvent('confirm', e.detail);
    },

    onClear() {
      this.setData({ value: '' });
      this.triggerEvent('input', { value: '' });
      this.triggerEvent('clear');
    },

    onRightIconTap() {
      this.triggerEvent('righticontap');
    }
  }
});
