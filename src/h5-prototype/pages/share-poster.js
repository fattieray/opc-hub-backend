/**
 * Share Poster Page Module
 * Generates visual invitation cards for sharing
 */

import { mockGroupBuys, mockCourses, mockUser, mockShareStats } from '../js/mock-data.js';
import { showToast, generateAvatar, generateAvatarColor, getInitials } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  const type = params.type || 'group_buy';
  const id = parseInt(params.id) || 1;

  // Get data based on type
  let data = {};
  if (type === 'group_buy') {
    data = mockGroupBuys.find(gb => gb.id === id) || mockGroupBuys[0];
  } else if (type === 'course') {
    data = mockCourses.find(c => c.id === id) || mockCourses[0];
  } else if (type === 'profile') {
    data = mockUser;
  }

  container.innerHTML = `
    <div class="share-poster-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden; padding: 16px;">
        ${renderPosterCard(type, data)}
      </div>

      <!-- Bottom Action Bar -->
      <div class="share-action-bar">
        <button class="share-btn-outline" id="save-image-btn">
          ${icon('check-circle', 16)} 保存图片
        </button>
        <button class="share-btn-filled" id="share-friend-btn">
          ${icon('share', 16)} 分享给好友
        </button>
      </div>

      <!-- Toast Notification -->
      <div class="share-toast" id="share-toast"></div>
    </div>
  `;
}

function renderPosterCard(type, data) {
  if (type === 'group_buy') {
    return renderGroupBuyPoster(data);
  } else if (type === 'course') {
    return renderCoursePoster(data);
  } else if (type === 'profile') {
    return renderProfilePoster(data);
  }
  return '';
}

function renderGroupBuyPoster(groupBuy) {
  const progressPercent = Math.min((groupBuy.currentMembers / groupBuy.targetMembers) * 100, 100);
  const membersNeeded = groupBuy.targetMembers - groupBuy.currentMembers;
  const deadlineDate = new Date(groupBuy.deadline);
  const today = new Date('2026-04-04');
  const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

  return `
    <div class="share-poster-card">
      <!-- Header with Gradient -->
      <div class="poster-header">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
          <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center;">${icon('target', 18)}</div>
          <span style="font-size: 18px; font-weight: 700;">OPC Hub</span>
        </div>
        <h1 style="font-size: 22px; font-weight: 700; line-height: 1.4; margin-bottom: 12px;">${groupBuy.title}</h1>
        <div style="display: flex; align-items: center; gap: 6px; font-size: 13px; opacity: 0.9;">
          <span style="padding: 2px 8px; background: rgba(255,255,255,0.2); border-radius: 4px;">${groupBuy.category}</span>
        </div>
      </div>

      <!-- Body -->
      <div class="poster-body">
        <!-- Key Info Row -->
        <div class="poster-info-row" style="margin-bottom: 16px;">
          <div style="text-align: center; flex: 1;">
            <div style="font-size: 24px; font-weight: 700; color: var(--color-primary);">¥${groupBuy.currentPrice}</div>
            <div style="font-size: 11px; color: var(--text-secondary);">拼团价</div>
          </div>
          <div style="width: 1px; height: 40px; background: var(--color-gray-200);"></div>
          <div style="text-align: center; flex: 1;">
            <div style="font-size: 20px; font-weight: 700; color: var(--text-primary);">${groupBuy.currentMembers}/${groupBuy.targetMembers}人</div>
            <div style="font-size: 11px; color: var(--color-warning); font-weight: 500;">差${membersNeeded}人成团</div>
          </div>
          <div style="width: 1px; height: 40px; background: var(--color-gray-200);"></div>
          <div style="text-align: center; flex: 1;">
            <div style="font-size: 20px; font-weight: 700; color: var(--text-primary);">${daysLeft}天</div>
            <div style="font-size: 11px; color: var(--text-secondary);">剩余时间</div>
          </div>
        </div>

        <!-- Progress Bar -->
        <div style="margin-bottom: 20px;">
          <div class="gb-progress-bar" style="height: 8px; background: var(--color-gray-200); border-radius: 4px; overflow: hidden;">
            <div style="height: 100%; width: ${progressPercent}%; background: linear-gradient(90deg, var(--color-primary), #FF8A65); border-radius: 4px;"></div>
          </div>
        </div>

        <!-- Leader Section -->
        <div class="poster-leader" style="margin-bottom: 20px; padding: 12px; background: var(--color-gray-100); border-radius: 10px;">
          ${generateAvatar(groupBuy.leader.nickname, 44)}
          <div style="flex: 1;">
            <div style="font-size: 14px; font-weight: 600; color: var(--text-primary);">${groupBuy.leader.nickname}</div>
            <div style="font-size: 12px; color: var(--text-secondary);">邀请你一起学</div>
          </div>
          <span class="gb-badge">团长</span>
        </div>

        <!-- Benefits -->
        <div class="poster-benefits" style="margin-bottom: 20px;">
          <div class="poster-benefit-item">
            <span class="poster-benefit-check">${icon('check', 14)}</span>
            <span>拼团价更低</span>
          </div>
          <div class="poster-benefit-item">
            <span class="poster-benefit-check">${icon('check', 14)}</span>
            <span>一起学更有动力</span>
          </div>
          <div class="poster-benefit-item">
            <span class="poster-benefit-check">${icon('check', 14)}</span>
            <span>平台资金托管保障</span>
          </div>
        </div>

        <!-- QR Code -->
        <div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 16px;">
          <div class="poster-qrcode">
            ${generateQRPattern()}
          </div>
          <div class="poster-qr-hint">长按识别二维码 加入拼团</div>
        </div>
      </div>

      <!-- Footer -->
      <div class="poster-footer">
        OPC Hub · 学习协作平台
      </div>
    </div>
  `;
}

function renderCoursePoster(course) {
  const hasDiscount = course.originalPrice > course.price && course.price > 0;

  return `
    <div class="share-poster-card">
      <!-- Course Cover Area -->
      <div style="background: ${course.coverColor}; padding: 32px 16px; text-align: center; color: white;">
        <div style="font-size: 64px; margin-bottom: 12px;">${icon('book', 64)}</div>
        <h1 style="font-size: 20px; font-weight: 700; margin-bottom: 8px; line-height: 1.4;">${course.title}</h1>
        <div style="font-size: 14px; opacity: 0.9;">${course.provider}</div>
      </div>

      <!-- Body -->
      <div class="poster-body">
        <!-- Rating & Enrollment -->
        <div style="display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--color-gray-100);">
          <div style="display: flex; align-items: center; gap: 4px;">
            ${icon('star-filled', 16)}
            <span style="font-size: 16px; font-weight: 600; color: var(--color-accent);">${course.rating}</span>
          </div>
          <div style="width: 1px; height: 16px; background: var(--color-gray-200);"></div>
          <div style="font-size: 14px; color: var(--text-secondary);">${course.enrollmentCount.toLocaleString()}人正在学</div>
        </div>

        <!-- Price -->
        <div style="text-align: center; margin-bottom: 20px;">
          <div style="display: flex; align-items: baseline; justify-content: center; gap: 8px;">
            <span style="font-size: 32px; font-weight: 700; color: var(--color-primary);">¥${course.price}</span>
            ${hasDiscount ? `<span style="font-size: 16px; color: var(--text-tertiary); text-decoration: line-through;">¥${course.originalPrice}</span>` : ''}
          </div>
          ${course.price === 0 ? '<div style="font-size: 13px; color: var(--color-success); margin-top: 4px;">' + icon('celebration', 13) + ' 限时免费</div>' : ''}
        </div>

        <!-- Recommendation -->
        <div class="poster-recommendation" style="margin-bottom: 20px;">
          "我在OPC学习，推荐给你"
        </div>

        <!-- QR Code -->
        <div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 16px;">
          <div class="poster-qrcode">
            ${generateQRPattern()}
          </div>
          <div class="poster-qr-hint">扫码查看课程详情</div>
        </div>
      </div>

      <!-- Footer -->
      <div class="poster-footer">
        OPC Hub · 发现好课程
      </div>
    </div>
  `;
}

function renderProfilePoster(user) {
  const topSkills = user.skills.slice(0, 3);

  return `
    <div class="share-poster-card">
      <!-- Header -->
      <div class="poster-header" style="padding-bottom: 24px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 20px;">
          <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center;">${icon('target', 18)}</div>
          <span style="font-size: 18px; font-weight: 700;">OPC Hub</span>
        </div>
      </div>

      <!-- Body -->
      <div class="poster-body">
        <!-- User Info -->
        <div style="text-align: center; margin-top: -40px; margin-bottom: 20px;">
          <div style="position: relative; display: inline-block;">
            <div style="width: 88px; height: 88px; border-radius: 50%; background: white; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 600; color: ${generateAvatarColor(user.nickname)}; box-shadow: 0 4px 16px rgba(0,0,0,0.1); margin: 0 auto;">
              ${getInitials(user.nickname)}
            </div>
            <div style="position: absolute; bottom: -4px; right: -4px; background: linear-gradient(135deg, #FFD700, #FFA000); color: white; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 10px; border: 2px solid white;">
              Lv.${user.level}
            </div>
          </div>
          <h2 style="font-size: 20px; font-weight: 700; color: var(--text-primary); margin-top: 12px; margin-bottom: 4px;">${user.nickname}</h2>
          <p style="font-size: 13px; color: var(--text-secondary);">${user.bio}</p>
        </div>

        <!-- Skill Tags -->
        <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 20px;">
          ${topSkills.map(skill => `
            <span style="padding: 6px 14px; background: var(--color-primary-bg); color: var(--color-primary); border-radius: 16px; font-size: 13px; font-weight: 500;">${skill}</span>
          `).join('')}
        </div>

        <!-- Stats Row -->
        <div class="poster-info-row" style="margin-bottom: 20px; padding: 16px; background: var(--color-gray-100); border-radius: 12px;">
          <div style="text-align: center; flex: 1;">
            <div style="font-size: 20px; font-weight: 700; color: var(--text-primary);">${user.stats.completedCourses}</div>
            <div style="font-size: 11px; color: var(--text-secondary);">完成课程</div>
          </div>
          <div style="width: 1px; height: 32px; background: var(--color-gray-200);"></div>
          <div style="text-align: center; flex: 1;">
            <div style="font-size: 20px; font-weight: 700; color: var(--text-primary);">${mockGroupBuys.filter(gb => gb.status === 'in_progress').length}</div>
            <div style="font-size: 11px; color: var(--text-secondary);">参与拼团</div>
          </div>
          <div style="width: 1px; height: 32px; background: var(--color-gray-200);"></div>
          <div style="text-align: center; flex: 1;">
            <div style="font-size: 20px; font-weight: 700; color: var(--color-accent);">${user.reputationScore}</div>
            <div style="font-size: 11px; color: var(--text-secondary);">信誉评分</div>
          </div>
        </div>

        <!-- Invitation Text -->
        <div style="text-align: center; margin-bottom: 20px; font-size: 16px; color: var(--text-primary); font-weight: 500;">
          "加入OPC，一起成长"
        </div>

        <!-- QR Code -->
        <div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 16px;">
          <div class="poster-qrcode">
            ${generateQRPattern()}
          </div>
          <div class="poster-qr-hint">扫码加入OPC Hub</div>
        </div>
      </div>

      <!-- Footer -->
      <div class="poster-footer">
        OPC Hub · 学习协作平台
      </div>
    </div>
  `;
}

function generateQRPattern() {
  // Generate a pseudo-random QR code pattern using CSS grid
  const pattern = [
    [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,0,1,0,1,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1],
    [0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0],
    [1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1],
    [0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
    [1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1],
    [0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
    [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,0,1,0,1,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1]
  ];

  return `
    <div style="display: grid; grid-template-columns: repeat(19, 1fr); gap: 1px; width: 100%; height: 100%;">
      ${pattern.flat().map(cell => `
        <div style="background: ${cell ? '#000' : '#fff'}; aspect-ratio: 1;"></div>
      `).join('')}
    </div>
  `;
}

function showShareToast(message) {
  const toast = document.getElementById('share-toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2000);
  }
}

export function init(params) {
  // Save image button handler
  const saveBtn = document.getElementById('save-image-btn');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      showShareToast('海报已保存到相册');
    });
  }

  // Share to friend button handler
  const shareBtn = document.getElementById('share-friend-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      showShareToast('已复制分享链接');
    });
  }
}
