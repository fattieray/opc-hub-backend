Component({
  /**
   * Component properties
   */
  properties: {
    // Message type: 'user' or 'agent'
    type: {
      type: String,
      value: 'user'
    },
    // Message content
    content: {
      type: String,
      value: ''
    },
    // Timestamp string
    timestamp: {
      type: String,
      value: ''
    },
    // Show timestamp
    showTimestamp: {
      type: Boolean,
      value: false
    },
    // Agent name (for agent type)
    agentName: {
      type: String,
      value: 'AI Assistant'
    },
    // Agent avatar URL (for agent type)
    agentAvatar: {
      type: String,
      value: ''
    },
    // Loading/typing indicator
    loading: {
      type: Boolean,
      value: false
    }
  },

  /**
   * Component methods
   */
  methods: {
    // Methods can be added here if needed
  }
});
