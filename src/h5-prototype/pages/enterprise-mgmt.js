/**
 * Enterprise Management Page Module
 */

import { mockOrders } from '../js/mock-data.js';
import { navigate, showToast, formatDate } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  // Get recent orders (first 3)
  const recentOrders = mockOrders.slice(0, 3);
  
  container.innerHTML = `
    <div class="enterprise-mgmt-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- Stats Cards Row -->
      <div style="display: flex; gap: 8px; padding: 16px; overflow-x: auto;">
        <div class="stat-card" style="flex: 1; min-width: 80px; background: var(--bg-card); border-radius: 12px; padding: 16px 12px; text-align: center; box-shadow: var(--shadow-sm);">
          <div style="font-size: 24px; font-weight: 700; color: var(--color-primary);">5</div>
          <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">发布需求</div>
        </div>
        <div class="stat-card" style="flex: 1; min-width: 80px; background: var(--bg-card); border-radius: 12px; padding: 16px 12px; text-align: center; box-shadow: var(--shadow-sm);">
          <div style="font-size: 24px; font-weight: 700; color: var(--color-secondary);">2</div>
          <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">进行中</div>
        </div>
        <div class="stat-card" style="flex: 1; min-width: 80px; background: var(--bg-card); border-radius: 12px; padding: 16px 12px; text-align: center; box-shadow: var(--shadow-sm);">
          <div style="font-size: 24px; font-weight: 700; color: var(--color-warning);">3</div>
          <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">待审核</div>
        </div>
        <div class="stat-card" style="flex: 1; min-width: 80px; background: var(--bg-card); border-radius: 12px; padding: 16px 12px; text-align: center; box-shadow: var(--shadow-sm);">
          <div style="font-size: 24px; font-weight: 700; color: var(--color-success);">1</div>
          <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">已完成</div>
        </div>
      </div>
      
      <!-- Quick Actions Grid -->
      <div style="padding: 0 16px 16px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">快捷操作</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div class="action-card" data-action="demand" style="background: var(--bg-card); border-radius: 12px; padding: 20px; text-align: center; box-shadow: var(--shadow-sm); cursor: pointer;">
            <div style="font-size: 28px; margin-bottom: 8px;">${icon('checkin', 28, 'var(--color-primary)')}</div>
            <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">发布需求</div>
          </div>
          <div class="action-card" data-action="applications" style="background: var(--bg-card); border-radius: 12px; padding: 20px; text-align: center; box-shadow: var(--shadow-sm); cursor: pointer;">
            <div style="font-size: 28px; margin-bottom: 8px;">${icon('search', 28, 'var(--color-secondary)')}</div>
            <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">查看申请</div>
          </div>
          <div class="action-card" data-action="projects" style="background: var(--bg-card); border-radius: 12px; padding: 20px; text-align: center; box-shadow: var(--shadow-sm); cursor: pointer;">
            <div style="font-size: 28px; margin-bottom: 8px;">${icon('chart-up', 28, 'var(--color-success)')}</div>
            <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">项目管理</div>
          </div>
          <div class="action-card" data-action="team" style="background: var(--bg-card); border-radius: 12px; padding: 20px; text-align: center; box-shadow: var(--shadow-sm); cursor: pointer;">
            <div style="font-size: 28px; margin-bottom: 8px;">${icon('users', 28, 'var(--color-warning)')}</div>
            <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">OPC团队</div>
          </div>
        </div>
      </div>
      
      <!-- Recent Orders Section -->
      <div style="padding: 0 16px 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div style="font-size: 14px; font-weight: 600; color: var(--text-primary);">最近订单</div>
          <div style="font-size: 12px; color: var(--color-primary); cursor: pointer;" id="view-all-orders">查看全部</div>
        </div>
        
        <div id="recent-orders-list">
          ${recentOrders.map(order => renderOrderCard(order)).join('')}
        </div>
      </div>
    </div>
  `;
}

export function init(params) {
  // Action cards
  const actionCards = document.querySelectorAll('.action-card');
  actionCards.forEach(card => {
    card.addEventListener('click', () => {
      const action = card.dataset.action;
      
      switch (action) {
        case 'demand':
          navigate('demand-submit');
          break;
        case 'applications':
        case 'projects':
          navigate('my-orders');
          break;
        case 'team':
          showToast('即将开放');
          break;
      }
    });
  });
  
  // View all orders
  const viewAllBtn = document.getElementById('view-all-orders');
  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => {
      navigate('my-orders');
    });
  }
  
  // Order cards
  const orderCards = document.querySelectorAll('.recent-order-card');
  orderCards.forEach(card => {
    card.addEventListener('click', () => {
      const orderId = card.dataset.id;
      navigate('order-detail', { id: orderId });
    });
  });
}

function renderOrderCard(order) {
  const statusLabels = {
    open: { text: '已发布', color: 'var(--color-primary)', bg: 'var(--color-primary-bg)' },
    in_progress: { text: '进行中', color: 'var(--color-secondary)', bg: 'var(--color-secondary-bg)' },
    completed: { text: '已完成', color: 'var(--color-success)', bg: 'var(--color-success-bg)' }
  };
  
  const status = statusLabels[order.status] || statusLabels.open;
  
  return `
    <div class="recent-order-card" data-id="${order.id}" style="background: var(--bg-card); border-radius: 12px; padding: 12px; margin-bottom: 8px; box-shadow: var(--shadow-sm); cursor: pointer;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
        <div style="font-size: 15px; font-weight: 600; color: var(--text-primary); flex: 1; margin-right: 8px;">${order.title}</div>
        <span style="padding: 2px 8px; background: ${status.bg}; color: ${status.color}; font-size: 11px; border-radius: 4px; font-weight: 500;">${status.text}</span>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 16px; font-weight: 600; color: var(--color-primary);">${order.budget}</span>
        <span style="font-size: 12px; color: var(--text-tertiary);">${formatDate(order.createdAt)}</span>
      </div>
    </div>
  `;
}
