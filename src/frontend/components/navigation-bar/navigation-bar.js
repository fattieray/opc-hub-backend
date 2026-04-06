Component({
  /**
   * Component properties
   */
  properties: {
    title: {
      type: String,
      value: ''
    },
    showBack: {
      type: Boolean,
      value: true
    },
    rightIcon: {
      type: String,
      value: ''
    },
    rightText: {
      type: String,
      value: ''
    },
    bgColor: {
      type: String,
      value: '#FFFFFF'
    }
  },

  /**
   * Component initial data
   */
  data: {
    statusBarHeight: 44
  },

  /**
   * Component lifecycle
   */
  lifetimes: {
    attached() {
      // Get system info for status bar height
      const systemInfo = wx.getSystemInfoSync();
      this.setData({
        statusBarHeight: systemInfo.statusBarHeight
      });
    }
  },

  /**
   * Component methods
   */
  methods: {
    onBackTap() {
      // Emit back event
      this.triggerEvent('back');
      
      // Default behavior: navigate back
      const pages = getCurrentPages();
      if (pages.length > 1) {
        wx.navigateBack({
          delta: 1
        });
      }
    },

    onRightTap() {
      this.triggerEvent('righttap');
    }
  }
});
