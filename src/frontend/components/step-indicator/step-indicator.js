Component({
  /**
   * Component properties
   */
  properties: {
    // Array of step labels
    steps: {
      type: Array,
      value: []
    },
    // Current active step (0-indexed)
    currentStep: {
      type: Number,
      value: 0
    },
    // Orientation: 'horizontal' or 'vertical'
    orientation: {
      type: String,
      value: 'horizontal'
    }
  },

  /**
   * Component observers
   */
  observers: {
    'currentStep': function(newVal) {
      // Validate currentStep is within bounds
      if (newVal < 0) {
        this.setData({ currentStep: 0 });
      } else if (this.properties.steps && newVal >= this.properties.steps.length) {
        this.setData({ currentStep: this.properties.steps.length - 1 });
      }
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Go to next step
     */
    nextStep() {
      const next = this.properties.currentStep + 1;
      if (next < this.properties.steps.length) {
        this.setData({ currentStep: next });
        this.triggerEvent('change', { currentStep: next });
      }
    },

    /**
     * Go to previous step
     */
    prevStep() {
      const prev = this.properties.currentStep - 1;
      if (prev >= 0) {
        this.setData({ currentStep: prev });
        this.triggerEvent('change', { currentStep: prev });
      }
    },

    /**
     * Go to specific step
     */
    goToStep(index) {
      if (index >= 0 && index < this.properties.steps.length) {
        this.setData({ currentStep: index });
        this.triggerEvent('change', { currentStep: index });
      }
    }
  }
});
