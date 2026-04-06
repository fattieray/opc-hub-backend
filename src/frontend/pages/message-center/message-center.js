/**
 * Message Center Page (Notification Inbox)
 * Tab filters: 全部, 订单通知, 项目通知, AI助手, 系统公告
 */

const { get, put } = require('../../utils/request.js');
const { formatRelativeTime } = require('../../utils/format.js');

// Tab configuration
const TABS = [
  { key: 'all', label: '全部', type: null },
  { key: 'order', label: '订单通知', type: 'order' },
  { key: 'project', label: '项目通知', type: 'project' },
  { key: 'ai', label: 'AI助手', type: 'ai' },
  { key: 'system', label: '系统公告', type: 'system' }
];

// Notification type icons
const TYPE_ICONS = {
  order: '/assets/icons/notification-order.png',
  project: '/assets/icons/notification-project.png',
  ai: '/assets/icons/notification-ai.png',
  system: '/assets/icons/notification-system.png',
  default: '/assets/icons/notification-default.png'
};

// Notification type colors
const TYPE_COLORS = {
  order: '#FF4059',
  project: '#3397FF',
  ai: '#22C55E',
  system: '#9E9E9E'
};

Page({
  /**
   * Page initial data
   */
  data: {
    // Tabs
    tabs: TABS,
    activeTab: 'all',
    // Notifications list
    notifications: [],
    // Unread count
    unreadCount: 0,
    // Loading state
    loading: false,
    // Pagination
    page: 1,
    pageSize: 20,
    hasMore: true,
    // Empty state
    isEmpty: false
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadNotifications();
    this.loadUnreadCount();
  },

  /**
   * Lifecycle onShow
   */
  onShow() {
    // Refresh unread count when page shows
    this.loadUnreadCount();
  },

  /**
   * Lifecycle onPullDownRefresh
   */
  onPullDownRefresh() {
    this.setData({ page: 1, hasMore: true }, () => {
      this.loadNotifications().then(() => {
        wx.stopPullDownRefresh();
      });
    });
  },

  /**
   * Lifecycle onReachBottom
   */
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMoreNotifications();
    }
  },

  /**
   * Load notifications
   */
  async loadNotifications() {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      const activeTab = this.data.tabs.find(t => t.key === this.data.activeTab);
      const params = {
        page: 1,
        page_size: this.data.pageSize
      };
      
      if (activeTab && activeTab.type) {
        params.type = activeTab.type;
      }
      
      const res = await get('/notifications', { data: params });
      
      if (res && res.notifications) {
        const notifications = this.formatNotifications(res.notifications);
        
        this.setData({
          notifications,
          isEmpty: notifications.length === 0,
          page: 2,
          hasMore: res.notifications.length === this.data.pageSize,
          loading: false
        });
      } else {
        this.setData({
          notifications: [],
          isEmpty: true,
          loading: false
        });
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
      this.setData({ loading: false });
      
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  /**
   * Load more notifications (pagination)
   */
  async loadMoreNotifications() {
    if (this.data.loading || !this.data.hasMore) return;
    
    this.setData({ loading: true });
    
    try {
      const activeTab = this.data.tabs.find(t => t.key === this.data.activeTab);
      const params = {
        page: this.data.page,
        page_size: this.data.pageSize
      };
      
      if (activeTab && activeTab.type) {
        params.type = activeTab.type;
      }
      
      const res = await get('/notifications', { data: params });
      
      if (res && res.notifications) {
        const newNotifications = this.formatNotifications(res.notifications);
        
        this.setData({
          notifications: [...this.data.notifications, ...newNotifications],
          page: this.data.page + 1,
          hasMore: res.notifications.length === this.data.pageSize,
          loading: false
        });
      } else {
        this.setData({
          hasMore: false,
          loading: false
        });
      }
    } catch (err) {
      console.error('Failed to load more notifications:', err);
      this.setData({ loading: false });
    }
  },

  /**
   * Format notifications for display
   */
  formatNotifications(notifications) {
    return notifications.map(item => ({
      ...item,
      formattedTime: formatRelativeTime(item.created_at),
      icon: TYPE_ICONS[item.type] || TYPE_ICONS.default,
      iconBgColor: TYPE_COLORS[item.type] || TYPE_COLORS.system
    }));
  },

  /**
   * Load unread count
   */
  async loadUnreadCount() {
    try {
      const res = await get('/notifications/unread-count');
      if (res && res.count !== undefined) {
        this.setData({ unreadCount: res.count });
      }
    } catch (err) {
      console.error('Failed to load unread count:', err);
    }
  },

  /**
   * Handle tab change
   */
  onTabChange(e) {
    const { key } = e.currentTarget.dataset;
    if (key === this.data.activeTab) return;
    
    this.setData({
      activeTab: key,
      page: 1,
      hasMore: true,
      notifications: []
    }, () => {
      this.loadNotifications();
    });
  },

  /**
   * Handle notification tap
   */
  async onNotificationTap(e) {
    const { id, index } = e.currentTarget.dataset;
    const notification = this.data.notifications[index];
    
    if (!notification) return;
    
    // Mark as read if unread
    if (!notification.is_read) {
      await this.markAsRead(id, index);
    }
    
    // Navigate to related entity
    if (notification.related_entity && notification.related_type) {
      this.navigateToEntity(notification.related_type, notification.related_entity);
    }
  },

  /**
   * Mark single notification as read
   */
  async markAsRead(id, index) {
    try {
      await put(`/notifications/${id}/read`);
      
      // Update local state
      const notifications = [...this.data.notifications];
      notifications[index].is_read = true;
      
      this.setData({
        notifications,
        unreadCount: Math.max(0, this.data.unreadCount - 1)
      });
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead() {
    if (this.data.unreadCount === 0) {
      wx.showToast({
        title: '没有未读消息',
        icon: 'none'
      });
      return;
    }
    
    try {
      await put('/notifications/read-all');
      
      // Update all notifications as read
      const notifications = this.data.notifications.map(n => ({
        ...n,
        is_read: true
      }));
      
      this.setData({
        notifications,
        unreadCount: 0
      });
      
      wx.showToast({
        title: '已全部已读',
        icon: 'success'
      });
    } catch (err) {
      console.error('Failed to mark all as read:', err);
      
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    }
  },

  /**
   * Navigate to related entity
   */
  navigateToEntity(type, entityId) {
    const routes = {
      order: `/pages/order-detail/order-detail?id=${entityId}`,
      project: `/pages/project-detail/project-detail?id=${entityId}`,
      course: `/pages/course-detail/course-detail?id=${entityId}`,
      chat: `/pages/ai-chat/ai-chat?agent=${entityId}`
    };
    
    const url = routes[type];
    if (url) {
      wx.navigateTo({ url });
    }
  },

  /**
   * Handle swipe delete (optional)
   */
  onSwipeDelete(e) {
    const { id, index } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '删除通知',
      content: '确定要删除这条通知吗？',
      confirmColor: '#FF4059',
      success: (res) => {
        if (res.confirm) {
          this.deleteNotification(id, index);
        }
      }
    });
  },

  /**
   * Delete notification
   */
  async deleteNotification(id, index) {
    // Note: Delete API might not be available, this is placeholder
    // await del(`/notifications/${id}`);
    
    const notifications = [...this.data.notifications];
    const deleted = notifications.splice(index, 1)[0];
    
    this.setData({
      notifications,
      isEmpty: notifications.length === 0,
      unreadCount: deleted.is_read ? this.data.unreadCount : Math.max(0, this.data.unreadCount - 1)
    });
    
    wx.showToast({
      title: '已删除',
      icon: 'success'
    });
  }
});
