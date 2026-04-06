/**
 * Learning Hub Page Module
 * My learning progress and course recommendations
 */

import { mockEnrollments, mockCourses, mockGroupBuys, mockCheckIns } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  // Get in_progress group buys for check-in section
  const inProgressGroupBuys = mockGroupBuys.filter(gb => gb.status === 'in_progress');
  const today = '2026-04-04'; // Mock today's date
  
  // Check if user has checked in today for each group buy
  const getCheckInStatus = (groupBuyId) => {
    const checkIns = mockCheckIns[groupBuyId] || [];
    const todayCheckIn = checkIns.find(ci => ci.user_id === 1 && ci.check_in_date === today);
    return todayCheckIn ? true : false;
  };
  
  container.innerHTML = `
    <div class="learning-hub-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- Page Title -->
      <div style="
        padding: 20px 16px 16px;
        background: var(--bg-card);
      ">
        <h1 style="
          font-size: 22px;
          font-weight: 700;
          color: var(--text-primary);
        ">我的学习</h1>
      </div>
      
      <!-- Today's Check-in Section -->
      ${inProgressGroupBuys.length > 0 ? `
        <div class="today-checkin-section" style="
          background: var(--bg-card);
          margin-top: 8px;
          padding: 16px;
        ">
          <div style="
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 12px;
          ">
            <h2 style="
              font-size: 16px;
              font-weight: 600;
              color: var(--text-primary);
            ">${icon('checkin', 16)} 今日打卡</h2>
            <span style="font-size: 12px; color: var(--text-tertiary);">${today}</span>
          </div>
          
          <div class="checkin-cards" style="display: flex; flex-direction: column; gap: 10px;">
            ${inProgressGroupBuys.map(groupBuy => {
              const hasCheckedIn = getCheckInStatus(groupBuy.id);
              return `
                <div class="checkin-card" data-group-buy-id="${groupBuy.id}" style="
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  padding: 12px 14px;
                  background: ${hasCheckedIn ? 'var(--color-success-bg)' : 'var(--color-warning-bg)'};
                  border-radius: 12px;
                  border-left: 3px solid ${hasCheckedIn ? 'var(--color-success)' : 'var(--color-warning)'};
                ">
                  <div style="flex: 1;">
                    <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px;">
                      ${groupBuy.title}
                    </div>
                    <div style="font-size: 12px; color: var(--text-secondary);">
                      今日状态：${hasCheckedIn ? icon('check', 12) + ' 已打卡' : '⬜ 未打卡'}
                    </div>
                  </div>
                  <div style="display: flex; flex-direction: column; gap: 6px; align-items: flex-end;">
                    ${hasCheckedIn ? `
                      <span style="font-size: 11px; color: var(--color-success); font-weight: 500;">打卡成功</span>
                    ` : `
                      <button class="go-checkin-btn" data-group-buy-id="${groupBuy.id}" style="
                        padding: 6px 14px;
                        background: var(--color-primary);
                        color: white;
                        font-size: 12px;
                        font-weight: 500;
                        border-radius: 14px;
                        border: none;
                        cursor: pointer;
                      ">去打卡</button>
                    `}
                    <a class="attendance-link" data-group-buy-id="${groupBuy.id}" style="
                      font-size: 11px;
                      color: var(--color-primary);
                      cursor: pointer;
                      text-decoration: none;
                    ">出勤报告</a>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
      
      <!-- Learning Progress Section -->
      <div class="section" style="
        background: var(--bg-card);
        margin-top: 8px;
        padding: 16px;
      ">
        <div style="
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        ">
          <h2 style="
            font-size: 16px;
            font-weight: 600;
            color: var(--text-primary);
          ">学习进度</h2>
          <span id="view-all-courses" style="
            font-size: 12px;
            color: var(--color-primary);
            cursor: pointer;
          ">全部课程 ></span>
        </div>
        
        ${mockEnrollments.length > 0 ? `
          <!-- Enrolled Courses Horizontal Scroll -->
          <div class="enrollment-scroll" style="
            display: flex;
            gap: 12px;
            overflow-x: auto;
            padding-bottom: 4px;
            scrollbar-width: none;
          ">
            ${mockEnrollments.map(enrollment => `
              <div class="enrollment-card" data-course-id="${enrollment.courseId}" style="
                flex-shrink: 0;
                width: 200px;
                background: var(--bg-page);
                border-radius: 12px;
                padding: 12px;
                cursor: pointer;
              ">
                <div style="
                  width: 100%;
                  height: 80px;
                  border-radius: 8px;
                  background: ${enrollment.coverColor};
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  margin-bottom: 10px;
                ">${icon('book', 32)}</div>
                <h4 style="
                  font-size: 13px;
                  font-weight: 600;
                  color: var(--text-primary);
                  margin-bottom: 4px;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                ">${enrollment.title}</h4>
                <div class="progress-bar" style="margin-bottom: 6px;">
                  <div class="progress-fill" style="width: ${enrollment.progress}%;"></div>
                </div>
                <div style="
                  display: flex;
                  justify-content: space-between;
                  font-size: 11px;
                  color: var(--text-tertiary);
                ">
                  <span>${enrollment.completedLessons}/${enrollment.totalLessons}课时</span>
                  <span style="color: var(--color-primary);">${enrollment.progress}%</span>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `
          <!-- Empty State -->
          <div style="
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 32px 16px;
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
            ">${icon('book', 28)}</div>
            <p style="
              font-size: 14px;
              color: var(--text-secondary);
              margin-bottom: 16px;
            ">还没有学习中的课程</p>
            <button id="browse-courses-btn" class="btn btn-primary btn-small">
              浏览课程
            </button>
          </div>
        `}
      </div>
      
      <!-- Hot Group Buys Section -->
      <div class="section" style="
        background: var(--bg-card);
        margin-top: 8px;
        padding: 16px;
      ">
        <div style="
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        ">
          <h2 style="
            font-size: 16px;
            font-weight: 600;
            color: var(--text-primary);
          ">热门拼团</h2>
          <div style="display: flex; align-items: center; gap: 12px;">
            <button id="create-group-buy-btn" style="
              padding: 4px 12px;
              background: var(--color-primary);
              color: white;
              font-size: 11px;
              font-weight: 500;
              border-radius: 12px;
              border: none;
              cursor: pointer;
            ">发起拼团</button>
            <span id="view-all-group-buys" style="
              font-size: 12px;
              color: var(--color-primary);
              cursor: pointer;
            ">全部拼团 ></span>
          </div>
        </div>

        <!-- Group Buys Horizontal Scroll -->
        <div class="group-buy-scroll" style="
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding-bottom: 4px;
          scrollbar-width: none;
        ">
          ${mockGroupBuys.filter(gb => gb.status === 'recruiting').map(groupBuy => {
            const progressPercent = Math.min((groupBuy.currentMembers / groupBuy.targetMembers) * 100, 100);
            return `
              <div class="group-buy-mini-card" data-group-buy-id="${groupBuy.id}" style="
                flex-shrink: 0;
                width: 180px;
                background: linear-gradient(135deg, var(--color-primary-bg) 0%, #fff 100%);
                border-radius: 12px;
                padding: 12px;
                cursor: pointer;
                border: 1px solid var(--color-primary-bg);
              ">
                <h4 style="
                  font-size: 13px;
                  font-weight: 600;
                  color: var(--text-primary);
                  margin-bottom: 6px;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                ">${groupBuy.title}</h4>
                <div style="
                  font-size: 11px;
                  color: var(--text-secondary);
                  margin-bottom: 8px;
                ">${groupBuy.category}</div>

                <div style="margin-bottom: 8px;">
                  <div style="
                    width: 100%;
                    height: 6px;
                    background: var(--color-gray-200);
                    border-radius: 3px;
                    overflow: hidden;
                  ">
                    <div style="
                      width: ${progressPercent}%;
                      height: 100%;
                      background: var(--gradient-primary);
                      border-radius: 3px;
                    "></div>
                  </div>
                  <div style="
                    font-size: 11px;
                    color: var(--text-secondary);
                    margin-top: 4px;
                  ">
                    ${groupBuy.currentMembers}/${groupBuy.targetMembers}人
                  </div>
                </div>

                <div style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                ">
                  <span style="
                    font-size: 15px;
                    font-weight: 700;
                    color: var(--color-primary);
                  ">¥${groupBuy.currentPrice}</span>
                  <button class="gb-quick-join-btn" data-group-buy-id="${groupBuy.id}" style="
                    padding: 4px 10px;
                    background: var(--color-primary);
                    color: white;
                    font-size: 11px;
                    border-radius: 10px;
                    border: none;
                    cursor: pointer;
                  ">加入</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions" style="
        display: flex;
        gap: 12px;
        padding: 16px;
      ">
        <div class="action-btn" id="action-assessment" style="
          flex: 1;
          padding: 14px 16px;
          background: linear-gradient(135deg, #FF4059 0%, #FF667A 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
        ">
          ${icon('target', 18)}
          <span style="
            font-size: 14px;
            font-weight: 600;
            color: white;
          ">职业测评</span>
        </div>
        <div class="action-btn" id="action-mycourses" style="
          flex: 1;
          padding: 14px 16px;
          background: linear-gradient(135deg, #3397FF 0%, #66B3FF 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
        ">
          ${icon('book', 18)}
          <span style="
            font-size: 14px;
            font-weight: 600;
            color: white;
          ">我的课程</span>
        </div>
      </div>
      
      <!-- Recommended Courses Section -->
      <div class="section" style="
        background: var(--bg-card);
        padding: 16px;
      ">
        <h2 style="
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
        ">推荐课程</h2>
        
        <div class="recommended-grid" style="
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        ">
          ${mockCourses.slice(0, 4).map(course => `
            <div class="course-card" data-course-id="${course.id}" style="cursor: pointer;">
              <div class="course-card-cover" style="padding-top: 60%;">
                <div class="course-card-cover-placeholder" style="background: ${course.coverColor};">
                  ${icon('book', 32)}
                </div>
              </div>
              <div class="course-card-content">
                <div class="course-card-title" style="font-size: 12px; line-height: 1.3;">
                  ${course.title}
                </div>
                <div class="course-card-footer" style="margin-top: 6px;">
                  <div class="course-card-price ${course.price === 0 ? 'free' : ''}" style="font-size: 13px;">
                    ${course.price === 0 ? '免费' : `¥${course.price}`}
                  </div>
                  <div style="font-size: 10px; color: var(--color-accent);">
                    ${icon('star-filled', 10)} ${course.rating}
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- Bottom Spacer -->
      <div style="height: 24px;"></div>
    </div>
  `;
}

export function init(params) {
  // Check-in button handlers
  const checkinButtons = document.querySelectorAll('.go-checkin-btn');
  checkinButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const groupBuyId = btn.dataset.groupBuyId;
      navigate('checkin-submit', { group_buy_id: groupBuyId });
    });
  });
  
  // Attendance report link handlers
  const attendanceLinks = document.querySelectorAll('.attendance-link');
  attendanceLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.stopPropagation();
      const groupBuyId = link.dataset.groupBuyId;
      navigate('attendance-report', { group_buy_id: groupBuyId });
    });
  });
  
  // Enrollment card click handlers
  const enrollmentCards = document.querySelectorAll('.enrollment-card');
  enrollmentCards.forEach(card => {
    card.addEventListener('click', () => {
      const courseId = card.dataset.courseId;
      navigate('course-detail', { id: courseId });
    });
  });
  
  // Course card click handlers
  const courseCards = document.querySelectorAll('.course-card');
  courseCards.forEach(card => {
    card.addEventListener('click', () => {
      const courseId = card.dataset.courseId;
      navigate('course-detail', { id: courseId });
    });
  });
  
  // View all courses link
  const viewAllLink = document.getElementById('view-all-courses');
  if (viewAllLink) {
    viewAllLink.addEventListener('click', () => {
      navigate('my-courses');
    });
  }
  
  // Browse courses button (empty state)
  const browseBtn = document.getElementById('browse-courses-btn');
  if (browseBtn) {
    browseBtn.addEventListener('click', () => {
      navigate('home');
    });
  }
  
  // Quick action - Assessment
  const assessmentBtn = document.getElementById('action-assessment');
  if (assessmentBtn) {
    assessmentBtn.addEventListener('click', () => {
      navigate('assessment-entry');
    });
  }
  
  // Quick action - My Courses
  const myCoursesBtn = document.getElementById('action-mycourses');
  if (myCoursesBtn) {
    myCoursesBtn.addEventListener('click', () => {
      navigate('my-courses');
    });
  }

  // Create group buy button
  const createGroupBuyBtn = document.getElementById('create-group-buy-btn');
  if (createGroupBuyBtn) {
    createGroupBuyBtn.addEventListener('click', () => {
      navigate('group-buy-create');
    });
  }

  // View all group buys link
  const viewAllGroupBuys = document.getElementById('view-all-group-buys');
  if (viewAllGroupBuys) {
    viewAllGroupBuys.addEventListener('click', () => {
      navigate('order-hall', { tab: 'group-buy' });
    });
  }

  // Group buy mini card click handlers
  const groupBuyCards = document.querySelectorAll('.group-buy-mini-card');
  groupBuyCards.forEach(card => {
    card.addEventListener('click', () => {
      const groupBuyId = card.dataset.groupBuyId;
      navigate('group-buy-detail', { id: groupBuyId });
    });
  });

  // Quick join button handlers (stop propagation to prevent card click)
  const quickJoinBtns = document.querySelectorAll('.gb-quick-join-btn');
  quickJoinBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const groupBuyId = btn.dataset.groupBuyId;
      showToast('正在加入拼团...');
      setTimeout(() => {
        navigate('group-buy-detail', { id: groupBuyId, action: 'join' });
      }, 500);
    });
  });
}
