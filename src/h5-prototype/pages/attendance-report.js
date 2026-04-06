/**
 * Attendance Report Page Module
 * Group buy attendance dashboard
 */

import { mockGroupBuys, mockAttendanceStats, mockPendingVerifications, mockCheckInRules } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  const groupBuyId = parseInt(params.group_buy_id) || 1;
  const groupBuy = mockGroupBuys.find(gb => gb.id === groupBuyId) || mockGroupBuys[0];
  const stats = mockAttendanceStats[groupBuyId] || { overall_rate: 0, members: [] };
  const rule = mockCheckInRules[groupBuyId] || { frequency: 'weekly', required_count: 3 };
  const pendingVerifications = mockPendingVerifications || [];

  // Check if current user is leader
  const isLeader = groupBuy.leader.id === 1; // Mock current user

  container.innerHTML = `
    <div class="attendance-report-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">

      <!-- Group Buy Info Header -->
      <div style="background: var(--bg-card); padding: 16px; margin-bottom: 8px;">
        <div style="font-size: 16px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px;">
          ${groupBuy.title}
        </div>
        <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-secondary);">
          <span>${icon('clipboard', 16, 'var(--text-secondary)')} 打卡规则：每${rule.frequency === 'weekly' ? '周' : '天'}至少 ${rule.required_count} 次</span>
        </div>
      </div>

      <!-- Overall Attendance Rate -->
      <div style="background: var(--bg-card); padding: 24px 16px; margin-bottom: 8px; text-align: center;">
        <div style="font-size: 14px; color: var(--text-secondary); margin-bottom: 16px;">整体出勤率</div>
        <div style="display: flex; justify-content: center; margin-bottom: 8px;">
          <div class="attendance-rate-circle" style="--rate: ${stats.overall_rate}%;">
            <span class="attendance-rate-value">${stats.overall_rate}%</span>
          </div>
        </div>
        <div style="font-size: 13px; color: var(--text-secondary);">
          ${stats.overall_rate >= 80 ? `${icon('check-circle', 16, 'var(--color-success)')} 达标` : `${icon('warning', 16, 'var(--color-warning)')} 需提升`}
        </div>
      </div>

      <!-- Member Attendance Table -->
      <div style="background: var(--bg-card); padding: 16px; margin-bottom: 8px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
          成员出勤详情
        </div>
        <div class="attendance-table">
          ${stats.members.map(member => renderMemberRow(member)).join('')}
        </div>
      </div>

      <!-- Pending Verifications (only for leader) -->
      ${isLeader && pendingVerifications.length > 0 ? `
        <div style="background: var(--bg-card); padding: 16px; margin-bottom: 8px;">
          <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
            ${icon('clock', 18, 'var(--color-warning)')} 待审核打卡 (${pendingVerifications.length})
          </div>
          ${pendingVerifications.map(v => renderVerificationItem(v)).join('')}
        </div>
      ` : ''}

      <!-- Action Buttons -->
      <div style="padding: 16px;">
        <button class="btn btn-secondary btn-full" id="view-my-checkins-btn" style="margin-bottom: 8px;">
          查看我的打卡记录
        </button>
      </div>

      </div>
    </div>
  `;
}

export function init(params) {
  const groupBuyId = parseInt(params.group_buy_id) || 1;

  // View my check-ins button
  const viewMyCheckinsBtn = document.getElementById('view-my-checkins-btn');
  if (viewMyCheckinsBtn) {
    viewMyCheckinsBtn.addEventListener('click', () => {
      navigate('checkin-submit', { group_buy_id: groupBuyId });
    });
  }

  // Member row click handlers
  const memberRows = document.querySelectorAll('.attendance-member-row');
  memberRows.forEach(row => {
    row.addEventListener('click', () => {
      showToast('查看成员详情');
    });
  });

  // Verification buttons
  const approveBtns = document.querySelectorAll('.verification-btn.approve');
  approveBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      showToast('已通过审核');
      btn.closest('.verification-item').remove();
    });
  });

  const rejectBtns = document.querySelectorAll('.verification-btn.reject');
  rejectBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      showToast('已拒绝');
      btn.closest('.verification-item').remove();
    });
  });
}

function renderMemberRow(member) {
  const statusConfig = {
    normal: { label: '正常', class: 'normal' },
    warning: { label: '警告', class: 'warning' },
    danger: { label: '不合格', class: 'danger' }
  };

  const config = statusConfig[member.status] || statusConfig.normal;

  return `
    <div class="attendance-row attendance-member-row" style="cursor: pointer;">
      ${generateAvatar(member.nickname, 36)}
      <div class="attendance-info">
        <div class="attendance-name">
          ${member.nickname}
          ${member.role === 'leader' ? '<span class="leader-badge">团长</span>' : ''}
        </div>
        <div class="attendance-stats">
          打卡 ${member.check_ins} 次 · 缺勤 ${member.missed} 次
        </div>
      </div>
      <div class="attendance-rate" style="color: ${member.rate >= 80 ? 'var(--color-success)' : member.rate >= 60 ? 'var(--color-warning)' : 'var(--color-error)'};">
        ${member.rate}%
      </div>
      <span class="attendance-badge ${config.class}">${config.label}</span>
    </div>
  `;
}

function renderVerificationItem(verification) {
  return `
    <div class="verification-item">
      <div class="verification-header">
        ${generateAvatar(verification.nickname, 32)}
        <div style="flex: 1;">
          <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">${verification.nickname}</div>
          <div style="font-size: 12px; color: var(--text-tertiary);">${verification.check_in_date}</div>
        </div>
      </div>
      <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px; background: var(--bg-card); padding: 8px 12px; border-radius: 6px;">
        "${verification.notes}"
      </div>
      <div class="verification-actions">
        <button class="verification-btn approve" data-id="${verification.id}">${icon('check', 14, 'currentColor')} 通过</button>
        <button class="verification-btn reject" data-id="${verification.id}">${icon('close', 14, 'currentColor')} 拒绝</button>
      </div>
    </div>
  `;
}
