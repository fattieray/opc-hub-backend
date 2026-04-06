/**
 * Check-in Submit Page Module
 * Daily study check-in submission
 */

import { mockCheckIns, mockCheckInRules, mockUser } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  const groupBuyId = parseInt(params.group_buy_id) || 1;
  const checkIns = mockCheckIns[groupBuyId] || [];
  const rule = mockCheckInRules[groupBuyId] || { frequency: 'weekly', required_count: 3 };

  // Get user's check-ins
  const userCheckIns = checkIns.filter(c => c.user_id === mockUser.id);

  // Check if already checked in today
  const today = '2026-04-04'; // Mock current date
  const todayCheckIn = userCheckIns.find(c => c.check_in_date === today);
  const hasCheckedInToday = !!todayCheckIn;

  // Calculate streak (consecutive days)
  let streak = 0;
  const sortedDates = userCheckIns
    .map(c => c.check_in_date)
    .sort((a, b) => new Date(b) - new Date(a));

  for (let i = 0; i < sortedDates.length; i++) {
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    const expectedStr = expectedDate.toISOString().split('T')[0];

    if (sortedDates.includes(expectedStr)) {
      streak++;
    } else if (i === 0) {
      // Today not checked in, check yesterday
      continue;
    } else {
      break;
    }
  }

  // Generate calendar data for last 30 days
  const calendarDays = generateCalendarData(userCheckIns, today);

  container.innerHTML = `
    <div class="checkin-submit-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden; padding: 16px;">

      <!-- Today's Status Card -->
      <div class="checkin-status-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div style="font-size: 14px; font-weight: 600; color: var(--text-primary);">今日打卡状态</div>
          ${hasCheckedInToday ? `
            <span style="display: flex; align-items: center; gap: 4px; color: var(--color-success); font-size: 14px; font-weight: 500;">
              ${icon('check-circle', 16, 'var(--color-success)')} 已完成
            </span>
          ` : `
            <span style="display: flex; align-items: center; gap: 4px; color: var(--text-tertiary); font-size: 14px;">
              ${icon('check', 16, 'var(--text-tertiary)')} 未打卡
            </span>
          `}
        </div>

        <!-- Streak Display -->
        <div class="checkin-streak">
          ${icon('fire', 20, 'var(--color-warning)')} 连续打卡 <span style="color: var(--color-primary);">${streak}</span> 天
        </div>
      </div>

      <!-- Study Log Input -->
      <div style="background: var(--bg-card); border-radius: 12px; padding: 16px; margin-top: 8px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
          ${icon('checkin', 18, 'var(--color-primary)')} 学习日志
        </div>
        <textarea
          id="checkin-notes"
          class="textarea-field"
          placeholder="今天学了什么？记录你的学习内容..."
          style="min-height: 100px;"
          ${hasCheckedInToday ? 'disabled' : ''}
        >${todayCheckIn ? todayCheckIn.notes : ''}</textarea>
      </div>

      <!-- Photo Upload Area -->
      <div style="background: var(--bg-card); border-radius: 12px; padding: 16px; margin-top: 8px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
          ${icon('clipboard', 18, 'var(--color-primary)')} 学习证明（选填）
        </div>
        <div class="checkin-upload-area" id="upload-area">
          <div class="checkin-upload-icon">${icon('clipboard', 32, 'var(--text-tertiary)')}</div>
          <div class="checkin-upload-text">点击上传学习截图或照片</div>
        </div>
      </div>

      <!-- Calendar Heatmap -->
      <div style="background: var(--bg-card); border-radius: 12px; padding: 16px; margin-top: 8px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px;">
          ${icon('clock', 18, 'var(--color-primary)')} 打卡日历（近30天）
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 10px; color: var(--text-tertiary); margin-bottom: 8px;">
          <span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span>
        </div>
        <div class="checkin-calendar">
          ${calendarDays.map(day => `
            <div class="checkin-day ${day.status}" title="${day.date}"></div>
          `).join('')}
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 12px; margin-top: 12px; font-size: 11px; color: var(--text-secondary);">
          <span style="display: flex; align-items: center; gap: 4px;">
            <span style="width: 10px; height: 10px; background: var(--color-success); border-radius: 2px;"></span> 已打卡
          </span>
          <span style="display: flex; align-items: center; gap: 4px;">
            <span style="width: 10px; height: 10px; background: var(--color-gray-300); border-radius: 2px;"></span> 未打卡
          </span>
        </div>
      </div>

      <!-- Check-in Rule Reminder -->
      <div style="background: var(--color-warning-bg); border-radius: 12px; padding: 16px; margin-top: 8px;">
        <div style="font-size: 13px; color: var(--color-warning); line-height: 1.6;">
          ${icon('warning', 16, 'var(--color-warning)')} 打卡规则：每${rule.frequency === 'weekly' ? '周' : '天'}至少打卡 ${rule.required_count} 次
        </div>
      </div>

      </div>
      <!-- Bottom Action Bar -->
      <div style="flex-shrink: 0; background: var(--bg-card); padding: 12px 16px; box-shadow: 0 -2px 10px rgba(0,0,0,0.08); z-index: 100;">
        <button class="btn btn-primary btn-large btn-full" id="submit-checkin-btn" ${hasCheckedInToday ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}>
          ${hasCheckedInToday ? '今日已打卡' : '提交打卡'}
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  const groupBuyId = parseInt(params.group_buy_id) || 1;

  // Submit button handler
  const submitBtn = document.getElementById('submit-checkin-btn');
  if (submitBtn && !submitBtn.disabled) {
    submitBtn.addEventListener('click', () => {
      const notes = document.getElementById('checkin-notes').value.trim();

      if (!notes) {
        showToast('请填写学习内容');
        return;
      }

      showToast('打卡成功！继续保持！');
      setTimeout(() => {
        navigate('group-buy-detail', { id: groupBuyId });
      }, 1000);
    });
  }

  // Upload area handler (mock)
  const uploadArea = document.getElementById('upload-area');
  if (uploadArea) {
    uploadArea.addEventListener('click', () => {
      showToast('图片上传功能开发中');
    });
  }
}

/**
 * Generate calendar data for the last 30 days
 */
function generateCalendarData(userCheckIns, todayStr) {
  const days = [];
  const today = new Date(todayStr);
  const checkedDates = new Set(userCheckIns.map(c => c.check_in_date));

  // Start from 29 days ago
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - 29);

  // Adjust to start from Monday
  const dayOfWeek = startDate.getDay();
  const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  startDate.setDate(startDate.getDate() - diff);

  // Generate days
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + 6); // Add a few extra days to fill the grid

  const current = new Date(startDate);
  while (current <= endDate || days.length % 7 !== 0) {
    const dateStr = current.toISOString().split('T')[0];
    const isToday = dateStr === todayStr;
    const isFuture = current > today;

    let status = 'future';
    if (!isFuture) {
      status = checkedDates.has(dateStr) ? 'checked' : 'missed';
    }
    if (isToday) {
      status = 'today ' + status;
    }

    days.push({
      date: dateStr,
      status: status.trim()
    });

    current.setDate(current.getDate() + 1);

    // Safety limit
    if (days.length > 42) break;
  }

  return days;
}
