/**
 * My Courses Page Module
 * Displays enrolled courses with progress tracking
 */

import { mockEnrollments } from '../js/mock-data.js';
import { navigate, formatDate } from '../js/utils.js';
import { icon } from '../js/icons.js';

let currentTab = 'ongoing';

export function render(container, params) {
  // Reset tab state
  currentTab = 'ongoing';
  
  container.innerHTML = `
    <div class="my-courses-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- Tab Bar -->
      <div class="tab-bar" style="
        display: flex;
        background: var(--bg-card);
        border-bottom: 1px solid var(--color-gray-100);
      ">
        <div class="tab-item active" data-tab="ongoing" style="
          flex: 1;
          padding: 16px;
          text-align: center;
          font-size: var(--font-size-base);
          font-weight: var(--font-weight-medium);
          color: var(--color-primary);
          border-bottom: 2px solid var(--color-primary);
          cursor: pointer;
          transition: all 0.2s ease;
        ">
          进行中
        </div>
        <div class="tab-item" data-tab="completed" style="
          flex: 1;
          padding: 16px;
          text-align: center;
          font-size: var(--font-size-base);
          font-weight: var(--font-weight-medium);
          color: var(--text-secondary);
          border-bottom: 2px solid transparent;
          cursor: pointer;
          transition: all 0.2s ease;
        ">
          已完成
        </div>
      </div>
      
      <!-- Course List -->
      <div id="course-list" class="course-list" style="padding: 16px;">
        ${renderCourseList()}
      </div>
    </div>
  `;
}

export function init(params) {
  // Tab click handlers
  const tabItems = document.querySelectorAll('.tab-item');
  tabItems.forEach(tab => {
    tab.addEventListener('click', () => {
      const tabName = tab.dataset.tab;
      switchTab(tabName);
    });
  });
  
  // Course card click handlers
  bindCourseCardHandlers();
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
  
  // Update course list
  const courseList = document.getElementById('course-list');
  if (courseList) {
    courseList.innerHTML = renderCourseList();
  }
  
  // Re-bind click handlers
  bindCourseCardHandlers();
}

function renderCourseList() {
  // Filter courses based on current tab
  const filteredCourses = mockEnrollments.filter(enrollment => {
    if (currentTab === 'ongoing') {
      return enrollment.progress < 100;
    } else {
      return enrollment.progress === 100;
    }
  });
  
  // Show empty state if no courses
  if (filteredCourses.length === 0) {
    return renderEmptyState();
  }
  
  return filteredCourses.map(enrollment => renderCourseCard(enrollment)).join('');
}

function renderEmptyState() {
  const message = currentTab === 'ongoing' 
    ? '暂无进行中的课程，去发现页看看吧！' 
    : '还没有完成任何课程，继续加油！';
  
  return `
    <div class="empty-state" style="padding: 64px 24px;">
      <div class="empty-state-icon" style="
        width: 80px;
        height: 80px;
        background: var(--color-gray-100);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 36px;
        margin: 0 auto 16px;
      ">
        ${currentTab === 'ongoing' ? icon('book', 36) : icon('graduation', 36)}
      </div>
      <div class="empty-state-title" style="
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-semibold);
        color: var(--text-primary);
        margin-bottom: 8px;
        text-align: center;
      ">
        ${currentTab === 'ongoing' ? '暂无进行中的课程' : '暂无已完成的课程'}
      </div>
      <div class="empty-state-desc" style="
        font-size: var(--font-size-base);
        color: var(--text-secondary);
        text-align: center;
      ">
        ${message}
      </div>
      ${currentTab === 'ongoing' ? `
        <button onclick="window.location.hash = '#/home'" class="btn btn-primary" style="margin-top: 20px;">
          去发现课程
        </button>
      ` : ''}
    </div>
  `;
}

function renderCourseCard(enrollment) {
  const progressColor = enrollment.progress === 100 
    ? 'var(--color-success)' 
    : enrollment.progress >= 60 
      ? 'var(--color-primary)' 
      : 'var(--color-warning)';
  
  const lastStudyText = enrollment.lastStudyAt 
    ? `最近学习：${formatDate(enrollment.lastStudyAt)}` 
    : '尚未开始学习';
  
  return `
    <div class="course-card-item" data-course-id="${enrollment.courseId}" style="
      background: var(--bg-card);
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 12px;
      box-shadow: var(--shadow-sm);
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='var(--shadow-md)'" 
       onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='var(--shadow-sm)'">
      <div style="display: flex;">
        <!-- Cover -->
        <div style="
          width: 100px;
          height: 100px;
          background: ${enrollment.coverColor};
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
        ">
          ${icon('book', 32)}
        </div>
        
        <!-- Content -->
        <div style="flex: 1; padding: 12px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="
              font-size: var(--font-size-base);
              font-weight: var(--font-weight-semibold);
              color: var(--text-primary);
              margin-bottom: 4px;
              line-height: var(--line-height-tight);
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            ">${enrollment.title}</div>
            <div style="
              font-size: var(--font-size-xs);
              color: var(--text-tertiary);
            ">${enrollment.provider}</div>
          </div>
          
          <div>
            <!-- Progress Bar -->
            <div style="
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 4px;
            ">
              <div class="progress-bar" style="flex: 1; height: 4px;">
                <div class="progress-fill" style="
                  width: ${enrollment.progress}%;
                  background: ${progressColor};
                "></div>
              </div>
              <span style="
                font-size: var(--font-size-xs);
                color: ${progressColor};
                font-weight: var(--font-weight-semibold);
                min-width: 36px;
                text-align: right;
              ">${enrollment.progress}%</span>
            </div>
            
            <!-- Meta Info -->
            <div style="
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: var(--font-size-xs);
              color: var(--text-tertiary);
            ">
              <span>已学 ${enrollment.completedLessons}/${enrollment.totalLessons} 节</span>
              <span>${lastStudyText}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function bindCourseCardHandlers() {
  const courseCards = document.querySelectorAll('.course-card-item');
  courseCards.forEach(card => {
    card.addEventListener('click', () => {
      const courseId = card.dataset.courseId;
      if (courseId) {
        // For ongoing courses with progress, go to video-player; otherwise course-detail
        const enrollment = mockEnrollments.find(e => e.courseId === parseInt(courseId));
        if (enrollment && enrollment.progress > 0 && enrollment.progress < 100) {
          navigate('video-player', { courseId: courseId, lessonId: enrollment.completedLessons });
        } else {
          navigate('course-detail', { id: courseId });
        }
      }
    });
  });
}
