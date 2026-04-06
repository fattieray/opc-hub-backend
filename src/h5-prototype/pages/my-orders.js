/**
 * My Orders Page Module
 */

import { mockOrders, mockGroupBuys, mockGroupBuyMembers, mockCheckIns } from '../js/mock-data.js';
import { navigate, formatDate, generateAvatar } from '../js/utils.js';
import { icon } from '../js/icons.js';

// Current tab state
let currentTab = 'open';
let currentGroupBuyTab = 'joined'; // 'joined' | 'leading'

const statusConfig = {
  open: { label: '已发布', color: 'var(--color-primary)', bgColor: 'var(--color-primary-bg)' },
  in_progress: { label: '进行中', color: 'var(--color-secondary)', bgColor: 'var(--color-secondary-bg)' },
  completed: { label: '已完成', color: 'var(--color-success)', bgColor: 'var(--color-success-bg)' }
};

const groupBuyStatusConfig = {
  recruiting: { label: '招募中', color: 'var(--color-primary)', bgColor: 'var(--color-primary-bg)' },
  pending_vote: { label: '投票中', color: 'var(--color-warning)', bgColor: 'var(--color-warning-bg)' },
  in_progress: { label: '学习中', color: 'var(--color-success)', bgColor: 'var(--color-success-bg)' }
};

export function render(container, params) {
  const initialTab = params.tab || 'open';
  currentTab = initialTab;

  container.innerHTML = `
    <div class="my-orders-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- Tab Bar -->
      <div class="tab-bar" style="display: flex; background: var(--bg-card); border-bottom: 1px solid var(--color-gray-100); position: sticky; top: 0; z-index: 10;">
        <div class="tab-item ${currentTab === 'open' ? 'active' : ''}" data-tab="open" style="flex: 1; text-align: center; padding: 14px 0; font-size: 14px; color: ${currentTab === 'open' ? 'var(--color-primary)' : 'var(--text-secondary)'}; border-bottom: 2px solid ${currentTab === 'open' ? 'var(--color-primary)' : 'transparent'}; font-weight: ${currentTab === 'open' ? '600' : '400'}; cursor: pointer;">
          已发布
        </div>
        <div class="tab-item ${currentTab === 'in_progress' ? 'active' : ''}" data-tab="in_progress" style="flex: 1; text-align: center; padding: 14px 0; font-size: 14px; color: ${currentTab === 'in_progress' ? 'var(--color-primary)' : 'var(--text-secondary)'}; border-bottom: 2px solid ${currentTab === 'in_progress' ? 'var(--color-primary)' : 'transparent'}; font-weight: ${currentTab === 'in_progress' ? '600' : '400'}; cursor: pointer;">
          进行中
        </div>
        <div class="tab-item ${currentTab === 'completed' ? 'active' : ''}" data-tab="completed" style="flex: 1; text-align: center; padding: 14px 0; font-size: 14px; color: ${currentTab === 'completed' ? 'var(--color-primary)' : 'var(--text-secondary)'}; border-bottom: 2px solid ${currentTab === 'completed' ? 'var(--color-primary)' : 'transparent'}; font-weight: ${currentTab === 'completed' ? '600' : '400'}; cursor: pointer;">
          已完成
        </div>
        <div class="tab-item ${currentTab === 'group_buy' ? 'active' : ''}" data-tab="group_buy" style="flex: 1; text-align: center; padding: 14px 0; font-size: 14px; color: ${currentTab === 'group_buy' ? 'var(--color-primary)' : 'var(--text-secondary)'}; border-bottom: 2px solid ${currentTab === 'group_buy' ? 'var(--color-primary)' : 'transparent'}; font-weight: ${currentTab === 'group_buy' ? '600' : '400'}; cursor: pointer;">
          我的拼团
        </div>
      </div>

      <!-- Content Area -->
      <div id="content-area" style="padding: 16px;">
        ${currentTab === 'group_buy' ? renderGroupBuyContent() : renderOrderList(currentTab)}
      </div>
    </div>
  `;
}

export function init(params) {
  const tabItems = document.querySelectorAll('.tab-item');
  
  tabItems.forEach(item => {
    item.addEventListener('click', () => {
      const tab = item.dataset.tab;
      currentTab = tab;
      
      // Update tab styles
      tabItems.forEach(t => {
        const isActive = t.dataset.tab === tab;
        t.classList.toggle('active', isActive);
        t.style.color = isActive ? 'var(--color-primary)' : 'var(--text-secondary)';
        t.style.borderBottomColor = isActive ? 'var(--color-primary)' : 'transparent';
        t.style.fontWeight = isActive ? '600' : '400';
      });
      
      // Update content
      const contentArea = document.getElementById('content-area');
      if (contentArea) {
        if (tab === 'group_buy') {
          contentArea.innerHTML = renderGroupBuyContent();
          bindGroupBuyCardEvents();
        } else {
          contentArea.innerHTML = renderOrderList(tab);
          bindOrderCardEvents();
        }
      }
    });
  });
  
  bindOrderCardEvents();
}

function bindOrderCardEvents() {
  const orderCards = document.querySelectorAll('.order-card-item');
  orderCards.forEach(card => {
    card.addEventListener('click', () => {
      const orderId = card.dataset.id;
      const status = card.dataset.status;

      if (status === 'in_progress') {
        navigate('order-progress', { id: orderId });
      } else {
        navigate('order-detail', { id: orderId });
      }
    });
  });
}

function bindGroupBuyCardEvents() {
  // Sub-tab switching
  const subTabs = document.querySelectorAll('.gb-sub-tab');
  subTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const subTab = tab.dataset.subtab;
      currentGroupBuyTab = subTab;

      // Update styles
      subTabs.forEach(t => {
        const isActive = t.dataset.subtab === subTab;
        t.style.color = isActive ? 'var(--color-primary)' : 'var(--text-secondary)';
        t.style.borderBottom = isActive ? '2px solid var(--color-primary)' : '2px solid transparent';
        t.style.fontWeight = isActive ? '600' : '400';
      });

      // Update list
      const listContainer = document.getElementById('group-buy-list');
      if (listContainer) {
        listContainer.innerHTML = renderGroupBuyList(subTab);
      }
    });
  });

  // Create group buy button
  const createBtn = document.getElementById('create-group-buy-btn');
  if (createBtn) {
    createBtn.addEventListener('click', () => {
      navigate('group-buy-create');
    });
  }

  // Group buy card clicks
  const groupBuyCards = document.querySelectorAll('.my-group-buy-card');
  groupBuyCards.forEach(card => {
    card.addEventListener('click', () => {
      const groupBuyId = card.dataset.id;
      navigate('group-buy-detail', { id: groupBuyId });
    });
  });
  
  // Quick check-in button clicks
  const quickCheckinBtns = document.querySelectorAll('.quick-checkin-btn');
  quickCheckinBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const groupBuyId = btn.dataset.groupBuyId;
      navigate('checkin-submit', { group_buy_id: groupBuyId });
    });
  });
}

function renderGroupBuyContent() {
  return `
    <div>
      <!-- Header with Create Button -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <div style="display: flex; gap: 24px; border-bottom: 1px solid var(--color-gray-100); flex: 1;">
          <div class="gb-sub-tab ${currentGroupBuyTab === 'joined' ? 'active' : ''}" data-subtab="joined" style="padding: 10px 0; font-size: 14px; color: ${currentGroupBuyTab === 'joined' ? 'var(--color-primary)' : 'var(--text-secondary)'}; border-bottom: 2px solid ${currentGroupBuyTab === 'joined' ? 'var(--color-primary)' : 'transparent'}; font-weight: ${currentGroupBuyTab === 'joined' ? '600' : '400'}; cursor: pointer;">
            我加入的
          </div>
          <div class="gb-sub-tab ${currentGroupBuyTab === 'leading' ? 'active' : ''}" data-subtab="leading" style="padding: 10px 0; font-size: 14px; color: ${currentGroupBuyTab === 'leading' ? 'var(--color-primary)' : 'var(--text-secondary)'}; border-bottom: 2px solid ${currentGroupBuyTab === 'leading' ? 'var(--color-primary)' : 'transparent'}; font-weight: ${currentGroupBuyTab === 'leading' ? '600' : '400'}; cursor: pointer;">
            我发起的
          </div>
        </div>
        <button id="create-group-buy-btn" style="
          padding: 6px 14px;
          background: linear-gradient(135deg, var(--color-primary) 0%, #FF667A 100%);
          color: white;
          font-size: 13px;
          font-weight: 500;
          border-radius: 16px;
          border: none;
          cursor: pointer;
          white-space: nowrap;
          margin-left: 12px;
        ">+ 发起拼团</button>
      </div>

      <!-- Group Buy List -->
      <div id="group-buy-list">
        ${renderGroupBuyList(currentGroupBuyTab)}
      </div>
    </div>
  `;
}

function renderGroupBuyList(subTab) {
  // Filter group buys based on subTab
  let filteredGroupBuys = [];
  if (subTab === 'joined') {
    // User is a member (including leader)
    filteredGroupBuys = mockGroupBuys.filter(gb => {
      const members = mockGroupBuyMembers[gb.id] || [];
      return members.some(m => m.id === 1); // Current user id = 1
    });
  } else {
    // User is the leader
    filteredGroupBuys = mockGroupBuys.filter(gb => gb.leader.id === 1);
  }

  if (filteredGroupBuys.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">${icon('package', 28)}</div>
        <div class="empty-state-title">暂无${subTab === 'joined' ? '加入' : '发起'}的拼团</div>
        <div class="empty-state-desc">${subTab === 'joined' ? '还没有加入任何拼团活动' : '还没有发起过拼团活动'}</div>
        <button class="btn btn-primary" onclick="window.location.hash='#/${subTab === 'joined' ? 'order-hall?tab=group-buy' : 'group-buy-create'}'" style="margin-top: 12px;">
          ${subTab === 'joined' ? '去发现拼团' : '发起拼团'}
        </button>
      </div>
    `;
  }

  const today = '2026-04-04'; // Mock today's date
  
  // Check if user has checked in today for a group buy
  const getCheckInStatus = (groupBuyId) => {
    const checkIns = mockCheckIns[groupBuyId] || [];
    const todayCheckIn = checkIns.find(ci => ci.user_id === 1 && ci.check_in_date === today);
    return todayCheckIn ? true : false;
  };

  return filteredGroupBuys.map(groupBuy => {
    const config = groupBuyStatusConfig[groupBuy.status];
    const isLeader = groupBuy.leader.id === 1;
    const members = mockGroupBuyMembers[groupBuy.id] || [];
    const isInProgress = groupBuy.status === 'in_progress';
    const hasCheckedIn = isInProgress ? getCheckInStatus(groupBuy.id) : false;

    return `
      <div class="my-group-buy-card" data-id="${groupBuy.id}" style="background: var(--bg-card); border-radius: 12px; padding: 12px; margin-bottom: 8px; box-shadow: var(--shadow-sm); cursor: pointer;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text-primary); flex: 1; margin-right: 8px;">${groupBuy.title}</div>
          <div style="display: flex; gap: 6px; flex-wrap: wrap;">
            ${isInProgress ? `<span style="padding: 2px 6px; background: ${hasCheckedIn ? 'var(--color-success-bg)' : 'var(--color-warning-bg)'}; color: ${hasCheckedIn ? 'var(--color-success)' : 'var(--color-warning)'}; font-size: 10px; border-radius: 10px; font-weight: 500;">${hasCheckedIn ? icon('check', 10) + ' 已打卡' : '⬜ 未打卡'}</span>` : ''}
            ${isLeader ? `<span style="padding: 2px 6px; background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%); color: #8B4513; font-size: 10px; border-radius: 10px; font-weight: 600;">团长</span>` : ''}
            <span style="padding: 2px 8px; background: ${config.bgColor}; color: ${config.color}; font-size: 11px; border-radius: 4px; font-weight: 500;">${config.label}</span>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;">
          ${generateAvatar(groupBuy.leader.nickname, 24)}
          <span style="font-size: 12px; color: var(--text-secondary);">${groupBuy.leader.nickname}</span>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="font-size: 13px; color: var(--text-secondary);">
            ${members.length || groupBuy.currentMembers}人参与
          </span>
          <span style="font-size: 16px; font-weight: 700; color: var(--color-primary);">
            ¥${groupBuy.currentPrice}
          </span>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 12px; color: var(--text-tertiary);">
            截止: ${groupBuy.deadline}
          </span>
          ${isInProgress ? `
            <button class="quick-checkin-btn" data-group-buy-id="${groupBuy.id}" style="
              padding: 4px 10px;
              background: var(--color-primary);
              color: white;
              font-size: 11px;
              border-radius: 10px;
              border: none;
              cursor: pointer;
            ">打卡</button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function renderOrderList(status) {
  const filteredOrders = mockOrders.filter(o => o.status === status);
  
  if (filteredOrders.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">${icon('package', 28)}</div>
        <div class="empty-state-title">暂无${statusConfig[status].label}订单</div>
        <div class="empty-state-desc">您还没有${statusConfig[status].label}的订单</div>
      </div>
    `;
  }
  
  return filteredOrders.map(order => renderOrderCard(order)).join('');
}

function renderOrderCard(order) {
  const config = statusConfig[order.status];
  
  return `
    <div class="order-card-item" data-id="${order.id}" data-status="${order.status}" style="background: var(--bg-card); border-radius: 12px; padding: 12px; margin-bottom: 8px; box-shadow: var(--shadow-sm); cursor: pointer;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
        <div style="font-size: 16px; font-weight: 600; color: var(--text-primary); flex: 1; margin-right: 8px;">${order.title}</div>
        <span style="padding: 2px 8px; background: ${config.bgColor}; color: ${config.color}; font-size: 12px; border-radius: 4px; font-weight: 500;">${config.label}</span>
      </div>
      <div style="font-size: 18px; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${order.budget}</div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 12px; color: var(--text-tertiary);">${order.timeline}</span>
        <span style="font-size: 12px; color: var(--text-tertiary);">${formatDate(order.createdAt)}</span>
      </div>
    </div>
  `;
}
