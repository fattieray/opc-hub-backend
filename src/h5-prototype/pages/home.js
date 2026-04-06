/**
 * Home Page Module
 * Redesigned with social proof, gamification, and collaboration features
 */

import { 
  mockFeedItems, 
  mockTrendingSearches, 
  mockGroupBuys, 
  mockCheckIns,
  mockNotifications,
  mockUser,
  mockFriendActivity,
  mockTransactions,
  mockGroupBuyMembers
} from '../js/mock-data.js';
import { navigate, generateAvatar, formatDate, generateStarRating } from '../js/utils.js';
import { icon } from '../js/icons.js';

// Current active category filter
let activeCategory = '全部';

// Category options - added "关注" tab
const categories = ['全部', '课程', '需求', 'OPC', '拼团', '关注'];

// Saved items state (copy from mockUser)
let savedItems = [...(mockUser.savedItems || [])];

export function render(container, params) {
  // Check if user has in_progress group buys
  const inProgressGroupBuys = mockGroupBuys.filter(gb => gb.status === 'in_progress');
  const hasActiveGroupBuys = inProgressGroupBuys.length > 0;
  const today = '2026-04-04';
  
  // Check if user has already checked in today
  const needsCheckin = inProgressGroupBuys.some(gb => {
    const checkIns = mockCheckIns[gb.id] || [];
    const todayCheckIn = checkIns.find(ci => ci.user_id === 1 && ci.check_in_date === today);
    return !todayCheckIn;
  });
  
  // Calculate streak days
  const streakDays = calculateStreak();
  
  // Calculate in-progress group buys count
  const inProgressCount = mockGroupBuys.filter(gb => gb.status === 'in_progress' || gb.status === 'recruiting').length;
  
  // Calculate escrow amount
  const escrowAmount = mockTransactions
    .filter(t => t.status === 'escrow_held')
    .reduce((sum, t) => sum + t.amount, 0);
  
  // Get unread notifications count
  const unreadCount = mockNotifications.filter(n => !n.read).length;
  
  // Get live group buys (recruiting or in_progress)
  const liveGroupBuys = mockGroupBuys.filter(gb => 
    gb.status === 'recruiting' || gb.status === 'in_progress'
  );
  
  container.innerHTML = `
    <div class="home-page" style="display: flex; flex-direction: column; min-height: 100%; background: var(--bg-page);">
      <!-- Smart Header Section -->
      <div class="smart-header" style="
        padding: 16px;
        background: var(--bg-card);
        box-shadow: var(--shadow-sm);
      ">
        <!-- Top Row: Avatar + Greeting + Notification -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="position: relative;">
              ${generateAvatar(mockUser.nickname, 44)}
              <span class="level-badge">Lv.${mockUser.level}</span>
            </div>
            <div>
              <div style="font-size: 16px; font-weight: 600; color: var(--text-primary);">
                Hi ${mockUser.nickname}, 今天学了什么?
              </div>
              <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">
                连续学习 ${streakDays} 天 ${icon('fire', 16, '#FF4059')}
              </div>
            </div>
          </div>
          <div id="notification-btn" style="position: relative; cursor: pointer; padding: 8px;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            ${unreadCount > 0 ? `
              <span class="badge badge-dot" style="position: absolute; top: 6px; right: 6px;"></span>
            ` : ''}
          </div>
        </div>
        
        <!-- Search Bar -->
        <div class="search-bar" id="search-bar" style="cursor: pointer;">
          <svg class="search-bar-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input class="search-bar-input" placeholder="搜索课程、订单、专家..." readonly>
          <div style="
            background: var(--color-primary-bg);
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 10px;
            color: var(--color-primary);
            font-weight: 500;
          ">热搜</div>
        </div>
        
        <!-- Trending Keywords -->
        <div class="trending-keywords" style="
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        ">
          ${mockTrendingSearches.slice(0, 6).map(keyword => `
            <span class="trending-tag" data-keyword="${keyword}" style="
              padding: 4px 10px;
              background: var(--color-gray-100);
              border-radius: 12px;
              font-size: 11px;
              color: var(--text-secondary);
              cursor: pointer;
              transition: all 0.2s ease;
            ">${keyword}</span>
          `).join('')}
        </div>
      </div>
      
      <!-- Activity Dashboard Banner -->
      <div class="activity-strip">
        <div class="activity-stat-card streak" data-action="checkin">
          <span>${icon('fire', 16, '#FF4059')}</span>
          <span>连续打卡 ${streakDays} 天</span>
        </div>
        <div class="activity-stat-card group-buy" data-action="my-orders">
          <span>${icon('book', 16)}</span>
          <span>进行中 ${inProgressCount} 个拼团</span>
        </div>
        <div class="activity-stat-card escrow" data-action="payment-history">
          <span>${icon('coin', 16)}</span>
          <span>托管中 ¥${escrowAmount}</span>
        </div>
      </div>
      
      <!-- Check-in Reminder Banner -->
      ${hasActiveGroupBuys && needsCheckin ? `
        <div id="checkin-reminder-banner" style="
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin: 0 16px;
          padding: 10px 14px;
          background: #FFF8E1;
          border-radius: 12px;
          border-left: 3px solid #FFB300;
        ">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 18px;">${icon('checkin', 18)}</span>
            <div>
              <div style="font-size: 13px; color: #5D4037; font-weight: 500;">
                你有进行中的拼团学习，别忘了今日打卡！
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <a id="go-checkin-link" style="
              font-size: 12px;
              color: var(--color-primary);
              font-weight: 500;
              cursor: pointer;
              white-space: nowrap;
            ">去打卡 →</a>
            <button id="dismiss-checkin-banner" style="
              background: none;
              border: none;
              font-size: 16px;
              color: #9E9E9E;
              cursor: pointer;
              padding: 4px;
              line-height: 1;
            ">${icon('close', 14)}</button>
          </div>
        </div>
      ` : ''}
      
      <!-- Live Activity Section: 正在拼团 -->
      ${liveGroupBuys.length > 0 ? `
        <div class="live-section">
          <div class="live-section-header">
            <span>正在拼团</span>
            <div class="live-indicator">
              <span class="live-dot"></span>
              <span>LIVE</span>
            </div>
          </div>
          <div class="live-scroll">
            ${liveGroupBuys.map(gb => renderLiveCard(gb)).join('')}
          </div>
        </div>
      ` : ''}
      
      <!-- Category Tabs -->
      <div class="category-tabs" id="category-tabs">
        ${categories.map(cat => `
          <div class="category-tab ${cat === '全部' ? 'active' : ''}" data-category="${cat}">
            ${cat}
          </div>
        `).join('')}
      </div>
      
      <!-- Group Buy Promo Banner (shown when 拼团 tab is active) -->
      <div id="group-buy-promo" style="
        display: none;
        margin: 8px 16px;
        padding: 12px 16px;
        background: linear-gradient(135deg, var(--color-primary-bg) 0%, #FFF5F5 100%);
        border-radius: 12px;
        border-left: 3px solid var(--color-primary);
        cursor: pointer;
      ">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div>
            <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 2px;">
              想学什么？发起拼团，找到同路人
            </div>
            <div style="font-size: 12px; color: var(--text-secondary);">
              组队学习，更低价格，更好体验
            </div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--color-primary)">
            <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>
          </svg>
        </div>
      </div>
      
      <!-- Feed Content with Waterfall Layout -->
      <div class="feed-content" style="flex: 1; overflow-y: auto; padding: 8px;">
        <div class="waterfall" id="waterfall">
          <div class="waterfall-col" id="col-left"></div>
          <div class="waterfall-col" id="col-right"></div>
        </div>
      </div>
      
      <!-- Bottom Spacer -->
      <div style="height: 20px; flex-shrink: 0;"></div>
    </div>
  `;
}

/**
 * Calculate streak days from check-ins
 */
function calculateStreak() {
  // Simplified: count consecutive days from mockUser
  const checkIns = mockCheckIns[4] || [];
  const userCheckIns = checkIns.filter(ci => ci.user_id === 1);
  return userCheckIns.length > 0 ? userCheckIns.length + 1 : 2;
}

/**
 * Render live group buy card for horizontal scroll
 */
function renderLiveCard(groupBuy) {
  const progressPercent = Math.min((groupBuy.currentMembers / groupBuy.targetMembers) * 100, 100);
  const spotsLeft = groupBuy.targetMembers - groupBuy.currentMembers;
  const deadlineDate = new Date(groupBuy.deadline);
  const today = new Date('2026-04-04');
  const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
  
  // Get friends in this group buy
  const friends = mockFriendActivity[groupBuy.id] || [];
  
  // Get member avatars (first 3-4)
  const members = mockGroupBuyMembers[groupBuy.id] || [];
  const displayMembers = members.slice(0, 4);
  
  return `
    <div class="live-card" data-group-buy-id="${groupBuy.id}" style="position: relative;">
      <!-- Share Icon (Top Right) -->
      <button class="live-share-btn" data-group-buy-id="${groupBuy.id}" style="
        position: absolute;
        top: 8px;
        right: 8px;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.9);
        border: none;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 12px;
        box-shadow: 0 1px 4px rgba(0,0,0,0.1);
        z-index: 5;
      ">${icon('share', 16)}</button>
      <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-right: 32px;">
        ${groupBuy.title}
      </div>
      
      <!-- Avatar Cluster -->
      <div class="avatar-cluster" style="margin-bottom: 8px;">
        ${displayMembers.map(m => `
          <div class="avatar-item">${m.nickname.charAt(0)}</div>
        `).join('')}
        ${members.length > 4 ? `
          <div class="avatar-more">+${members.length - 4}</div>
        ` : ''}
      </div>
      
      <!-- Progress -->
      <div style="margin-bottom: 8px;">
        <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">
          <span>${groupBuy.currentMembers}/${groupBuy.targetMembers}人</span>
          <span style="color: var(--color-primary); font-weight: 600;">¥${groupBuy.currentPrice}</span>
        </div>
        <div style="height: 4px; background: var(--color-gray-200); border-radius: 2px; overflow: hidden;">
          <div style="width: ${progressPercent}%; height: 100%; background: var(--gradient-primary);"></div>
        </div>
      </div>
      
      <!-- Urgency Badge -->
      ${spotsLeft > 0 && spotsLeft <= 3 ? `
        <div class="urgency-badge" style="margin-bottom: 8px;">仅剩${spotsLeft}个位置</div>
      ` : ''}
      
      <!-- Friend Social Proof -->
      ${friends.length > 0 ? `
        <div class="friend-proof" style="margin-bottom: 8px;">
          ${friends.slice(0, 2).map(f => `
            <span class="mini-avatar">${f.nickname.charAt(0)}</span>
          `).join('')}
          <span>${friends.map(f => f.nickname).slice(0, 2).join('、')} 也在学</span>
        </div>
      ` : ''}
      
      <!-- Footer -->
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 11px; color: var(--text-secondary);">${daysLeft > 0 ? `${daysLeft}天后截止` : '已截止'}</span>
        <button class="live-join-btn" data-group-buy-id="${groupBuy.id}" style="
          padding: 5px 14px;
          background: var(--color-primary);
          color: white;
          font-size: 12px;
          font-weight: 500;
          border-radius: 14px;
          border: none;
          cursor: pointer;
        ">加入</button>
      </div>
    </div>
  `;
}

export function init(params) {
  // Render initial feed
  renderFeed(mockFeedItems);
  
  // Notification button handler
  const notificationBtn = document.getElementById('notification-btn');
  if (notificationBtn) {
    notificationBtn.addEventListener('click', () => {
      navigate('message-center');
    });
  }
  
  // Activity stat cards handlers
  const statCards = document.querySelectorAll('.activity-stat-card');
  statCards.forEach(card => {
    card.addEventListener('click', () => {
      const action = card.dataset.action;
      if (action === 'checkin') {
        const inProgressGroupBuy = mockGroupBuys.find(gb => gb.status === 'in_progress');
        if (inProgressGroupBuy) {
          navigate('checkin-submit', { group_buy_id: inProgressGroupBuy.id });
        } else {
          navigate('checkin-submit', { group_buy_id: 4 });
        }
      } else if (action === 'my-orders') {
        navigate('my-orders');
      } else if (action === 'payment-history') {
        navigate('payment-history');
      }
    });
  });
  
  // Check-in reminder banner handlers
  const checkinBanner = document.getElementById('checkin-reminder-banner');
  const dismissBtn = document.getElementById('dismiss-checkin-banner');
  const goCheckinLink = document.getElementById('go-checkin-link');
  
  if (dismissBtn && checkinBanner) {
    dismissBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      checkinBanner.style.display = 'none';
    });
  }
  
  if (goCheckinLink) {
    goCheckinLink.addEventListener('click', () => {
      const inProgressGroupBuy = mockGroupBuys.find(gb => gb.status === 'in_progress');
      if (inProgressGroupBuy) {
        navigate('checkin-submit', { group_buy_id: inProgressGroupBuy.id });
      } else {
        navigate('checkin-submit', { group_buy_id: 4 });
      }
    });
  }
  
  // Search bar click handler
  const searchBar = document.getElementById('search-bar');
  if (searchBar) {
    searchBar.addEventListener('click', () => {
      navigate('search');
    });
  }
  
  // Trending keyword click handlers
  const trendingTags = document.querySelectorAll('.trending-tag');
  trendingTags.forEach(tag => {
    tag.addEventListener('click', () => {
      navigate('search', { q: tag.dataset.keyword });
    });
    
    tag.addEventListener('mouseenter', () => {
      tag.style.background = 'var(--color-primary-bg)';
      tag.style.color = 'var(--color-primary)';
    });
    tag.addEventListener('mouseleave', () => {
      tag.style.background = 'var(--color-gray-100)';
      tag.style.color = 'var(--text-secondary)';
    });
  });
  
  // Live card join buttons
  const liveJoinBtns = document.querySelectorAll('.live-join-btn');
  liveJoinBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const groupBuyId = btn.dataset.groupBuyId;
      navigate('group-buy-detail', { id: groupBuyId });
    });
  });
  
  // Live card share buttons
  const liveShareBtns = document.querySelectorAll('.live-share-btn');
  liveShareBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const groupBuyId = btn.dataset.groupBuyId;
      window.location.hash = '#/share-poster?type=group_buy&id=' + groupBuyId;
    });
  });
  
  // Live card click
  const liveCards = document.querySelectorAll('.live-card');
  liveCards.forEach(card => {
    card.addEventListener('click', () => {
      const groupBuyId = card.dataset.groupBuyId;
      navigate('group-buy-detail', { id: groupBuyId });
    });
  });
  
  // Group buy promo banner
  const promoBanner = document.getElementById('group-buy-promo');
  if (promoBanner) {
    promoBanner.addEventListener('click', () => {
      navigate('group-buy-create');
    });
  }

  // Category tab click handlers
  const tabs = document.querySelectorAll('.category-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      activeCategory = tab.dataset.category;
      const filteredItems = filterItems(mockFeedItems, activeCategory);
      renderFeed(filteredItems);
      
      if (promoBanner) {
        promoBanner.style.display = activeCategory === '拼团' ? 'block' : 'none';
      }
    });
  });
}

/**
 * Filter feed items by category
 */
function filterItems(items, category) {
  if (category === '全部') return items;
  if (category === '关注') {
    // Return items with friend activity or saved
    return items.filter(item => {
      if (item.type === 'group_buy' && mockFriendActivity[item.groupBuyId]) return true;
      if (savedItems.includes(item.id)) return true;
      return false;
    });
  }
  
  const typeMap = {
    '课程': 'course',
    '需求': 'order',
    'OPC': 'opc',
    '拼团': 'group_buy'
  };
  
  return items.filter(item => item.type === typeMap[category]);
}

/**
 * Render feed items in waterfall layout with collab prompts
 */
function renderFeed(items) {
  const colLeft = document.getElementById('col-left');
  const colRight = document.getElementById('col-right');
  
  if (!colLeft || !colRight) return;
  
  colLeft.innerHTML = '';
  colRight.innerHTML = '';
  
  items.forEach((item, index) => {
    const cardHtml = renderItemCard(item);
    
    if (index % 2 === 0) {
      colLeft.innerHTML += cardHtml;
    } else {
      colRight.innerHTML += cardHtml;
    }
  });
  
  // Add click handlers to all feed items
  const feedItems = document.querySelectorAll('.feed-item');
  feedItems.forEach(item => {
    item.addEventListener('click', (e) => {
      // Don't navigate if clicking bookmark or 约TA button
      if (e.target.closest('.bookmark-icon') || e.target.closest('.opc-contact-btn')) {
        return;
      }
      
      const type = item.dataset.type;
      const id = item.dataset.id;
      
      if (type === 'order') {
        navigate('order-detail', { id });
      } else if (type === 'course') {
        navigate('course-detail', { id });
      } else if (type === 'opc') {
        navigate('profile', { id });
      } else if (type === 'group_buy') {
        const groupBuyId = item.dataset.groupBuyId;
        navigate('group-buy-detail', { id: groupBuyId });
      }
    });
  });
  
  // Add bookmark toggle handlers
  const bookmarkIcons = document.querySelectorAll('.bookmark-icon');
  bookmarkIcons.forEach(icon => {
    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      const itemId = parseInt(icon.dataset.itemId) || icon.dataset.itemId;
      toggleBookmark(itemId, icon);
    });
  });
  
  // Add 约TA button handlers
  const contactBtns = document.querySelectorAll('.opc-contact-btn');
  contactBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigate('ai-chat');
    });
  });
  
  // Add group buy join button handlers in feed cards
  const gbJoinBtns = document.querySelectorAll('.gb-join-btn');
  gbJoinBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.group-buy-card');
      if (card) {
        const groupBuyId = card.dataset.groupBuyId;
        navigate('group-buy-detail', { id: groupBuyId });
      }
    });
  });
}

/**
 * Toggle bookmark state
 */
function toggleBookmark(itemId, iconEl) {
  const isSaved = savedItems.includes(itemId);
  if (isSaved) {
    savedItems = savedItems.filter(id => id !== itemId);
    iconEl.classList.remove('saved');
    iconEl.innerHTML = icon('heart', 16);
  } else {
    savedItems.push(itemId);
    iconEl.classList.add('saved');
    iconEl.innerHTML = icon('heart-filled', 16, '#FF4059');
  }
}

/**
 * Render individual item card
 */
function renderItemCard(item) {
  if (item.type === 'order') {
    return renderOrderCard(item);
  } else if (item.type === 'course') {
    return renderCourseCard(item);
  } else if (item.type === 'opc') {
    return renderOpcCard(item);
  } else if (item.type === 'group_buy') {
    return renderGroupBuyCard(item);
  }
  return '';
}

/**
 * Render order card with enhancements
 */
function renderOrderCard(order) {
  const isSaved = savedItems.includes(order.id);
  const showMatchBadge = Math.random() < 0.3;
  
  // Mock applicant avatars
  const applicantAvatars = ['李', '王', '张'];
  
  return `
    <div class="feed-item order-card" data-type="order" data-id="${order.id}" style="cursor: pointer; position: relative;">
      <!-- Bookmark Icon -->
      <div class="bookmark-icon ${isSaved ? 'saved' : ''}" data-item-id="${order.id}">
        ${isSaved ? icon('heart-filled', 16, '#FF4059') : icon('heart', 16)}
      </div>
      
      <div class="order-card-header">
        <div class="order-card-title" style="font-size: 13px;">${order.title}</div>
        <div class="order-card-category">${order.category}</div>
      </div>
      <div class="order-card-budget" style="font-size: 15px;">${order.budget}</div>
      <div class="order-card-timeline">${order.timeline}</div>
      <div class="order-card-skills">
        ${order.skills.slice(0, 2).map(skill => `<span class="tag tag-secondary">${skill}</span>`).join('')}
      </div>
      
      <!-- Applicants with avatar cluster -->
      <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px;">
        <div class="avatar-cluster" style="transform: scale(0.8); transform-origin: left;">
          ${applicantAvatars.map(a => `<div class="avatar-item" style="width: 22px; height: 22px; font-size: 9px;">${a}</div>`).join('')}
        </div>
        <span style="font-size: 11px; color: var(--text-tertiary);">${order.applicantCount}人已申请</span>
        ${showMatchBadge ? '<span class="recommendation-badge match">适合你</span>' : ''}
      </div>
      
      <div class="order-card-footer">
        <div class="order-card-publisher">
          ${generateAvatar(order.publisher.name, 20)}
          <span class="order-card-name">${order.publisher.name}</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render course card with enhancements
 */
function renderCourseCard(course) {
  const isSaved = savedItems.includes(course.id);
  const isHot = course.enrollmentCount > 100;
  
  return `
    <div class="feed-item course-card" data-type="course" data-id="${course.id}" style="cursor: pointer; position: relative;">
      <!-- Bookmark Icon -->
      <div class="bookmark-icon ${isSaved ? 'saved' : ''}" data-item-id="${course.id}">
        ${isSaved ? icon('heart-filled', 16, '#FF4059') : icon('heart', 16)}
      </div>
      
      <div class="course-card-cover">
        <div class="course-card-cover-placeholder" style="background: ${course.coverColor};">
          ${icon('book', 24)}
        </div>
        ${isHot ? `<span class="recommendation-badge hot" style="position: absolute; top: 8px; left: 8px;">${icon('fire', 14, '#FF4059')} 热门</span>` : ''}
      </div>
      <div class="course-card-content">
        <div class="course-card-title" style="font-size: 13px;">${course.title}</div>
        <div class="course-card-provider">${course.provider}</div>
        <div style="font-size: 11px; color: var(--text-tertiary); margin-bottom: 6px;">
          ${course.enrollmentCount}人在学
        </div>
        <div class="course-card-footer">
          <div class="course-card-price ${course.price === 0 ? 'free' : ''}" style="font-size: 14px;">
            ${course.price === 0 ? '免费' : `¥${course.price}`}
          </div>
          <div class="course-card-rating">
            <span style="color: var(--color-accent); font-size: 11px;">${icon('star-filled', 12, 'var(--color-accent)')} ${course.rating}</span>
            <span style="color: var(--text-tertiary); font-size: 10px;">(${course.enrollmentCount})</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render OPC card with enhancements
 */
function renderOpcCard(opc) {
  const isOnline = Math.random() > 0.5;
  
  return `
    <div class="feed-item opc-card" data-type="opc" data-id="${opc.id}" style="cursor: pointer; position: relative;">
      <div style="position: relative;">
        ${generateAvatar(opc.name, 48)}
        <span class="availability-dot ${isOnline ? 'online' : 'offline'}" style="position: absolute; bottom: 2px; right: 2px; border: 2px solid #fff;"></span>
      </div>
      <div class="opc-card-info">
        <div class="opc-card-name" style="font-size: 14px;">
          ${opc.name}
        </div>
        <div class="opc-card-title" style="font-size: 11px;">${opc.title}</div>
        <div class="opc-card-rating">
          <span style="color: var(--color-accent); font-size: 12px;">${icon('star-filled', 12, 'var(--color-accent)')} ${opc.rating}</span>
          <span class="opc-card-rating-count">(${opc.reviewCount}评价)</span>
        </div>
        <div class="opc-card-skills">
          ${opc.skills.slice(0, 2).map(skill => `<span class="tag tag-primary" style="font-size: 10px;">${skill}</span>`).join('')}
        </div>
      </div>
      <button class="opc-contact-btn" style="
        position: absolute;
        bottom: 10px;
        right: 10px;
        padding: 4px 10px;
        background: var(--color-primary);
        color: white;
        font-size: 11px;
        border-radius: 10px;
        border: none;
        cursor: pointer;
      ">约TA</button>
    </div>
  `;
}

/**
 * Render Group Buy card with enhancements
 */
function renderGroupBuyCard(groupBuy) {
  const progressPercent = Math.min((groupBuy.currentMembers / groupBuy.targetMembers) * 100, 100);
  const deadlineDate = new Date(groupBuy.deadline);
  const today = new Date('2026-04-04');
  const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 24));
  const spotsLeft = groupBuy.targetMembers - groupBuy.currentMembers;
  const isAlmostFull = spotsLeft > 0 && spotsLeft <= 3;
  const isSaved = savedItems.includes(groupBuy.id);
  
  // Get friends in this group buy
  const friends = mockFriendActivity[groupBuy.id] || [];

  return `
    <div class="feed-item group-buy-card ${groupBuy.status}" data-type="group_buy" data-group-buy-id="${groupBuy.groupBuyId}" style="cursor: pointer; position: relative;">
      <!-- Bookmark Icon -->
      <div class="bookmark-icon ${isSaved ? 'saved' : ''}" data-item-id="${groupBuy.id}">
        ${isSaved ? icon('heart-filled', 16, '#FF4059') : icon('heart', 16)}
      </div>
      
      <div class="gb-header">
        <div class="gb-title" style="font-size: 13px;">${groupBuy.title}</div>
        <span class="gb-category">${groupBuy.category}</span>
      </div>

      <div class="gb-leader" style="margin-bottom: 8px;">
        ${generateAvatar(groupBuy.leader.nickname, 24)}
        <span style="font-size: 12px; color: var(--text-secondary);">${groupBuy.leader.nickname}</span>
        <span class="gb-badge">团长</span>
      </div>

      <div class="gb-progress" style="margin-bottom: 10px;">
        <div class="gb-progress-bar" style="height: 6px; background: var(--color-gray-200); border-radius: 3px; overflow: hidden;">
          <div class="gb-progress-fill" style="width: ${progressPercent}%;"></div>
        </div>
        <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">
          <span style="color: var(--color-primary); font-weight: 600;">${groupBuy.currentMembers}/${groupBuy.targetMembers}人</span>
          ${groupBuy.currentMembers < groupBuy.targetMembers ? `(差${groupBuy.targetMembers - groupBuy.currentMembers}人成团)` : '(已成团)'}
        </div>
      </div>
      
      ${isAlmostFull ? `
        <div class="urgency-badge" style="margin-bottom: 8px;">即将满员</div>
      ` : ''}

      <div class="gb-price" style="margin-bottom: 10px;">
        <span style="font-size: 16px; font-weight: 700; color: var(--color-primary);">¥${groupBuy.currentPrice}</span>
        <span style="font-size: 12px; color: var(--text-tertiary); text-decoration: line-through;">¥${groupBuy.originalPrice}</span>
      </div>
      
      ${friends.length > 0 ? `
        <div class="friend-proof" style="margin-bottom: 8px;">
          ${friends.slice(0, 2).map(f => `
            <span class="mini-avatar">${f.nickname.charAt(0)}</span>
          `).join('')}
          <span>${friends.map(f => f.nickname).slice(0, 2).join('、')} 也在学</span>
        </div>
      ` : ''}

      <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid var(--color-gray-100);">
        <span style="font-size: 11px; color: ${daysLeft <= 3 ? 'var(--color-warning)' : 'var(--text-secondary)'};">
          ${daysLeft > 0 ? `${daysLeft}天后截止` : '已截止'}
        </span>
        <button class="gb-join-btn" style="padding: 4px 12px; background: var(--color-primary); color: white; font-size: 12px; border-radius: 12px; border: none;">
          加入
        </button>
      </div>
    </div>
  `;
}
