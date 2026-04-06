/**
 * Waterfall Layout Component
 * Dual-column masonry layout (Xiaohongshu-style)
 * Distributes items into 2 columns by height estimation
 */

Component({
  /**
   * Component properties
   */
  properties: {
    // Items array to display
    items: {
      type: Array,
      value: []
    },
    // Column gap in rpx
    columnGap: {
      type: Number,
      value: 16
    },
    // Row gap in rpx
    rowGap: {
      type: Number,
      value: 16
    },
    // Padding around the layout in rpx
    padding: {
      type: Number,
      value: 16
    }
  },

  /**
   * Component data
   */
  data: {
    leftColumn: [],
    rightColumn: [],
    leftHeight: 0,
    rightHeight: 0
  },

  /**
   * Observers
   */
  observers: {
    'items': function(newItems) {
      this.distributeItems(newItems);
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Distribute items into two columns based on estimated height
     * Uses item type and content to estimate height
     */
    distributeItems(items) {
      if (!items || items.length === 0) {
        this.setData({
          leftColumn: [],
          rightColumn: []
        });
        return;
      }

      const leftColumn = [];
      const rightColumn = [];
      let leftHeight = 0;
      let rightHeight = 0;

      items.forEach((item, index) => {
        const estimatedHeight = this.estimateItemHeight(item);
        
        // Add to shorter column
        if (leftHeight <= rightHeight) {
          leftColumn.push({ ...item, _index: index });
          leftHeight += estimatedHeight + this.properties.rowGap;
        } else {
          rightColumn.push({ ...item, _index: index });
          rightHeight += estimatedHeight + this.properties.rowGap;
        }
      });

      this.setData({
        leftColumn,
        rightColumn,
        leftHeight,
        rightHeight
      });
    },

    /**
     * Estimate item height based on type and content
     */
    estimateItemHeight(item) {
      const baseHeight = 120; // Base card height
      
      switch (item.type) {
        case 'order':
          // Order card: title + tags + budget + timeline
          let orderHeight = baseHeight;
          if (item.title) orderHeight += Math.ceil(item.title.length / 15) * 40;
          if (item.skills && item.skills.length) orderHeight += 40;
          return orderHeight;
          
        case 'course':
          // Course card: cover (aspect ratio) + title + provider + price
          let courseHeight = 200; // Cover image height
          if (item.title) courseHeight += 40;
          courseHeight += 80; // Provider + price
          return courseHeight;
          
        case 'opc':
          // OPC card: avatar + name + title + rating + skills
          let opcHeight = 160; // Avatar + basic info
          if (item.skills && item.skills.length) {
            opcHeight += Math.min(item.skills.length, 3) * 36;
          }
          return opcHeight;
          
        default:
          return baseHeight;
      }
    },

    /**
     * Handle item tap
     */
    onItemTap(e) {
      const { item } = e.currentTarget.dataset;
      this.triggerEvent('itemtap', { item, index: item._index });
    },

    /**
     * Handle load more event
     */
    onLoadMore() {
      this.triggerEvent('loadmore');
    },

    /**
     * Handle refresh event
     */
    onRefresh() {
      this.triggerEvent('refresh');
    }
  }
});
