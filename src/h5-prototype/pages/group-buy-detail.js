/**
 * Group Buy Detail Page Module
 * Shows full group buy information
 */

import { mockGroupBuys, mockGroupBuyMembers, mockInstructorApplications, mockPaymentStatus, mockCheckIns, mockCheckInRules, mockAttendanceStats, mockEscrowMilestones, mockUser, mockShareStats } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar, generateStarRating } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  const groupBuyId = parseInt(params.id) || 1;
  const groupBuy = mockGroupBuys.find(gb => gb.id === groupBuyId) || mockGroupBuys[0];
  const members = mockGroupBuyMembers[groupBuyId] || [];

  // Get payment status
  const paymentStatus = mockPaymentStatus[groupBuyId] || { status: 'unpaid', amount: 0, released: 0 };

  // Get check-in data for in_progress status
  const checkIns = mockCheckIns[groupBuyId] || [];
  const checkInRule = mockCheckInRules[groupBuyId];
  const attendanceStats = mockAttendanceStats[groupBuyId];

  // Check if user has checked in today
  const today = '2026-04-04'; // Mock current date
  const userCheckIns = checkIns.filter(c => c.user_id === mockUser.id);
  const todayCheckIn = userCheckIns.find(c => c.check_in_date === today);
  const hasCheckedInToday = !!todayCheckIn;

  // Calculate streak
  let streak = 0;
  const sortedDates = userCheckIns.map(c => c.check_in_date).sort((a, b) => new Date(b) - new Date(a));
  for (let i = 0; i < sortedDates.length; i++) {
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    const expectedStr = expectedDate.toISOString().split('T')[0];
    if (sortedDates.includes(expectedStr)) {
      streak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  // Get escrow milestones
  const escrowMilestones = mockEscrowMilestones[groupBuyId] || [];

  // Calculate progress percentage
  const progressPercent = Math.min((groupBuy.currentMembers / groupBuy.targetMembers) * 100, 100);

  // Calculate days until deadline
  const deadlineDate = new Date(groupBuy.deadline);
  const todayDate = new Date(today); // Using mock current date
  const daysLeft = Math.ceil((deadlineDate - todayDate) / (1000 * 60 * 60 * 24));

  // Determine next price tier
  let nextTier = null;
  for (const tier of groupBuy.priceTiers) {
    if (tier.count > groupBuy.currentMembers) {
      nextTier = tier;
      break;
    }
  }

  container.innerHTML = `
    <div class="group-buy-detail-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
      <!-- Group Info Header -->
      <div class="gb-detail-header">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
          <h1 class="gb-detail-title">${groupBuy.title}</h1>
          <div style="display: flex; gap: 8px; align-items: flex-start;">
            ${renderPaymentStatusBadge(paymentStatus.status)}
            <span class="gb-category">${groupBuy.category}</span>
          </div>
        </div>
        <p class="gb-detail-description">${groupBuy.description}</p>

        <!-- Leader Info -->
        <div class="gb-leader" style="margin-top: 12px; padding: 12px; background: var(--color-gray-100); border-radius: 8px;">
          ${generateAvatar(groupBuy.leader.nickname, 36)}
          <span class="gb-leader-name">${groupBuy.leader.nickname}</span>
          <span class="gb-badge">团长</span>
        </div>
      </div>

      <!-- Price Tier Progress -->
      <div class="gb-detail-section">
        <h2 class="gb-section-title">价格阶梯</h2>
        ${groupBuy.priceTiers.map((tier, index) => {
          const isCurrent = groupBuy.currentMembers >= tier.count || (index === 0 && groupBuy.currentMembers < tier.count);
          const isNext = nextTier && nextTier.count === tier.count;
          const isLocked = groupBuy.currentMembers < tier.count;

          return `
            <div class="gb-price-tier ${isCurrent ? 'gb-price-tier-current' : ''} ${isNext ? 'gb-price-tier-next' : ''}" data-tier-index="${index}" data-tier-price="${tier.price}" data-tier-count="${tier.count}" style="${isLocked ? 'opacity: 0.6;' : ''} cursor: pointer;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="gb-tier-count">满${tier.count}人</span>
                ${isCurrent ? `<span style="font-size: 11px; color: var(--color-success); font-weight: 500; display: flex; align-items: center; gap: 4px;">${icon('check', 11, 'var(--color-success)')} 已达成</span>` : ''}
                ${isNext ? `<span style="font-size: 11px; color: var(--color-warning);">还差${tier.count - groupBuy.currentMembers}人</span>` : ''}
              </div>
              <span class="gb-tier-price">¥${tier.price}/人</span>
            </div>
          `;
        }).join('')}

        ${nextTier ? `
          <div style="margin-top: 12px; padding: 10px; background: var(--color-warning-bg); border-radius: 8px; text-align: center;">
            <span style="font-size: 13px; color: var(--color-warning);">
              再邀 <strong>${nextTier.count - groupBuy.currentMembers}</strong> 人可解锁 <strong>¥${nextTier.price}/人</strong>
            </span>
          </div>
        ` : ''}
      </div>

      <!-- Member Progress -->
      <div class="gb-detail-section">
        <h2 class="gb-section-title">拼团进度</h2>
        <div class="gb-progress">
          <div class="gb-progress-bar">
            <div class="gb-progress-fill" style="width: ${progressPercent}%;"></div>
          </div>
          <div class="gb-progress-text">
            <span class="highlight">${groupBuy.currentMembers}/${groupBuy.targetMembers}人</span>
            ${groupBuy.currentMembers < groupBuy.targetMembers ? `(差${groupBuy.targetMembers - groupBuy.currentMembers}人成团)` : '(已成团)'}
          </div>
        </div>

        <!-- Member Avatars -->
        <div class="gb-members" style="margin-top: 12px;">
          ${members.slice(0, 6).map((member, index) => `
            <div class="gb-member-avatar" data-member-name="${member.nickname}" style="z-index: ${10 - index}; cursor: pointer;">
              ${generateAvatar(member.nickname, 28)}
            </div>
          `).join('')}
          ${members.length > 6 ? `
            <div class="gb-member-avatar" style="background: var(--color-gray-300); display: flex; align-items: center; justify-content: center; font-size: 10px; color: var(--text-secondary); z-index: 4;">
              +${members.length - 6}
            </div>
          ` : ''}
          <span class="gb-members-count">${members.length}人已加入</span>
        </div>
      </div>

      <!-- Deadline Countdown -->
      <div class="gb-detail-section">
        <h2 class="gb-section-title">截止时间</h2>
        <div style="display: flex; align-items: center; gap: 8px; padding: 12px; background: ${daysLeft <= 3 ? 'var(--color-warning-bg)' : 'var(--color-gray-100)'}; border-radius: 8px;">
          <span style="font-size: 24px;">${icon('clock', 24)}</span>
          <div>
            <div style="font-size: 14px; font-weight: 600; color: ${daysLeft <= 3 ? 'var(--color-warning)' : 'var(--text-primary)'};">
              距截止还有 ${daysLeft > 0 ? daysLeft + '天' : '已截止'}
            </div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">
              ${groupBuy.deadline}
            </div>
          </div>
        </div>
      </div>

      <!-- Skills Required -->
      <div class="gb-detail-section">
        <h2 class="gb-section-title">技能要求</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${groupBuy.skillsRequired.map(skill => `
            <span class="tag tag-primary">${skill}</span>
          `).join('')}
        </div>
      </div>

      ${renderCheckInSection(groupBuy.status, hasCheckedInToday, streak, attendanceStats, checkInRule, groupBuyId)}

      ${renderEscrowSection(groupBuy.status, paymentStatus, escrowMilestones, groupBuyId)}

      <!-- Instructor Applications (only show if status = pending_vote) -->
      ${groupBuy.status === 'pending_vote' ? `
        <div class="gb-detail-section">
          <h2 class="gb-section-title">老师申请 (${mockInstructorApplications.length})</h2>
          <div id="instructor-list">
            ${mockInstructorApplications.slice(0, 2).map(instructor => renderInstructorCard(instructor)).join('')}
          </div>
          <button id="view-all-instructors" style="width: 100%; padding: 10px; margin-top: 12px; background: transparent; border: 1px solid var(--color-gray-300); border-radius: 8px; font-size: 14px; color: var(--text-secondary); cursor: pointer;">
            查看全部老师申请 >
          </button>
        </div>
      ` : ''}

      </div>
      <!-- Bottom Action Bar -->
      <div class="gb-bottom-bar">
        ${groupBuy.status === 'recruiting' ? `
          <div style="display: flex; flex-direction: column; align-items: center; gap: 4px;">
            <button class="btn btn-secondary" id="share-btn" style="flex: 0 0 auto; min-width: 80px;">
              ${icon('share', 16)} 邀请好友
            </button>
            <span style="font-size: 11px; color: var(--text-secondary);">已邀请 ${mockShareStats.totalInvited} 人</span>
          </div>
          ${paymentStatus.status === 'unpaid' ? `
            <button class="btn btn-secondary" id="pay-now-btn" style="flex: 0 0 auto; min-width: 100px;">
              立即支付
            </button>
          ` : ''}
          <button class="btn btn-primary" id="join-btn">
            加入拼团 ¥${groupBuy.currentPrice}
          </button>
        ` : groupBuy.status === 'pending_vote' ? `
          <button class="btn btn-primary btn-full" id="vote-btn">
            去投票选老师
          </button>
        ` : groupBuy.status === 'in_progress' ? `
          <button class="btn btn-secondary" id="attendance-btn" style="flex: 0 0 auto; min-width: 100px;">
            出勤报告
          </button>
          <button class="btn btn-primary" id="enter-course-btn">
            进入课程
          </button>
        ` : `
          <button class="btn btn-primary btn-full" id="enter-course-btn">
            进入课程
          </button>
        `}
      </div>
    </div>
  `;
}

function renderPaymentStatusBadge(status) {
  const config = {
    unpaid: { label: '未支付', class: 'unpaid' },
    escrow_held: { label: '已托管', class: 'escrow_held' },
    released: { label: '已释放', class: 'released' }
  };
  const c = config[status] || config.unpaid;
  return `<span class="payment-status-badge ${c.class}">${c.label}</span>`;
}

function renderCheckInSection(status, hasCheckedInToday, streak, attendanceStats, checkInRule, groupBuyId) {
  if (status !== 'in_progress') return '';

  const rate = attendanceStats ? attendanceStats.overall_rate : 0;

  return `
    <div class="checkin-section">
      <div class="checkin-section-header">
        ${icon('checkin', 16)} 学习打卡
      </div>

      <div class="checkin-today-status ${hasCheckedInToday ? 'done' : ''}">
        <div style="font-size: 24px;">${hasCheckedInToday ? icon('check-circle', 24) : '⬜'}</div>
        <div style="flex: 1;">
          <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">
            ${hasCheckedInToday ? '今日已打卡' : '今日未打卡'}
          </div>
          <div style="font-size: 12px; color: var(--text-secondary);">
            ${icon('fire', 12)} 连续 ${streak} 天
          </div>
        </div>
        ${!hasCheckedInToday ? `
          <button class="checkin-link-btn" id="checkin-btn">去打卡</button>
        ` : ''}
      </div>

      ${checkInRule ? `
        <div class="checkin-mini-bar">
          <span>出勤率</span>
          <div class="checkin-mini-progress">
            <div class="checkin-mini-fill" style="width: ${rate}%;"></div>
          </div>
          <span>${rate}%</span>
        </div>
      ` : ''}
    </div>
  `;
}

function renderEscrowSection(status, paymentStatus, escrowMilestones, groupBuyId) {
  if (!['matched', 'in_progress'].includes(status)) return '';
  if (!paymentStatus || paymentStatus.status === 'unpaid') return '';

  const progress = escrowMilestones.length > 0
    ? (escrowMilestones.filter(m => m.status === 'approved').length / escrowMilestones.length) * 100
    : 0;

  return `
    <div class="gb-detail-section">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <h2 class="gb-section-title" style="margin-bottom: 0;">${icon('coin', 16)} 托管信息</h2>
        <span class="payment-status-badge ${paymentStatus.status}">${paymentStatus.status === 'escrow_held' ? '托管中' : '已释放'}</span>
      </div>

      <div class="escrow-card" style="padding: 12px; cursor: pointer;" id="escrow-detail-link">
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
          <span style="font-size: 13px; color: #1565C0;">托管金额</span>
          <span style="font-size: 16px; font-weight: 600; color: #1565C0;">¥${paymentStatus.amount}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
          <span style="font-size: 13px; color: #1565C0;">已释放</span>
          <span style="font-size: 16px; font-weight: 600; color: var(--color-success);">¥${paymentStatus.released}</span>
        </div>
        <div class="escrow-progress-bar" style="margin-top: 8px;">
          <div class="escrow-progress-fill" style="width: ${progress}%;"></div>
        </div>
        <div style="font-size: 11px; color: #1565C0; text-align: right; margin-top: 4px;">
          ${escrowMilestones.filter(m => m.status === 'approved').length}/${escrowMilestones.length} 里程碑
        </div>
        <div style="font-size: 12px; color: var(--color-primary); text-align: center; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--color-gray-200);">
          点击查看支付详情 >
        </div>
      </div>
    </div>
  `;
}

function renderInstructorCard(instructor) {
  const totalVotes = instructor.voteApprove + instructor.voteReject;
  const approvePercent = totalVotes > 0 ? (instructor.voteApprove / totalVotes) * 100 : 0;

  return `
    <div class="vote-card" style="margin-bottom: 12px;">
      <div class="vote-card-header">
        ${generateAvatar(instructor.name, 48)}
        <div class="vote-card-info">
          <div class="vote-card-name">${instructor.name}</div>
          <div class="vote-card-title">${instructor.title}</div>
          <div class="vote-card-rating">
            ${generateStarRating(instructor.rating, 12)}
            <span>${instructor.rating} · ${instructor.students}学员</span>
          </div>
        </div>
      </div>
      <div class="vote-card-proposal">${instructor.proposal}</div>
      <div class="vote-card-meta">
        <span class="vote-card-price">¥${instructor.price}/人</span>
        <span class="vote-card-timeline">${instructor.timeline}</span>
      </div>
      <div class="vote-bar">
        <div class="vote-bar-approve" style="width: ${approvePercent}%;"></div>
        <div class="vote-bar-reject" style="width: ${100 - approvePercent}%;"></div>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-secondary); margin-bottom: 12px;">
        <span style="color: var(--color-success); display: flex; align-items: center; gap: 4px;">${icon('check', 14, 'var(--color-success)')} ${instructor.voteApprove} 赞成</span>
        <span style="color: var(--color-error); display: flex; align-items: center; gap: 4px;">${icon('close', 14, 'var(--color-error)')} ${instructor.voteReject} 反对</span>
      </div>
      <button class="btn btn-primary btn-full vote-instructor-btn" data-id="${instructor.id}" style="height: 40px;">
        去投票
      </button>
    </div>
  `;
}

export function init(params) {
  const groupBuyId = parseInt(params.id) || 1;
  const groupBuy = mockGroupBuys.find(gb => gb.id === groupBuyId) || mockGroupBuys[0];

  // Join button handler
  const joinBtn = document.getElementById('join-btn');
  if (joinBtn) {
    joinBtn.addEventListener('click', () => {
      showToast('正在跳转到支付页面...');
      setTimeout(() => {
        navigate('payment-checkout', { group_buy_id: groupBuyId });
      }, 500);
    });
  }

  // Pay now button handler
  const payNowBtn = document.getElementById('pay-now-btn');
  if (payNowBtn) {
    payNowBtn.addEventListener('click', () => {
      navigate('payment-checkout', { group_buy_id: groupBuyId });
    });
  }

  // Attendance button handler
  const attendanceBtn = document.getElementById('attendance-btn');
  if (attendanceBtn) {
    attendanceBtn.addEventListener('click', () => {
      navigate('attendance-report', { group_buy_id: groupBuyId });
    });
  }

  // Check-in button handler
  const checkinBtn = document.getElementById('checkin-btn');
  if (checkinBtn) {
    checkinBtn.addEventListener('click', () => {
      navigate('checkin-submit', { group_buy_id: groupBuyId });
    });
  }

  // Share button handler
  const shareBtn = document.getElementById('share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      window.location.hash = '#/share-poster?type=group_buy&id=' + groupBuyId;
    });
  }

  // Vote button handler
  const voteBtn = document.getElementById('vote-btn');
  if (voteBtn) {
    voteBtn.addEventListener('click', () => {
      navigate('group-buy-vote', { id: groupBuyId });
    });
  }

  // Enter course button handler
  const enterCourseBtn = document.getElementById('enter-course-btn');
  if (enterCourseBtn) {
    enterCourseBtn.addEventListener('click', () => {
      showToast('进入课程...');
    });
  }

  // View all instructors button handler
  const viewAllBtn = document.getElementById('view-all-instructors');
  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => {
      navigate('group-buy-vote', { id: groupBuyId });
    });
  }

  // Individual vote buttons
  const voteInstructorBtns = document.querySelectorAll('.vote-instructor-btn');
  voteInstructorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const instructorId = btn.dataset.id;
      navigate('group-buy-vote', { id: groupBuyId, instructor: instructorId });
    });
  });

  // Price tier selection handlers
  const priceTiers = document.querySelectorAll('.gb-price-tier');
  priceTiers.forEach(tier => {
    tier.addEventListener('click', () => {
      // Remove selection from all tiers
      priceTiers.forEach(t => t.classList.remove('gb-price-tier-selected'));
      // Add selection to clicked tier
      tier.classList.add('gb-price-tier-selected');
      const price = tier.dataset.tierPrice;
      const count = tier.dataset.tierCount;
      showToast(`已选择 ¥${price}/人 (满${count}人)`);
    });
  });

  // Member avatar click handlers
  const memberAvatars = document.querySelectorAll('.gb-member-avatar[data-member-name]');
  memberAvatars.forEach(avatar => {
    avatar.addEventListener('click', () => {
      const memberName = avatar.dataset.memberName;
      showToast(`成员: ${memberName}`);
    });
  });

  // Escrow detail link handler
  const escrowLink = document.getElementById('escrow-detail-link');
  if (escrowLink) {
    escrowLink.addEventListener('click', () => {
      navigate('payment-history', { group_buy_id: groupBuyId });
    });
  }
}
