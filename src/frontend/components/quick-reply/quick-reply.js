Component({
  /**
   * Component properties
   */
  properties: {
    // Array of options: [{ label: string, value: any }]
    options: {
      type: Array,
      value: []
    },
    // Currently selected index (-1 for none)
    selectedIndex: {
      type: Number,
      value: -1
    },
    // Allow multiple selection
    multiSelect: {
      type: Boolean,
      value: false
    }
  },

  /**
   * Component data
   */
  data: {
    selectedIndices: []
  },

  /**
   * Component methods
   */
  methods: {
    onChipTap(e) {
      const { index, value } = e.currentTarget.dataset;
      
      if (this.properties.multiSelect) {
        // Multi-select logic
        let selectedIndices = [...this.data.selectedIndices];
        const pos = selectedIndices.indexOf(index);
        
        if (pos > -1) {
          selectedIndices.splice(pos, 1);
        } else {
          selectedIndices.push(index);
        }
        
        this.setData({ selectedIndices });
        
        const selectedValues = selectedIndices.map(i => this.properties.options[i].value);
        this.triggerEvent('select', { 
          index: selectedIndices, 
          value: selectedValues,
          option: selectedIndices.map(i => this.properties.options[i])
        });
      } else {
        // Single-select logic
        const newIndex = this.properties.selectedIndex === index ? -1 : index;
        this.setData({ selectedIndex: newIndex });
        
        this.triggerEvent('select', { 
          index: newIndex, 
          value: newIndex >= 0 ? value : null,
          option: newIndex >= 0 ? this.properties.options[newIndex] : null
        });
      }
    }
  }
});
