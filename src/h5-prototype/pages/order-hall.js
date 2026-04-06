/**
 * Order Hall Page Module
 * Browse and filter available orders/projects
 */

import { mockOrders, mockGroupBuys } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar, formatDate } from '../js/utils.js';
import { icon } from '../js/icons.js';

// Current active category and sort
let activeCategory = '全部';
let activeSort = '最新发布';

// Category options
const categories = ['全部', 'SEO优化', '社交媒体', '内容营销', '数据分析', '品牌策划', '学习团购'];

// Sort options
const sortOptions = ['最新发布', '预算最高', '截止最近'];

export function render(container, params) {
  // Check if group-buy tab is requested
  const initialTab = params.tab === 'group-buy' ? '学习团购' : '全部';
  activeCategory = initialTab;

  container.innerHTML = `
    <div class="order-hall-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page); position: relative;">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
      <!-- Category Tabs -->
      <div class="category-tabs" id="category-tabs" style="
        background: var(--bg-card);
        position: sticky;
        top: 0;
        z-index: 100;
      ">
        ${categories.map(cat => `
          <div class="category-tab ${cat === initialTab ? 'active' : ''}" data-category="${cat}">
            ${cat}
          </div>
        `).join('')}
      </div>
      
      <!-- Sort Row -->
      <div class="sort-row" style="
        display: flex;
        gap: 16px;
        padding: 12px 16px;
        background: var(--bg-card);
        border-bottom: 1px solid var(--color-gray-100);
      ">
        ${sortOptions.map((sort, index) => `
          <div class="sort-item ${sort === '最新发布' ? 'active' : ''}" data-sort="${sort}" style="
            font-size: 13px;
            color: ${sort === '最新发布' ? 'var(--color-primary)' : 'var(--text-secondary)'};
            cursor: pointer;
            position: relative;
          ">
            ${sort}
            ${index === 0 ? '' : '<span style="margin-left: 4px; color: var(--color-gray-300);">|</span>'}
          </div>
        `).join('')}
      </div>
      
      <!-- Order List -->
      <div class="order-list" id="order-list" style="padding: 8px 16px;">
        ${initialTab === '学习团购' ? renderGroupBuys(mockGroupBuys) : renderOrders(mockOrders)}
      </div>
      
      </div>
      
      <!-- Floating Action Button -->
      <div id="fab-button" style="
        position: absolute;
        bottom: 16px;
        right: 16px;
        height: 44px;
        padding: 0 20px;
        background: var(--color-primary);
        border-radius: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        box-shadow: 0 4px 16px rgba(255, 64, 89, 0.4);
        cursor: pointer;
        z-index: 100;
        transition: transform 0.2s ease;
      ">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
        </svg>
        <span id="fab-text" style="color: white; font-size: 14px; font-weight: 600;">发布需求</span>
      </div>
    </div>
  `;
}

export function init(params) {
  // Render initial orders
  renderOrderList(mockOrders);
  
  // Category tab click handlers
  const tabs = document.querySelectorAll('.category-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      activeCategory = tab.dataset.category;

      // Update FAB text based on category
      updateFabAppearance();

      if (activeCategory === '学习团购') {
        renderGroupBuyList(mockGroupBuys);
      } else {
        const filteredOrders = filterOrders(mockOrders, activeCategory);
        renderOrderList(filteredOrders);
      }
    });
  });
  
  // Sort item click handlers
  const sortItems = document.querySelectorAll('.sort-item');
  sortItems.forEach(item => {
    item.addEventListener('click', () => {
      sortItems.forEach(s => {
        s.classList.remove('active');
        s.style.color = 'var(--text-secondary)';
      });
      item.classList.add('active');
      item.style.color = 'var(--color-primary)';
      
      activeSort = item.dataset.sort;
      const filteredOrders = filterOrders(mockOrders, activeCategory);
      const sortedOrders = sortOrders(filteredOrders, activeSort);
      renderOrderList(sortedOrders);
    });
  });
  
  // FAB click handler - navigate based on active category
  const fabButton = document.getElementById('fab-button');
  const fabText = document.getElementById('fab-text');
  
  // Function to update FAB appearance based on active category
  function updateFabAppearance() {
    if (activeCategory === '学习团购') {
      if (fabText) fabText.textContent = '发起拼团';
    } else {
      if (fabText) fabText.textContent = '发布需求';
    }
  }
  
  if (fabButton) {
    fabButton.addEventListener('click', () => {
      if (activeCategory === '学习团购') {
        navigate('group-buy-create');
      } else {
        navigate('demand-submit');
      }
    });
    
    // Add hover effect
    fabButton.addEventListener('mouseenter', () => {
      fabButton.style.transform = 'scale(1.05)';
    });
    fabButton.addEventListener('mouseleave', () => {
      fabButton.style.transform = 'scale(1)';
    });
  }
  
  // Initial FAB appearance
  updateFabAppearance();
  
  // Add click handlers to order cards
  bindOrderCardHandlers();
}

/**
 * Filter orders by category
 */
function filterOrders(orders, category) {
  if (category === '全部') return orders;
  return orders.filter(order => order.category === category);
}

/**
 * Render group buy list to container
 */
function renderGroupBuyList(groupBuys) {
  const listContainer = document.getElementById('order-list');
  if (listContainer) {
    listContainer.innerHTML = renderGroupBuys(groupBuys);
    bindGroupBuyCardHandlers();
  }
}

/**
 * Bind click handlers to group buy cards
 */
function bindGroupBuyCardHandlers() {
  const groupBuyCards = document.querySelectorAll('.group-buy-card');
  groupBuyCards.forEach(card => {
    card.addEventListener('click', () => {
      const groupBuyId = card.dataset.groupBuyId;
      navigate('group-buy-detail', { id: groupBuyId });
    });
  });

  // Join/Vote/View button handlers (stop propagation)
  const joinBtns = document.querySelectorAll('.gb-join-btn');
  joinBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.group-buy-card');
      const groupBuyId = card?.dataset.groupBuyId;
      const action = btn.textContent.trim();

      if (action === '加入') {
        showToast('正在加入拼团...');
        setTimeout(() => {
          navigate('group-buy-detail', { id: groupBuyId, action: 'join' });
        }, 500);
      } else if (action === '投票') {
        navigate('group-buy-vote', { id: groupBuyId });
      } else {
        navigate('group-buy-detail', { id: groupBuyId });
      }
    });
  });
}

/**
 * Render group buys HTML
 */
function renderGroupBuys(groupBuys) {
  if (groupBuys.length === 0) {
    return `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 48px 16px;
      ">
        <div style="
          width: 64px;
          height: 64px;
          background: var(--color-gray-100);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          margin-bottom: 12px;
        ">${icon('package', 28)}</div>
        <p style="
          font-size: 14px;
          color: var(--text-secondary);
        ">暂无拼团活动</p>
      </div>
    `;
  }

  return groupBuys.map(groupBuy => {
    const progressPercent = Math.min((groupBuy.currentMembers / groupBuy.targetMembers) * 100, 100);
    const deadlineDate = new Date(groupBuy.deadline);
    const today = new Date('2026-04-04');
    const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

    // Determine badge for completed/reached target group buys
    const showOrderBadge = groupBuy.status === 'pending_vote' || groupBuy.status === 'in_progress';

    return `
      <div class="group-buy-card ${groupBuy.status}" data-group-buy-id="${groupBuy.id}" style="cursor: pointer; margin-bottom: 8px;">
        <div class="gb-header" style="margin-bottom: 8px;">
          <div class="gb-title">${groupBuy.title}</div>
          <div style="display: flex; gap: 6px; align-items: center;">
            ${showOrderBadge ? `<span style="padding: 2px 6px; background: var(--color-success-bg); color: var(--color-success); font-size: 10px; border-radius: 4px;">拼团订单</span>` : ''}
            <span class="gb-category">${groupBuy.category}</span>
          </div>
        </div>

        <div class="gb-leader" style="margin-bottom: 10px;">
          ${generateAvatar(groupBuy.leader.nickname, 28)}
          <span class="gb-leader-name">${groupBuy.leader.nickname}</span>
          <span class="gb-badge">团长</span>
        </div>

        <div class="gb-progress" style="margin-bottom: 10px;">
          <div class="gb-progress-bar">
            <div class="gb-progress-fill" style="width: ${progressPercent}%"></div>
          </div>
          <div class="gb-progress-text">
            <span class="highlight">${groupBuy.currentMembers}/${groupBuy.targetMembers}人</span>
            ${groupBuy.currentMembers < groupBuy.targetMembers ? `(差${groupBuy.targetMembers - groupBuy.currentMembers}人成团)` : '(已成团)'}
          </div>
        </div>

        <div class="gb-price" style="margin-bottom: 10px;">
          <span class="gb-current-price">¥${groupBuy.currentPrice}</span>
          <span class="gb-original-price">¥${groupBuy.originalPrice}</span>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px;">
          ${groupBuy.skillsRequired.slice(0, 3).map(skill => `<span class="tag tag-secondary">${skill}</span>`).join('')}
        </div>

        <div class="gb-footer">
          <span class="gb-deadline">${daysLeft > 0 ? `${daysLeft}天后截止` : '已截止'}</span>
          <button class="gb-join-btn">
            ${groupBuy.status === 'recruiting' ? '加入' : groupBuy.status === 'pending_vote' ? '投票' : '查看'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Sort orders by criteria
 */
function sortOrders(orders, sortType) {
  const sorted = [...orders];
  
  switch (sortType) {
    case '最新发布':
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case '预算最高':
      sorted.sort((a, b) => {
        const budgetA = parseBudget(a.budget);
        const budgetB = parseBudget(b.budget);
        return budgetB - budgetA;
      });
      break;
    case '截止最近':
      // Mock timeline sort - just use createdAt for now
      sorted.sort((a, b) => a.timeline.length - b.timeline.length);
      break;
  }
  
  return sorted;
}

/**
 * Parse budget string to number
 */
function parseBudget(budget) {
  const match = budget.match(/(\d+,?\d*)/);
  if (match) {
    return parseInt(match[1].replace(',', ''), 10);
  }
  return 0;
}

/**
 * Render order list to container
 */
function renderOrderList(orders) {
  const listContainer = document.getElementById('order-list');
  if (listContainer) {
    listContainer.innerHTML = renderOrders(orders);
    bindOrderCardHandlers();
  }
}

/**
 * Bind click handlers to order cards
 */
function bindOrderCardHandlers() {
  const orderCards = document.querySelectorAll('.order-card');
  orderCards.forEach(card => {
    card.addEventListener('click', () => {
      const orderId = card.dataset.orderId;
      navigate('order-detail', { id: orderId });
    });
  });
}

/**
 * Render orders HTML
 */
function renderOrders(orders) {
  if (orders.length === 0) {
    return `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 48px 16px;
      ">
        <div style="
          width: 64px;
          height: 64px;
          background: var(--color-gray-100);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          margin-bottom: 12px;
        ">${icon('clipboard', 28)}</div>
        <p style="
          font-size: 14px;
          color: var(--text-secondary);
        ">暂无相关订单</p>
      </div>
    `;
  }
  
  return orders.map(order => `
    <div class="order-card" data-order-id="${order.id}" style="cursor: pointer; margin-bottom: 8px;">
      <div class="order-card-header">
        <div class="order-card-title">${order.title}</div>
        <div class="order-card-category">${order.category}</div>
      </div>
      <div class="order-card-budget">${order.budget}</div>
      <div class="order-card-timeline">
        <span style="margin-right: 12px;">${icon('clock', 12)} ${order.timeline}</span>
        <span>${order.applicantCount}人申请</span>
      </div>
      <div class="order-card-skills">
        ${order.skills.map(skill => `<span class="tag tag-secondary">${skill}</span>`).join('')}
      </div>
      <div class="order-card-footer">
        <div class="order-card-publisher">
          ${generateAvatar(order.publisher.name, 20)}
          <span class="order-card-name">${order.publisher.name}</span>
          <span style="
            font-size: 10px;
            color: var(--text-tertiary);
            margin-left: 4px;
          ">${order.publisher.company}</span>
        </div>
        <span class="order-card-applicants">${formatDate(order.createdAt)}</span>
      </div>
    </div>
  `).join('');
}
