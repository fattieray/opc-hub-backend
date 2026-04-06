/**
 * Search Page Module
 */

import { mockCourses, mockOrders, mockOpcProfiles, mockTrendingSearches, mockRecentSearches } from '../js/mock-data.js';
import { navigate, goBack, generateAvatar } from '../js/utils.js';
import { icon } from '../js/icons.js';

// State
let searchQuery = '';
let recentSearches = [...mockRecentSearches];
let currentFilter = 'all';

export function render(container, params) {
  // Hide nav bar for custom header
  const navBar = document.getElementById('nav-bar');
  if (navBar) {
    navBar.classList.add('hidden');
  }
  
  container.innerHTML = `
    <div class="search-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- Custom Search Header -->
      <div style="position: sticky; top: 0; background: var(--bg-card); z-index: 100; padding: 12px 16px; box-shadow: var(--shadow-sm);">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div id="cancel-search" style="font-size: 14px; color: var(--text-secondary); cursor: pointer; flex-shrink: 0;">取消</div>
          <div style="flex: 1; display: flex; align-items: center; gap: 8px; background: var(--color-gray-100); border-radius: 20px; padding: 0 12px; height: 36px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--text-tertiary)">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
            <input id="search-input" type="text" placeholder="搜索课程、订单、专家" autofocus style="flex: 1; border: none; background: transparent; font-size: 14px; color: var(--text-primary); outline: none;">
            <div id="clear-search" style="display: none; width: 16px; height: 16px; cursor: pointer;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--text-tertiary)">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Content Area -->
      <div id="search-content" style="padding: 16px;">
        ${renderDefaultState()}
      </div>
    </div>
  `;
}

export function init(params) {
  const searchInput = document.getElementById('search-input');
  const clearBtn = document.getElementById('clear-search');
  const cancelBtn = document.getElementById('cancel-search');
  const content = document.getElementById('search-content');
  
  // Cancel button
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      goBack();
    });
  }
  
  // Search input
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      
      const clearBtnEl = document.getElementById('clear-search');
      if (clearBtnEl) {
        clearBtnEl.style.display = searchQuery ? 'block' : 'none';
      }
      
      const contentEl = document.getElementById('search-content');
      if (!contentEl) return;
      
      if (searchQuery) {
        contentEl.innerHTML = renderSearchState();
        bindSearchEvents();
      } else {
        contentEl.innerHTML = renderDefaultState();
        bindDefaultEvents();
      }
    });
    
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && searchQuery) {
        // Add to recent searches
        if (!recentSearches.includes(searchQuery)) {
          recentSearches.unshift(searchQuery);
        }
      }
    });
  }
  
  // Clear button
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchQuery = '';
      const searchInputEl = document.getElementById('search-input');
      const clearBtnEl = document.getElementById('clear-search');
      if (searchInputEl) searchInputEl.value = '';
      if (clearBtnEl) clearBtnEl.style.display = 'none';
      const contentEl = document.getElementById('search-content');
      if (contentEl) {
        contentEl.innerHTML = renderDefaultState();
        bindDefaultEvents();
      }
    });
  }
  
  bindDefaultEvents();
}

function bindDefaultEvents() {
  // Trending searches
  const trendingItems = document.querySelectorAll('.trending-item');
  trendingItems.forEach(item => {
    item.addEventListener('click', () => {
      const query = item.dataset.query;
      const searchInputEl = document.getElementById('search-input');
      if (searchInputEl) {
        searchInputEl.value = query;
        searchQuery = query;
        const clearSearchEl = document.getElementById('clear-search');
        if (clearSearchEl) clearSearchEl.style.display = 'block';
        const contentEl = document.getElementById('search-content');
        if (contentEl) {
          contentEl.innerHTML = renderSearchState();
          bindSearchEvents();
        }
      }
    });
  });
  
  // Recent searches
  const recentItems = document.querySelectorAll('.recent-item');
  recentItems.forEach(item => {
    item.addEventListener('click', () => {
      const query = item.dataset.query;
      const searchInputEl = document.getElementById('search-input');
      if (searchInputEl) {
        searchInputEl.value = query;
        searchQuery = query;
        const clearSearchEl = document.getElementById('clear-search');
        if (clearSearchEl) clearSearchEl.style.display = 'block';
        const contentEl = document.getElementById('search-content');
        if (contentEl) {
          contentEl.innerHTML = renderSearchState();
          bindSearchEvents();
        }
      }
    });
  });
  
  // Remove recent item
  const removeButtons = document.querySelectorAll('.remove-recent');
  removeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const query = btn.dataset.query;
      recentSearches = recentSearches.filter(s => s !== query);
      const contentEl = document.getElementById('search-content');
      if (contentEl) {
        contentEl.innerHTML = renderDefaultState();
        bindDefaultEvents();
      }
    });
  });
  
  // Clear all recent
  const clearAllBtn = document.getElementById('clear-all-recent');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      recentSearches = [];
      const contentEl = document.getElementById('search-content');
      if (contentEl) {
        contentEl.innerHTML = renderDefaultState();
        bindDefaultEvents();
      }
    });
  }
}

function bindSearchEvents() {
  // Filter tabs
  const filterTabs = document.querySelectorAll('.search-filter-tab');
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      currentFilter = tab.dataset.filter;
      
      filterTabs.forEach(t => {
        const isActive = t.dataset.filter === currentFilter;
        t.style.background = isActive ? 'var(--color-primary)' : 'var(--color-gray-100)';
        t.style.color = isActive ? 'white' : 'var(--text-secondary)';
      });
      
      const resultsEl = document.getElementById('search-results');
      if (resultsEl) {
        resultsEl.innerHTML = renderSearchResults();
        bindResultEvents();
      }
    });
  });
  
  bindResultEvents();
}

function bindResultEvents() {
  // Course cards
  const courseCards = document.querySelectorAll('.result-course');
  courseCards.forEach(card => {
    card.addEventListener('click', () => {
      navigate('course-detail', { id: card.dataset.id });
    });
  });
  
  // Order cards
  const orderCards = document.querySelectorAll('.result-order');
  orderCards.forEach(card => {
    card.addEventListener('click', () => {
      navigate('order-detail', { id: card.dataset.id });
    });
  });
  
  // OPC cards
  const opcCards = document.querySelectorAll('.result-opc');
  opcCards.forEach(card => {
    card.addEventListener('click', () => {
      navigate('profile', { id: card.dataset.id });
    });
  });
}

function renderDefaultState() {
  return `
    <!-- Trending Searches -->
    <div style="margin-bottom: 24px;">
      <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">热门搜索</div>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        ${mockTrendingSearches.map(term => `
          <div class="trending-item" data-query="${term}" style="padding: 6px 14px; background: var(--color-gray-100); border-radius: 16px; font-size: 13px; color: var(--text-secondary); cursor: pointer;">
            ${term}
          </div>
        `).join('')}
      </div>
    </div>
    
    <!-- Recent Searches -->
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary);">最近搜索</div>
        <div id="clear-all-recent" style="font-size: 12px; color: var(--color-primary); cursor: pointer;">清空</div>
      </div>
      ${recentSearches.length === 0 ? `
        <div style="font-size: 13px; color: var(--text-tertiary); text-align: center; padding: 20px;">暂无搜索记录</div>
      ` : `
        <div>
          ${recentSearches.map(term => `
            <div class="recent-item" data-query="${term}" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--color-gray-100); cursor: pointer;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-tertiary)">
                  <path d="M13 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9m0 16c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7z"/>
                  <path d="M12 7v5l4.25 2.52.77-1.28-3.52-2.09z"/>
                </svg>
                <span style="font-size: 14px; color: var(--text-primary);">${term}</span>
              </div>
              <div class="remove-recent" data-query="${term}" style="padding: 4px; cursor: pointer;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-tertiary)">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

function renderSearchState() {
  return `
    <!-- Filter Tabs -->
    <div class="search-filter-tabs" style="display: flex; gap: 8px; margin-bottom: 16px;">
      ${['all', 'course', 'order', 'opc'].map((filter, i) => `
        <div class="search-filter-tab ${currentFilter === filter ? 'active' : ''}" data-filter="${filter}" style="padding: 6px 14px; background: ${currentFilter === filter ? 'var(--color-primary)' : 'var(--color-gray-100)'}; border-radius: 16px; font-size: 13px; color: ${currentFilter === filter ? 'white' : 'var(--text-secondary)'}; cursor: pointer;">
          ${{ all: '全部', course: '课程', order: '需求', opc: 'OPC' }[filter]}
        </div>
      `).join('')}
    </div>
    
    <!-- Search Results -->
    <div id="search-results">
      ${renderSearchResults()}
    </div>
  `;
}

function renderSearchResults() {
  const query = searchQuery.toLowerCase();
  
  let courses = mockCourses.filter(c => c.title.toLowerCase().includes(query));
  let orders = mockOrders.filter(o => o.title.toLowerCase().includes(query) || o.category.toLowerCase().includes(query));
  let opcs = mockOpcProfiles.filter(o => o.name.toLowerCase().includes(query) || o.title.toLowerCase().includes(query));
  
  if (currentFilter === 'course') {
    orders = [];
    opcs = [];
  } else if (currentFilter === 'order') {
    courses = [];
    opcs = [];
  } else if (currentFilter === 'opc') {
    courses = [];
    orders = [];
  }
  
  if (courses.length === 0 && orders.length === 0 && opcs.length === 0) {
    return `
      <div class="empty-state" style="padding: 48px 24px;">
        <div class="empty-state-icon">${icon('search', 28)}</div>
        <div class="empty-state-title">未找到相关结果</div>
        <div class="empty-state-desc">尝试其他关键词搜索</div>
      </div>
    `;
  }
  
  return `
    ${courses.length > 0 ? courses.map(c => `
      <div class="result-course" data-id="${c.id}" style="background: var(--bg-card); border-radius: 12px; overflow: hidden; margin-bottom: 8px; box-shadow: var(--shadow-sm); cursor: pointer;">
        <div style="height: 80px; background: ${c.coverColor}; display: flex; align-items: center; justify-content: center;">${icon('book', 32)}</div>
        <div style="padding: 12px;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px;">${c.title}</div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 16px; font-weight: 600; color: var(--color-primary);">${c.price === 0 ? '免费' : '¥' + c.price}</span>
            <span style="font-size: 12px; color: var(--text-tertiary);">${icon('star-filled', 12)} ${c.rating}</span>
          </div>
        </div>
      </div>
    `).join('') : ''}
    
    ${orders.length > 0 ? orders.map(o => `
      <div class="result-order" data-id="${o.id}" style="background: var(--bg-card); border-radius: 12px; padding: 12px; margin-bottom: 8px; box-shadow: var(--shadow-sm); cursor: pointer;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
          <span style="font-size: 15px; font-weight: 600; color: var(--text-primary);">${o.title}</span>
          <span class="tag tag-secondary" style="font-size: 11px;">${o.category}</span>
        </div>
        <div style="font-size: 16px; font-weight: 600; color: var(--color-primary); margin-bottom: 4px;">${o.budget}</div>
        <div style="font-size: 12px; color: var(--text-tertiary);">${o.timeline}</div>
      </div>
    `).join('') : ''}
    
    ${opcs.length > 0 ? opcs.map(o => `
      <div class="result-opc" data-id="${o.id}" style="background: var(--bg-card); border-radius: 12px; padding: 12px; margin-bottom: 8px; box-shadow: var(--shadow-sm); display: flex; gap: 12px; cursor: pointer;">
        ${generateAvatar(o.name, 48)}
        <div style="flex: 1;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text-primary);">${o.name}</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 4px;">${o.title}</div>
          <div style="font-size: 12px; color: var(--text-tertiary);">${icon('star-filled', 12)} ${o.rating} · ${o.completedProjects}个项目</div>
        </div>
      </div>
    `).join('') : ''}
  `;
}
