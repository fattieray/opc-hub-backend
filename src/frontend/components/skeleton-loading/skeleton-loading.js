/**
 * Skeleton Loading Component
 * Content skeleton placeholder
 * Props: type (card, list, detail, order, row), count
 */

Component({
  /**
   * Component properties
   */
  properties: {
    // Skeleton type: 'card', 'list', 'detail', 'order', 'row'
    type: {
      type: String,
      value: 'card'
    },
    // Number of items (for list/row types)
    count: {
      type: Number,
      value: 3
    }
  },

  /**
   * Component methods
   */
  methods: {}
});
