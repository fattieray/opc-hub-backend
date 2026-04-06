/**
 * Invite Landing Page Module
 * Shows when someone scans a shared QR code
 * Route: #/invite-landing?type=X&id=X&ref=X
 */

import { mockGroupBuys, mockCourses, mockUser } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar, generateStarRating } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  const type = params.type || 'profile';
  const id = parseInt(params.id) || 1;
  const ref = params.ref || 'unknown';

  // Get inviter info (using mockUser as the inviter for demo)
  const inviter = mockUser;

  // Get content data based on type
  let contentData = null;
  if (type === 'group_buy') {
    contentData = mockGroupBuys.find(gb => gb.id === id) || mockGroupBuys[0];
  } else if (type === 'course') {
    contentData = mockCourses.find(c => c.id === id) || mockCourses[0];
  }

  container.innerHTML = `
    <div class="invite-landing-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
        
        <!-- Top Section - Inviter Banner -->
        <div class="invite-banner">
          <div class="inviter-info">
            ${generateAvatar(inviter.nickname, 56)}
            <div class="inviter-details">
              <div class="inviter-name">${inviter.nickname} 邀请你加入</div>
              <div class="invite-attribution">通过好友邀请加入</div>
            </div>
          </div>
        </div>

        <!-- Middle Section - Content Card -->
        <div style="padding: 16px;">
          ${renderContentCard(type, contentData)}
          
          <!-- Benefits Section -->
          <div class="invite-benefits">
            <div class="invite-benefit-item">
              <span class="invite-benefit-check">${icon('check', 14)}</span>
              <span>拼团价更低</span>
            </div>
            <div class="invite-benefit-item">
              <span class="invite-benefit-check">${icon('check', 14)}</span>
              <span>一起学更有动力</span>
            </div>
            <div class="invite-benefit-item">
              <span class="invite-benefit-check">${icon('check', 14)}</span>
              <span>平台资金托管保障</span>
            </div>
          </div>
        </div>

      </div>

      <!-- Bottom Section - CTA Area -->
      <div class="invite-cta">
        <button class="invite-cta-btn" id="join-btn">
          立即加入
        </button>
        <div class="invite-social-proof">
          已有 2,486 人通过邀请加入OPC
        </div>
        <div class="invite-login-link" id="login-link">
          已有账号？直接登录
        </div>
        
        <!-- Trust Signals Footer -->
        <div class="invite-trust-badges">
          <div class="trust-badge">
            ${icon('lock', 14)}
            <span>资金安全</span>
          </div>
          <div class="trust-badge">
            ${icon('check-circle', 14)}
            <span>正规平台</span>
          </div>
          <div class="trust-badge">
            ${icon('users', 14)}
            <span>10万+用户</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderContentCard(type, data) {
  if (type === 'group_buy') {
    return renderGroupBuyCard(data);
  } else if (type === 'course') {
    return renderCourseCard(data);
  } else {
    return renderProfileCard();
  }
}

function renderGroupBuyCard(groupBuy) {
  const progressPercent = Math.min((groupBuy.currentMembers / groupBuy.targetMembers) * 100, 100);
  const membersNeeded = groupBuy.targetMembers - groupBuy.currentMembers;
  const deadlineDate = new Date(groupBuy.deadline);
  const today = new Date('2026-04-04');
  const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

  return `
    <div class="invite-content-card">
      <div class="invite-card-header" style="background: linear-gradient(135deg, var(--color-primary) 0%, #FF8A65 100%);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
          <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center;">${icon('users', 20)}</div>
          <span style="font-size: 14px; opacity: 0.9;">拼团学习</span>
        </div>
        <h2 style="font-size: 18px; font-weight: 700; line-height: 1.4;">${groupBuy.title}</h2>
      </div>
      <div class="invite-card-body">
        <div class="invite-card-meta">
          <div class="invite-meta-item">
            <div class="invite-meta-value" style="color: var(--color-primary);">¥${groupBuy.currentPrice}</div>
            <div class="invite-meta-label">拼团价</div>
          </div>
          <div class="invite-meta-divider"></div>
          <div class="invite-meta-item">
            <div class="invite-meta-value">${groupBuy.currentMembers}/${groupBuy.targetMembers}人</div>
            <div class="invite-meta-label" style="color: var(--color-warning);">差${membersNeeded}人成团</div>
          </div>
          <div class="invite-meta-divider"></div>
          <div class="invite-meta-item">
            <div class="invite-meta-value">${daysLeft}天</div>
            <div class="invite-meta-label">剩余时间</div>
          </div>
        </div>
        <div class="gb-progress-bar" style="margin-top: 12px;">
          <div class="gb-progress-fill" style="width: ${progressPercent}%;"></div>
        </div>
      </div>
    </div>
  `;
}

function renderCourseCard(course) {
  const hasDiscount = course.originalPrice > course.price && course.price > 0;

  return `
    <div class="invite-content-card">
      <div class="invite-card-header" style="background: ${course.coverColor};">
        <div style="font-size: 48px; margin-bottom: 8px;">${icon('book', 48)}</div>
        <h2 style="font-size: 18px; font-weight: 700; line-height: 1.4;">${course.title}</h2>
        <div style="font-size: 13px; opacity: 0.9; margin-top: 4px;">${course.provider}</div>
      </div>
      <div class="invite-card-body">
        <div style="display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 4px;">
            ${icon('star-filled', 16)}
            <span style="font-size: 16px; font-weight: 600; color: var(--color-accent);">${course.rating}</span>
          </div>
          <div style="width: 1px; height: 16px; background: var(--color-gray-200);"></div>
          <div style="font-size: 13px; color: var(--text-secondary);">${course.enrollmentCount.toLocaleString()}人正在学</div>
        </div>
        <div style="text-align: center;">
          <div style="display: flex; align-items: baseline; justify-content: center; gap: 8px;">
            <span style="font-size: 28px; font-weight: 700; color: var(--color-primary);">¥${course.price}</span>
            ${hasDiscount ? `<span style="font-size: 14px; color: var(--text-tertiary); text-decoration: line-through;">¥${course.originalPrice}</span>` : ''}
          </div>
          ${course.price === 0 ? '<div style="font-size: 13px; color: var(--color-success); margin-top: 4px;">' + icon('celebration', 13) + ' 限时免费</div>' : ''}
        </div>
        <div style="margin-top: 12px; padding: 10px; background: var(--color-gray-100); border-radius: 8px; font-size: 13px; color: var(--text-secondary); line-height: 1.5;">
          ${course.description}
        </div>
      </div>
    </div>
  `;
}

function renderProfileCard() {
  const inviter = mockUser;
  const topSkills = inviter.skills.slice(0, 3);

  return `
    <div class="invite-content-card">
      <div class="invite-card-header" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
        <div style="text-align: center; padding: 8px 0;">
          <div style="position: relative; display: inline-block;">
            <div style="width: 72px; height: 72px; border-radius: 50%; background: white; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 600; color: var(--color-primary); margin: 0 auto;">
              ${inviter.nickname.charAt(0)}
            </div>
            <div style="position: absolute; bottom: -2px; right: -2px; background: linear-gradient(135deg, #FFD700, #FFA000); color: white; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 8px; border: 2px solid white;">
              Lv.${inviter.level}
            </div>
          </div>
          <h2 style="font-size: 18px; font-weight: 700; margin-top: 12px;">${inviter.nickname}</h2>
          <p style="font-size: 13px; opacity: 0.9; margin-top: 4px;">${inviter.bio}</p>
        </div>
      </div>
      <div class="invite-card-body">
        <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 16px;">
          ${topSkills.map(skill => `
            <span style="padding: 4px 12px; background: var(--color-primary-bg); color: var(--color-primary); border-radius: 12px; font-size: 12px; font-weight: 500;">${skill}</span>
          `).join('')}
        </div>
        <div class="invite-card-meta">
          <div class="invite-meta-item">
            <div class="invite-meta-value">${inviter.stats.completedCourses}</div>
            <div class="invite-meta-label">完成课程</div>
          </div>
          <div class="invite-meta-divider"></div>
          <div class="invite-meta-item">
            <div class="invite-meta-value">${inviter.reputationScore}</div>
            <div class="invite-meta-label">信誉评分</div>
          </div>
          <div class="invite-meta-divider"></div>
          <div class="invite-meta-item">
            <div class="invite-meta-value">${inviter.stats.learningDays}</div>
            <div class="invite-meta-label">学习天数</div>
          </div>
        </div>
        <div style="text-align: center; margin-top: 16px; padding: 12px; background: var(--color-primary-bg); border-radius: 10px; font-size: 14px; color: var(--color-primary); font-weight: 500;">
          "一起在OPC学习成长"
        </div>
      </div>
    </div>
  `;
}

export function init(params) {
  const type = params.type || 'profile';
  const id = parseInt(params.id) || 1;

  // Join button handler
  const joinBtn = document.getElementById('join-btn');
  if (joinBtn) {
    joinBtn.addEventListener('click', () => {
      if (type === 'group_buy') {
        navigate('group-buy-detail', { id: id });
      } else if (type === 'course') {
        navigate('course-detail', { id: id });
      } else {
        navigate('role-select');
      }
    });
  }

  // Login link handler
  const loginLink = document.getElementById('login-link');
  if (loginLink) {
    loginLink.addEventListener('click', () => {
      navigate('login');
    });
  }
}
