/**
 * Message Center Page Module
 */

import { mockNotifications } from '../js/mock-data.js';
import { showToast, formatDate } from '../js/utils.js';
import { icon } from '../js/icons.js';

// Current filter state
let currentFilter = 'all';
let notifications = [...mockNotifications];

const filterConfig = {
  all: { label: '全部', types: ['system', 'order', 'course', 'message'] },
  order: { label: '订单通知', types: ['order'] },
  project: { label: '项目通知', types: ['project'] },
  agent: { label: 'AI助手', types: ['agent'] },
  system: { label: '系统公告', types: ['system', 'course'] }
};

const typeIcons = {
  system: icon('bell', 20, 'var(--color-primary)'),
  order: icon('package', 20, 'var(--color-secondary)'),
  course: icon('book', 20, 'var(--color-accent)'),
  message: icon('chat', 20, 'var(--color-success)'),
  project: icon('clipboard', 20, 'var(--color-warning)'),
  agent: icon('robot', 20, 'var(--color-primary)')
};

export function render(container, params) {
  container.innerHTML = `
    <div class="message-center-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- Header with mark all read -->
      <div style="display: flex; justify-content: flex-end; padding: 12px 16px; background: var(--bg-card); border-bottom: 1px solid var(--color-gray-100);">
        <div id="mark-all-read" style="font-size: 14px; color: var(--color-primary); cursor: pointer;">全部已读</div>
      </div>
      
      <!-- Tab Filters -->
      <div class="filter-tabs" style="display: flex; gap: 8px; padding: 12px 16px; overflow-x: auto; background: var(--bg-card); border-bottom: 1px solid var(--color-gray-100);">
        ${Object.entries(filterConfig).map(([key, config]) => `
          <div class="filter-tab ${currentFilter === key ? 'active' : ''}" data-filter="${key}" style="flex-shrink: 0; padding: 6px 14px; background: ${currentFilter === key ? 'var(--color-primary)' : 'var(--color-gray-100)'}; border-radius: 16px; font-size: 13px; color: ${currentFilter === key ? 'white' : 'var(--text-secondary)'}; cursor: pointer; transition: all 0.2s;">
            ${config.label}
          </div>
        `).join('')}
      </div>
      
      <!-- Notification List -->
      <div id="notification-list" style="padding: 8px 0;">
        ${renderNotificationList()}
      </div>
    </div>
  `;
}

export function init(params) {
  // Filter tabs
  const filterTabs = document.querySelectorAll('.filter-tab');
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      currentFilter = tab.dataset.filter;
      
      // Update tab styles
      filterTabs.forEach(t => {
        const isActive = t.dataset.filter === currentFilter;
        t.classList.toggle('active', isActive);
        t.style.background = isActive ? 'var(--color-primary)' : 'var(--color-gray-100)';
        t.style.color = isActive ? 'white' : 'var(--text-secondary)';
      });
      
      // Update list
      const list = document.getElementById('notification-list');
      if (list) {
        list.innerHTML = renderNotificationList();
        bindNotificationEvents();
      }
    });
  });
  
  // Mark all read
  const markAllReadBtn = document.getElementById('mark-all-read');
  if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', () => {
      notifications = notifications.map(n => ({ ...n, read: true }));
      const list = document.getElementById('notification-list');
      if (list) {
        list.innerHTML = renderNotificationList();
        bindNotificationEvents();
      }
      showToast('已全部标为已读');
    });
  }
  
  bindNotificationEvents();
}

function bindNotificationEvents() {
  const items = document.querySelectorAll('.notification-item');
  items.forEach(item => {
    item.addEventListener('click', () => {
      const content = item.dataset.content;
      showToast(content);
      
      // Mark as read
      const id = parseInt(item.dataset.id);
      const notification = notifications.find(n => n.id === id);
      if (notification) {
        notification.read = true;
        const unreadDot = item.querySelector('.unread-dot');
        if (unreadDot) {
          unreadDot.remove();
        }
      }
    });
  });
}

function renderNotificationList() {
  // Filter notifications
  const config = filterConfig[currentFilter];
  const filtered = notifications.filter(n => config.types.includes(n.type));
  
  if (filtered.length === 0) {
    return `
      <div class="empty-state" style="padding: 48px 24px;">
        <div class="empty-state-icon">${icon('bell', 48, 'var(--text-tertiary)')}</div>
        <div class="empty-state-title">暂无通知</div>
        <div class="empty-state-desc">您没有${config.label}消息</div>
      </div>
    `;
  }
  
  return filtered.map(notification => renderNotificationItem(notification)).join('');
}

function renderNotificationItem(notification) {
  const typeIcon = typeIcons[notification.type] || icon('bell', 20);
  const truncatedContent = notification.content.length > 40 
    ? notification.content.slice(0, 40) + '...' 
    : notification.content;
  
  return `
    <div class="notification-item" data-id="${notification.id}" data-content="${notification.content}" style="display: flex; gap: 12px; padding: 14px 16px; background: ${notification.read ? 'var(--bg-card)' : 'var(--color-primary-bg)'}; border-bottom: 1px solid var(--color-gray-100); cursor: pointer; transition: background 0.2s;">
      <!-- Icon -->
      <div style="width: 40px; height: 40px; background: var(--color-gray-100); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0;">
        ${typeIcon}
      </div>
      
      <!-- Content -->
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
          <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">${notification.title}</div>
          ${!notification.read ? '<div class="unread-dot" style="width: 8px; height: 8px; background: var(--color-primary); border-radius: 50%; flex-shrink: 0;"></div>' : ''}
        </div>
        <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${truncatedContent}</div>
        <div style="font-size: 11px; color: var(--text-tertiary); margin-top: 4px;">${formatDate(notification.time)}</div>
      </div>
    </div>
  `;
}
