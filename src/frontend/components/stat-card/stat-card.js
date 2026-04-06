/**
 * Stat Card Component
 * Statistics display card for profile dashboard
 * Props: label, value, unit, icon, trend (up/down/neutral), trendValue
 */

Component({
  /**
   * Component properties
   */
  properties: {
    // Label text
    label: {
      type: String,
      value: ''
    },
    // Main value (number)
    value: {
      type: Number,
      value: 0
    },
    // Unit text (e.g., '天', '个', '%', '元')
    unit: {
      type: String,
      value: ''
    },
    // Icon path or icon type
    icon: {
      type: String,
      value: ''
    },
    // Trend direction: 'up', 'down', 'neutral'
    trend: {
      type: String,
      value: 'neutral'
    },
    // Trend value text (e.g., '+12%', '-5%')
    trendValue: {
      type: String,
      value: ''
    },
    // Card background color theme: 'default', 'primary', 'secondary', 'accent'
    theme: {
      type: String,
      value: 'default'
    }
  },

  /**
   * Component data
   */
  data: {
    formattedValue: '0',
    showTrend: false,
    trendIcon: '',
    trendClass: ''
  },

  /**
   * Observers
   */
  observers: {
    'value': function(value) {
      this.setData({
        formattedValue: this.formatValue(value)
      });
    },
    'trend, trendValue': function(trend, trendValue) {
      const showTrend = trend && trend !== 'neutral' && trendValue;
      const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '';
      const trendClass = `trend-${trend}`;
      
      this.setData({
        showTrend,
        trendIcon,
        trendClass
      });
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Format number value
     */
    formatValue(value) {
      if (value === null || value === undefined || isNaN(value)) {
        return '0';
      }
      
      const num = Number(value);
      
      // Format large numbers
      if (num >= 10000) {
        return (num / 10000).toFixed(1).replace(/\.0$/, '') + 'w';
      } else if (num >= 1000) {
        return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
      }
      
      return String(num);
    },

    /**
     * Handle card tap
     */
    onTap() {
      this.triggerEvent('tap', {
        label: this.properties.label,
        value: this.properties.value
      });
    }
  }
});
