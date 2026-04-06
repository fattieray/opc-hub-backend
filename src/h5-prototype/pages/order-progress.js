/**
 * Order Progress Page Module
 */

import { mockOrders, mockOpcProfiles, mockEscrowMilestones, mockCheckInRules, mockUser } from '../js/mock-data.js';
import { generateAvatar, showToast, navigate } from '../js/utils.js';
import { icon } from '../js/icons.js';

// Mock milestones data
const mockMilestones = [
  { id: 1, title: '需求确认与项目启动', dueDate: '2024-01-20', status: 'approved', submittedAt: '2024-01-19', escrowRelease: 500 },
  { id: 2, title: '初步方案提交', dueDate: '2024-01-27', status: 'approved', submittedAt: '2024-01-26', escrowRelease: 1000 },
  { id: 3, title: '方案修改与完善', dueDate: '2024-02-03', status: 'submitted', submittedAt: '2024-02-02', escrowRelease: 1500 },
  { id: 4, title: '最终交付', dueDate: '2024-02-10', status: 'pending', escrowRelease: 1000 },
  { id: 5, title: '项目验收', dueDate: '2024-02-15', status: 'pending', escrowRelease: 1000 }
];

// Mock escrow data for orders
const mockOrderEscrow = {
  3: {
    total: 5000,
    released: 1500,
    attendanceThreshold: 80,
    currentAttendance: 92
  }
};

const milestoneStatusConfig = {
  pending: { label: '待提交', color: 'var(--text-tertiary)', bgColor: 'var(--color-gray-100)' },
  submitted: { label: '已提交', color: 'var(--color-secondary)', bgColor: 'var(--color-secondary-bg)' },
  approved: { label: '已通过', color: 'var(--color-success)', bgColor: 'var(--color-success-bg)' },
  rejected: { label: '需修改', color: 'var(--color-error)', bgColor: 'var(--color-error-bg)' }
};

export function render(container, params) {
  const orderId = parseInt(params.id) || 3;
  const order = mockOrders.find(o => o.id === orderId) || mockOrders[2];
  const opc = mockOpcProfiles[0]; // Assigned OPC
  const escrowData = mockOrderEscrow[orderId] || { total: 0, released: 0, attendanceThreshold: 80, currentAttendance: 0 };

  // Calculate escrow progress
  const escrowProgress = escrowData.total > 0 ? (escrowData.released / escrowData.total) * 100 : 0;

  // Calculate milestone progress
  const approvedMilestones = mockMilestones.filter(m => m.status === 'approved').length;
  const totalMilestones = mockMilestones.length;
  const milestoneProgress = (approvedMilestones / totalMilestones) * 100;

  // Check if check-in is required
  const hasCheckInRule = true; // Mock: assume check-in is active

  container.innerHTML = `
    <div class="order-progress-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
      <!-- Assignment Header -->
      <div class="card" style="margin: 16px;">
        <div style="font-size: 18px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">${order.title}</div>
        <div style="display: flex; align-items: center; gap: 12px;">
          ${generateAvatar(opc.name, 40)}
          <div style="flex: 1;">
            <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">${opc.name}</div>
            <div style="font-size: 12px; color: var(--text-secondary);">${opc.title}</div>
          </div>
          <span style="padding: 4px 10px; background: var(--color-secondary-bg); color: var(--color-secondary); font-size: 12px; border-radius: 12px; font-weight: 500;">进行中</span>
        </div>
      </div>

      <!-- Escrow Status Card -->
      <div class="escrow-card" id="escrow-card" style="margin: 0 16px 8px 16px; cursor: pointer;">
        <div class="escrow-header">
          <span class="escrow-title">${icon('coin', 16)} 托管状态</span>
          <span class="escrow-amount">¥${escrowData.released} / ¥${escrowData.total}</span>
        </div>
        <div class="escrow-progress-bar">
          <div class="escrow-progress-fill" style="width: ${escrowProgress}%;"></div>
        </div>
        <div class="escrow-progress-text">
          <span>已释放</span>
          <span>${escrowProgress.toFixed(0)}%</span>
        </div>

        <!-- Release Conditions Progress -->
        <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(21, 101, 192, 0.1);">
          <div style="font-size: 12px; color: #1565C0; margin-bottom: 8px;">释放条件进度</div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 11px; color: #1565C0; width: 50px;">里程碑</span>
              <div style="flex: 1; height: 6px; background: rgba(255, 255, 255, 0.5); border-radius: 3px; overflow: hidden;">
                <div style="height: 100%; width: ${milestoneProgress}%; background: #1565C0; border-radius: 3px;"></div>
              </div>
              <span style="font-size: 11px; color: #1565C0;">${approvedMilestones}/${totalMilestones}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 11px; color: #1565C0; width: 50px;">出勤率</span>
              <div style="flex: 1; height: 6px; background: rgba(255, 255, 255, 0.5); border-radius: 3px; overflow: hidden;">
                <div style="height: 100%; width: ${escrowData.currentAttendance}%; background: ${escrowData.currentAttendance >= escrowData.attendanceThreshold ? 'var(--color-success)' : 'var(--color-warning)'}; border-radius: 3px;"></div>
              </div>
              <span style="font-size: 11px; color: #1565C0;">${escrowData.currentAttendance}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Check-in Reminder Banner -->
      ${hasCheckInRule ? `
        <div style="margin: 0 16px 8px 16px; padding: 12px; background: var(--color-warning-bg); border-radius: 12px; display: flex; align-items: center; justify-content: space-between; cursor: pointer;" id="checkin-reminder">
          <div style="display: flex; align-items: center; gap: 10px;">
            ${icon('checkin', 20)}
            <div>
              <div style="font-size: 14px; font-weight: 500; color: var(--color-warning);">今日未打卡</div>
              <div style="font-size: 12px; color: var(--text-secondary);">点击去打卡</div>
            </div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-warning)" stroke-width="2">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </div>
      ` : ''}
      
      <!-- Milestone Timeline -->
      <div style="padding: 0 16px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 16px;">项目里程碑</div>
        
        <div class="milestone-timeline" style="position: relative; padding-left: 24px;">
          <!-- Vertical line -->
          <div style="position: absolute; left: 8px; top: 12px; bottom: 12px; width: 2px; background: var(--color-gray-200);"></div>
          
          ${mockMilestones.map((milestone, index) => renderMilestone(milestone, index)).join('')}
        </div>
      </div>
      
      </div>
      <!-- Bottom Action Bar -->
      <div style="flex-shrink: 0; background: var(--bg-card); padding: 12px 16px; box-shadow: 0 -2px 10px rgba(0,0,0,0.08); z-index: 100;">
        <button class="btn btn-primary btn-large btn-full" id="submit-milestone-btn">
          提交里程碑
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  const orderId = parseInt(params.id) || 3;

  const submitBtn = document.getElementById('submit-milestone-btn');

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      showToast('里程碑已提交');
    });
  }

  // Check-in reminder click handler
  const checkinReminder = document.getElementById('checkin-reminder');
  if (checkinReminder) {
    checkinReminder.addEventListener('click', () => {
      navigate('checkin-submit', { group_buy_id: orderId });
    });
  }

  // View deliverable buttons
  const viewBtns = document.querySelectorAll('.view-deliverable-btn');
  viewBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      showToast('正在加载交付物...');
    });
  });

  // Escrow card click handler - navigate to payment history
  const escrowCard = document.getElementById('escrow-card');
  if (escrowCard) {
    escrowCard.addEventListener('click', () => {
      navigate('payment-history');
    });
  }
}

function renderMilestone(milestone, index) {
  const config = milestoneStatusConfig[milestone.status];
  const isCurrent = milestone.status === 'submitted' || (milestone.status === 'pending' && !mockMilestones.some((m, i) => i > index && m.status !== 'pending'));
  const dotColor = milestone.status === 'approved' ? 'var(--color-success)' :
                   milestone.status === 'submitted' ? 'var(--color-secondary)' :
                   milestone.status === 'rejected' ? 'var(--color-error)' : 'var(--color-gray-300)';

  return `
    <div class="milestone-item" style="position: relative; padding-bottom: 24px; ${index === mockMilestones.length - 1 ? 'padding-bottom: 0;' : ''}">
      <!-- Dot -->
      <div style="position: absolute; left: -20px; top: 4px; width: 12px; height: 12px; border-radius: 50%; background: ${dotColor}; ${isCurrent ? 'box-shadow: 0 0 0 4px rgba(51, 151, 255, 0.2);' : ''}"></div>

      <!-- Content -->
      <div style="background: var(--bg-card); border-radius: 12px; padding: 12px; box-shadow: var(--shadow-sm); ${isCurrent ? 'border: 1px solid var(--color-secondary);' : ''}">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
          <div style="font-size: 15px; font-weight: 500; color: var(--text-primary); flex: 1;">${milestone.title}</div>
          <div style="display: flex; align-items: center; gap: 8px;">
            ${milestone.status === 'approved' && milestone.escrowRelease ? `
              <span class="escrow-release-badge">¥${milestone.escrowRelease} 已释放</span>
            ` : ''}
            <span style="padding: 2px 8px; background: ${config.bgColor}; color: ${config.color}; font-size: 11px; border-radius: 4px; font-weight: 500;">${config.label}</span>
          </div>
        </div>

        <div style="font-size: 12px; color: var(--text-tertiary);">
          截止日期：${milestone.dueDate}
        </div>

        ${milestone.status === 'submitted' ? `
          <div style="margin-top: 10px;">
            <button class="btn btn-secondary btn-small view-deliverable-btn" style="height: 28px; padding: 0 12px; font-size: 12px;">
              查看交付物
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}
