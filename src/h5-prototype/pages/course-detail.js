/**
 * Course Detail Page Module
 * Displays course information with tabs for overview, curriculum, and reviews
 */

import { mockCourses, mockEnrollments } from '../js/mock-data.js';
import { navigate, getQueryParams, showToast, generateStarRating, formatNumber } from '../js/utils.js';
import { icon } from '../js/icons.js';

let currentTab = 'overview';
let course = null;
let isEnrolled = false;
let isBookmarked = false;

export function render(container, params) {
  // Get course ID from params
  const { id } = params;
  
  // Find course
  course = mockCourses.find(c => c.id === parseInt(id));
  
  if (!course) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 64px 24px;">
        <div class="empty-state-icon">${icon('book', 28)}</div>
        <div class="empty-state-title">课程未找到</div>
        <div class="empty-state-desc">该课程不存在或已被删除</div>
        <button onclick="window.history.back()" class="btn btn-primary" style="margin-top: 20px;">
          返回
        </button>
      </div>
    `;
    return;
  }
  
  // Check if user is enrolled
  isEnrolled = mockEnrollments.some(e => e.courseId === course.id);
  
  // Reset tab state
  currentTab = 'overview';
  
  container.innerHTML = `
    <div class="course-detail-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
      <!-- Cover Area -->
      <div class="cover-area" style="
        position: relative;
        width: 100%;
        height: 280px;
        background: ${course.coverColor};
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <!-- Share Button (Top Right) -->
        <button id="share-btn" style="
          position: absolute;
          top: 16px;
          right: 16px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.9);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          z-index: 10;
        ">${icon('share', 16)}</button>
        <div style="
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 24px 16px 16px;
          background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%);
        ">
          <h1 style="
            font-size: var(--font-size-xl);
            font-weight: var(--font-weight-bold);
            color: white;
            margin-bottom: 8px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ">${course.title}</h1>
          <div style="
            display: flex;
            align-items: center;
            gap: 12px;
            color: rgba(255,255,255,0.9);
            font-size: var(--font-size-sm);
          ">
            <span id="provider-link" style="cursor: pointer; text-decoration: underline;">${course.provider}</span>
            <span>•</span>
            <span>${course.lessons.length}节课</span>
          </div>
        </div>
        <div style="font-size: 64px; opacity: 0.3;">${icon('book', 64)}</div>
      </div>
      
      <!-- Course Info -->
      <div class="course-info" style="
        background: var(--bg-card);
        padding: 16px;
        margin-bottom: 8px;
      ">
        <div style="
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        ">
          <div style="display: flex; align-items: center; gap: 8px;">
            ${generateStarRating(course.rating)}
            <span style="
              font-size: var(--font-size-sm);
              color: var(--color-accent);
              font-weight: var(--font-weight-semibold);
            ">${course.rating}</span>
          </div>
          <div style="
            font-size: var(--font-size-sm);
            color: var(--text-secondary);
          ">
            ${formatNumber(course.enrollmentCount)}人已报名
          </div>
        </div>
        
        <div style="
          display: flex;
          align-items: center;
          justify-content: space-between;
        ">
          <div style="
            font-size: var(--font-size-2xl);
            font-weight: var(--font-weight-bold);
            color: ${course.price === 0 ? 'var(--color-success)' : 'var(--color-primary)'};
          ">
            ${course.price === 0 ? '免费' : `¥${course.price}`}
          </div>
          ${course.originalPrice > course.price ? `
            <div style="
              font-size: var(--font-size-base);
              color: var(--text-tertiary);
              text-decoration: line-through;
              margin-left: 8px;
            ">¥${course.originalPrice}</div>
          ` : ''}
        </div>
      </div>
      
      <!-- Tab Navigation -->
      <div class="tab-navigation" style="
        display: flex;
        background: var(--bg-card);
        border-bottom: 1px solid var(--color-gray-100);
        position: sticky;
        top: 0;
        z-index: 10;
      ">
        <div class="tab-item active" data-tab="overview" style="
          flex: 1;
          padding: 14px;
          text-align: center;
          font-size: var(--font-size-base);
          font-weight: var(--font-weight-medium);
          color: var(--color-primary);
          border-bottom: 2px solid var(--color-primary);
          cursor: pointer;
        ">简介</div>
        <div class="tab-item" data-tab="curriculum" style="
          flex: 1;
          padding: 14px;
          text-align: center;
          font-size: var(--font-size-base);
          font-weight: var(--font-weight-medium);
          color: var(--text-secondary);
          border-bottom: 2px solid transparent;
          cursor: pointer;
        ">目录</div>
        <div class="tab-item" data-tab="reviews" style="
          flex: 1;
          padding: 14px;
          text-align: center;
          font-size: var(--font-size-base);
          font-weight: var(--font-weight-medium);
          color: var(--text-secondary);
          border-bottom: 2px solid transparent;
          cursor: pointer;
        ">评价</div>
      </div>
      
      <!-- Tab Content -->
      <div id="tab-content" class="tab-content" style="background: var(--bg-card); min-height: 300px;">
        ${renderTabContent()}
      </div>
      
      </div>
      <!-- Bottom Bar -->
      <div class="bottom-bar" style="
        flex-shrink: 0;
        background: var(--bg-card);
        padding: 12px 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
        z-index: 100;
      ">
        <!-- Bookmark Button -->
        <button id="bookmark-btn" style="
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--color-gray-100);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
        ">${icon('heart', 20)}</button>
        
        <!-- Group Buy Button -->
        <button id="group-buy-btn" style="
          padding: 12px 16px;
          background: var(--color-secondary);
          color: white;
          font-size: 14px;
          font-weight: 500;
          border-radius: 22px;
          border: none;
          cursor: pointer;
          white-space: nowrap;
        ">加入拼团</button>
        
        <div style="flex: 1; text-align: right;">
          <div style="
            font-size: var(--font-size-xl);
            font-weight: var(--font-weight-bold);
            color: ${course.price === 0 ? 'var(--color-success)' : 'var(--color-primary)'};
          ">
            ${course.price === 0 ? '免费' : `¥${course.price}`}
          </div>
        </div>
        <button id="enroll-btn" class="btn btn-primary" style="min-width: 100px;">
          ${isEnrolled ? '继续学习' : '立即报名'}
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  const courseId = parseInt(params.id) || 1;
  
  // Tab click handlers
  const tabItems = document.querySelectorAll('.tab-item');
  tabItems.forEach(tab => {
    tab.addEventListener('click', () => {
      const tabName = tab.dataset.tab;
      switchTab(tabName);
    });
  });
  
  // Enroll/Continue button handler
  const enrollBtn = document.getElementById('enroll-btn');
  if (enrollBtn) {
    enrollBtn.addEventListener('click', handleEnrollClick);
  }
  
  // Share button handler
  const shareBtn = document.getElementById('share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      window.location.hash = '#/share-poster?type=course&id=' + courseId;
    });
  }
  
  // Bind lesson item handlers
  bindLessonHandlers();
  
  // Bookmark button handler
  const bookmarkBtn = document.getElementById('bookmark-btn');
  if (bookmarkBtn) {
    bookmarkBtn.addEventListener('click', () => {
      isBookmarked = !isBookmarked;
      if (isBookmarked) {
        bookmarkBtn.innerHTML = icon('heart-filled', 20, '#FF4059');
        showToast('已收藏课程');
      } else {
        bookmarkBtn.innerHTML = icon('heart', 20);
        showToast('已取消收藏');
      }
    });
  }
  
  // Group buy button handler
  const groupBuyBtn = document.getElementById('group-buy-btn');
  if (groupBuyBtn) {
    groupBuyBtn.addEventListener('click', () => {
      navigate('group-buy-create', { courseId: courseId });
    });
  }
  
  // Provider link handler
  const providerLink = document.getElementById('provider-link');
  if (providerLink) {
    providerLink.addEventListener('click', () => {
      showToast(`查看 ${course ? course.provider : '机构'} 信息`);
    });
  }
}

function switchTab(tabName) {
  currentTab = tabName;
  
  // Update tab styles
  const tabItems = document.querySelectorAll('.tab-item');
  tabItems.forEach(tab => {
    if (tab.dataset.tab === tabName) {
      tab.style.color = 'var(--color-primary)';
      tab.style.borderBottomColor = 'var(--color-primary)';
      tab.classList.add('active');
    } else {
      tab.style.color = 'var(--text-secondary)';
      tab.style.borderBottomColor = 'transparent';
      tab.classList.remove('active');
    }
  });
  
  // Update tab content
  const tabContent = document.getElementById('tab-content');
  if (tabContent) {
    tabContent.innerHTML = renderTabContent();
  }
  
  // Re-bind lesson handlers if on curriculum tab
  if (tabName === 'curriculum') {
    bindLessonHandlers();
  }
}

function renderTabContent() {
  switch (currentTab) {
    case 'overview':
      return renderOverviewTab();
    case 'curriculum':
      return renderCurriculumTab();
    case 'reviews':
      return renderReviewsTab();
    default:
      return renderOverviewTab();
  }
}

function renderOverviewTab() {
  return `
    <div class="overview-tab" style="padding: 16px;">
      <h3 style="
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-semibold);
        color: var(--text-primary);
        margin-bottom: 12px;
      ">课程介绍</h3>
      <p style="
        font-size: var(--font-size-base);
        color: var(--text-secondary);
        line-height: var(--line-height-relaxed);
        margin-bottom: 24px;
      ">${course.description}</p>
      
      <h3 style="
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-semibold);
        color: var(--text-primary);
        margin-bottom: 12px;
      ">你将学到</h3>
      <div style="display: flex; flex-direction: column; gap: 10px;">
        ${course.lessons.map((lesson, index) => `
          <div style="
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px;
            background: var(--color-gray-100);
            border-radius: 8px;
          ">
            <div style="
              width: 24px;
              height: 24px;
              border-radius: 50%;
              background: var(--color-primary-bg);
              color: var(--color-primary);
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 12px;
              font-weight: var(--font-weight-semibold);
              flex-shrink: 0;
            ">${index + 1}</div>
            <span style="
              font-size: var(--font-size-base);
              color: var(--text-primary);
            ">${lesson.title}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderCurriculumTab() {
  return `
    <div class="curriculum-tab" style="padding: 16px;">
      <div style="
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
      ">
        <h3 style="
          font-size: var(--font-size-lg);
          font-weight: var(--font-weight-semibold);
          color: var(--text-primary);
        ">课程目录</h3>
        <span style="
          font-size: var(--font-size-sm);
          color: var(--text-secondary);
        ">共 ${course.lessons.length} 节课</span>
      </div>
      
      <div class="lesson-list" style="display: flex; flex-direction: column; gap: 8px;">
        ${course.lessons.map((lesson, index) => {
          const isLocked = !isEnrolled && index > 0;
          const isFirst = index === 0;
          
          return `
            <div class="lesson-item" data-lesson-index="${index}" style="
              display: flex;
              align-items: center;
              gap: 12px;
              padding: 14px;
              background: var(--color-gray-100);
              border-radius: 10px;
              cursor: ${isLocked ? 'not-allowed' : 'pointer'};
              opacity: ${isLocked ? 0.6 : 1};
              transition: all 0.2s ease;
            " ${!isLocked ? `onmouseover="this.style.background='var(--color-primary-bg)'" onmouseout="this.style.background='var(--color-gray-100)'"` : ''}>
              <div style="
                width: 32px;
                height: 32px;
                border-radius: 50%;
                background: ${isFirst || isEnrolled ? 'var(--color-primary)' : 'var(--color-gray-300)'};
                color: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: var(--font-weight-semibold);
                flex-shrink: 0;
              ">
                ${isLocked ? icon('lock', 12) : (isFirst || isEnrolled ? '▶' : (index + 1))}
              </div>
              <div style="flex: 1; min-width: 0;">
                <div style="
                  font-size: var(--font-size-base);
                  font-weight: var(--font-weight-medium);
                  color: var(--text-primary);
                  margin-bottom: 2px;
                ">${lesson.title}</div>
                <div style="
                  font-size: var(--font-size-xs);
                  color: var(--text-tertiary);
                  display: flex;
                  align-items: center;
                  gap: 4px;
                ">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                  </svg>
                  ${lesson.duration}
                </div>
              </div>
              ${isLocked ? `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text-tertiary)">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderReviewsTab() {
  // Mock reviews
  const reviews = [
    {
      name: '李明',
      avatar: '',
      rating: 5,
      content: '课程内容非常实用，老师讲解清晰，案例丰富，学到了很多实用的SEO技巧！',
      date: '2024-01-10'
    },
    {
      name: '王芳',
      avatar: '',
      rating: 4,
      content: '整体不错，就是有些章节节奏稍快，需要反复观看才能理解。',
      date: '2024-01-08'
    },
    {
      name: '张伟',
      avatar: '',
      rating: 5,
      content: '非常系统的课程，从基础到进阶都有涵盖，推荐给所有想学习SEO的朋友！',
      date: '2024-01-05'
    }
  ];
  
  return `
    <div class="reviews-tab" style="padding: 16px;">
      <div style="
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        background: var(--color-gray-100);
        border-radius: 12px;
        margin-bottom: 16px;
      ">
        <div style="
          font-size: 36px;
          font-weight: var(--font-weight-bold);
          color: var(--color-primary);
        ">${course.rating}</div>
        <div>
          <div style="margin-bottom: 4px;">${generateStarRating(course.rating, 16)}</div>
          <div style="
            font-size: var(--font-size-sm);
            color: var(--text-secondary);
          ">基于 ${formatNumber(course.enrollmentCount)} 个评价</div>
        </div>
      </div>
      
      <div class="review-list" style="display: flex; flex-direction: column; gap: 16px;">
        ${reviews.map(review => `
          <div class="review-item" style="
            padding: 16px;
            background: var(--color-gray-100);
            border-radius: 12px;
          ">
            <div style="
              display: flex;
              align-items: center;
              gap: 10px;
              margin-bottom: 10px;
            ">
              <div style="
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: var(--color-primary);
                color: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                font-weight: var(--font-weight-semibold);
              ">${review.name.charAt(0)}</div>
              <div>
                <div style="
                  font-size: var(--font-size-base);
                  font-weight: var(--font-weight-medium);
                  color: var(--text-primary);
                ">${review.name}</div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  ${generateStarRating(review.rating, 12)}
                  <span style="
                    font-size: var(--font-size-xs);
                    color: var(--text-tertiary);
                  ">${review.date}</span>
                </div>
              </div>
            </div>
            <p style="
              font-size: var(--font-size-base);
              color: var(--text-secondary);
              line-height: var(--line-height-normal);
            ">${review.content}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function bindLessonHandlers() {
  const lessonItems = document.querySelectorAll('.lesson-item');
  lessonItems.forEach(item => {
    item.addEventListener('click', () => {
      const lessonIndex = parseInt(item.dataset.lessonIndex);
      const isLocked = item.style.cursor === 'not-allowed';
      
      if (!isLocked) {
        navigate('video-player', { 
          courseId: course.id, 
          lessonId: lessonIndex 
        });
      }
    });
  });
}

function handleEnrollClick() {
  if (isEnrolled) {
    // Continue learning - go to first incomplete lesson or first lesson
    navigate('video-player', { 
      courseId: course.id, 
      lessonId: 0 
    });
  } else {
    // Enroll in course
    showToast('报名成功！');
    
    // Update button state
    const enrollBtn = document.getElementById('enroll-btn');
    if (enrollBtn) {
      enrollBtn.textContent = '继续学习';
    }
    
    // Update enrollment status
    isEnrolled = true;
    
    // Refresh curriculum tab if active
    if (currentTab === 'curriculum') {
      const tabContent = document.getElementById('tab-content');
      if (tabContent) {
        tabContent.innerHTML = renderCurriculumTab();
        bindLessonHandlers();
      }
    }
  }
}
