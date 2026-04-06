/**
 * Profile Page Module
 * Rich personal dashboard with stats, achievements, activity, and social sections
 */

import { mockUser, mockGroupBuys, mockLearningProgress, mockShareStats } from '../js/mock-data.js';
import { navigate, generateAvatar, generateAvatarColor, getInitials, showToast } from '../js/utils.js';
import { icon } from '../js/icons.js';

// Quick actions for the profile page (2x3 grid)
const quickActions = [
  { id: 'my-orders', icon: 'package', title: '我的订单', route: 'my-orders', showBadge: true },
  { id: 'my-group-buys', icon: 'users', title: '我的拼团', route: 'group-buy-detail', params: { id: 1 } },
  { id: 'checkin', icon: 'checkin', title: '学习打卡', route: 'checkin-submit', special: true },
  { id: 'payment-history', icon: 'coin', title: '交易记录', route: 'payment-history' },
  { id: 'favorites', icon: 'heart-filled', title: '收藏夹', route: 'search' },
  { id: 'settings', icon: 'settings', title: '设置', route: 'settings' }
];

// Skill proficiency levels (mock data for demo)
const skillLevels = {
  'SEO优化': 3,
  '社交媒体运营': 2,
  '内容营销': 2,
  'Google Analytics': 1
};

export function render(container, params) {
  // Get user from sessionStorage or use mock
  let user = mockUser;
  const storedUser = sessionStorage.getItem('opchub_user');
  if (storedUser) {
    try {
      user = { ...mockUser, ...JSON.parse(storedUser) };
    } catch (e) {
      // Use mock user if parse fails
    }
  }
  
  // Count in_progress group buys
  const inProgressGroupBuys = mockGroupBuys.filter(gb => gb.status === 'in_progress').length;
  
  // Count active orders for notification badge
  const hasActiveOrders = user.stats.ongoingOrders > 0;
  
  // Count earned badges
  const earnedBadges = user.badges.filter(b => b.earned).length;
  const totalBadges = user.badges.length;
  
  const roleLabels = {
    learner: '学习者',
    opc: 'OPC专家',
    enterprise: '企业用户'
  };
  
  const roleColors = {
    learner: 'var(--color-secondary)',
    opc: 'var(--color-primary)',
    enterprise: 'var(--color-success)'
  };
  
  container.innerHTML = `
    <div class="profile-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- 2.1 Enhanced Profile Header -->
      <div class="profile-header" style="
        background: linear-gradient(180deg, var(--color-primary) 0%, var(--color-primary-light) 100%);
        padding: 40px 16px 28px;
        color: white;
        position: relative;
      ">
        <!-- Edit Profile Icon Button -->
        <button id="edit-profile-icon" style="
          position: absolute;
          top: 16px;
          right: 16px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 14px;
        ">${icon('edit', 16)}</button>
        
        <div style="
          display: flex;
          align-items: center;
          gap: 16px;
        ">
          <!-- Avatar with Level Badge -->
          <div style="
            position: relative;
            width: 88px;
            height: 88px;
          ">
            <div style="
              width: 88px;
              height: 88px;
              border-radius: 50%;
              background: white;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 32px;
              font-weight: 600;
              color: ${generateAvatarColor(user.nickname)};
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            ">${getInitials(user.nickname)}</div>
            <div class="level-badge">Lv.${user.level}</div>
          </div>
          
          <!-- User Info -->
          <div style="flex: 1;">
            <h1 style="
              font-size: 20px;
              font-weight: 600;
              margin-bottom: 4px;
            ">${user.nickname}</h1>
            <p style="
              font-size: 13px;
              opacity: 0.9;
              margin-bottom: 8px;
              line-height: 1.4;
            ">${user.bio}</p>
            <div style="
              display: flex;
              align-items: center;
              gap: 8px;
            ">
              <span style="
                padding: 2px 10px;
                background: rgba(255, 255, 255, 0.25);
                border-radius: 12px;
                font-size: 11px;
                font-weight: 500;
              ">${roleLabels[user.role] || '学习者'}</span>
              <span style="font-size: 11px; opacity: 0.9; display: flex; align-items: center; gap: 4px;">
                ${icon('check-circle', 12, 'var(--color-success)')} 已认证
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 2.2 Stats Dashboard (2 rows x 3 columns) -->
      <div class="stats-dashboard" style="
        background: var(--bg-card);
        margin: -12px 16px 0;
        border-radius: 16px;
        padding: 16px;
        position: relative;
        z-index: 1;
        box-shadow: var(--shadow-sm);
      ">
        <!-- Row 1 -->
        <div style="
          display: flex;
          justify-content: space-around;
          margin-bottom: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--color-gray-100);
        ">
          ${[
            { label: '学习天数', value: `${user.stats.learningDays}天`, color: 'var(--color-secondary)' },
            { label: '完成课程', value: `${user.stats.completedCourses}门`, color: 'var(--color-primary)' },
            { label: '获得技能', value: `${user.stats.earnedSkills}项`, color: 'var(--color-success)' }
          ].map(stat => `
            <div style="text-align: center;">
              <div style="
                font-size: 24px;
                font-weight: 700;
                color: ${stat.color};
                margin-bottom: 4px;
              ">${stat.value}</div>
              <div style="
                font-size: 12px;
                color: var(--text-secondary);
              ">${stat.label}</div>
            </div>
          `).join('')}
        </div>
        <!-- Row 2 -->
        <div style="
          display: flex;
          justify-content: space-around;
        ">
          ${[
            { label: '打卡连续', value: `2天 ${icon('fire', 14, '#E65100')}`, color: '#E65100' },
            { label: '参与拼团', value: `${inProgressGroupBuys}个`, color: '#1976D2' },
            { label: '信誉评分', value: `${user.reputationScore} ${icon('star-filled', 14, '#F57C00')}`, color: '#F57C00' }
          ].map(stat => `
            <div style="text-align: center;">
              <div style="
                font-size: 24px;
                font-weight: 700;
                color: ${stat.color};
                margin-bottom: 4px;
              ">${stat.value}</div>
              <div style="
                font-size: 12px;
                color: var(--text-secondary);
              ">${stat.label}</div>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- Spacer -->
      <div style="height: 16px;"></div>
      
      <!-- 2.3 Achievement Badges -->
      <div class="section-container" style="
        background: var(--bg-card);
        padding: 16px 0;
      ">
        <div style="
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 16px;
          margin-bottom: 12px;
        ">
          <h2 style="
            font-size: 16px;
            font-weight: 600;
            color: var(--text-primary);
          ">${icon('trophy', 20)} 成就徽章</h2>
          <span style="
            font-size: 12px;
            color: var(--text-secondary);
          ">${earnedBadges}/${totalBadges}</span>
        </div>
        <div class="badges-scroll">
          ${user.badges.map(badge => `
            <div class="badge-circle ${badge.earned ? '' : 'locked'}" data-badge-name="${badge.name}" data-earned="${badge.earned}" style="cursor: pointer;">
              <div class="badge-icon" style="position: relative;">
                ${icon(badge.icon, 24)}
                ${!badge.earned ? `<span style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);">${icon('lock', 14)}</span>` : ''}
              </div>
              <div class="badge-label">${badge.name}</div>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- 2.4 Activity Timeline -->
      <div class="section-container" style="
        background: var(--bg-card);
        padding: 16px 0;
        margin-top: 8px;
      ">
        <h2 style="
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          padding: 0 16px;
          margin-bottom: 12px;
        ">${icon('clipboard', 20)} 我的动态</h2>
        <div class="timeline">
          ${user.recentActivity.map((activity, idx) => `
            <div class="timeline-item" data-activity-index="${idx}" data-activity-icon="${activity.icon}" style="cursor: pointer;">
              <div class="timeline-icon">${icon(activity.icon, 16)}</div>
              <div class="timeline-text">${activity.text}</div>
              <div class="timeline-time">${activity.time}</div>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- 2.5 Learning Progress Cards -->
      <div class="section-container" style="
        background: var(--bg-card);
        padding: 16px 0;
        margin-top: 8px;
      ">
        <div style="
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 16px;
          margin-bottom: 12px;
        ">
          <h2 style="
            font-size: 16px;
            font-weight: 600;
            color: var(--text-primary);
          ">${icon('book', 20)} 我的学习</h2>
          <span 
            class="view-all-link"
            data-route="my-courses"
            style="
              font-size: 12px;
              color: var(--color-primary);
              cursor: pointer;
            "
          >全部 ></span>
        </div>
        <div class="progress-scroll">
          ${mockLearningProgress.map(item => `
            <div class="progress-card" data-type="${item.type}" data-id="${item.id}">
              <div class="progress-card-cover">${icon(item.cover, 24)}</div>
              <div class="progress-card-title">${item.title}</div>
              <div class="progress-card-provider">${item.provider}</div>
              <div class="progress-card-bar">
                <div class="progress-card-fill" style="width: ${item.progress}%;"></div>
              </div>
              <div class="progress-card-percent">${item.progress}% 完成</div>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- 2.6 Quick Actions Grid -->
      <div class="quick-actions-section" style="
        background: var(--bg-card);
        padding: 16px;
        margin-top: 8px;
      ">
        <h2 style="
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
        ">${icon('lightning', 20)} 快捷操作</h2>
        
        <div class="action-grid" style="
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        ">
          ${quickActions.map(action => `
            <div 
              class="action-card" 
              data-route="${action.route}" 
              data-special="${action.special || false}"
              data-params='${action.params ? JSON.stringify(action.params) : ""}'
              style="
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 8px;
                padding: 16px 12px;
                background: var(--bg-page);
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.2s ease;
                position: relative;
              ">
              <div style="
                width: 40px;
                height: 40px;
                border-radius: 10px;
                background: var(--color-gray-100);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 20px;
              ">${icon(action.icon, 20)}</div>
              ${action.showBadge && hasActiveOrders ? '<span class="badge badge-dot" style="position: absolute; top: 10px; right: 10px;"></span>' : ''}
              <span style="
                font-size: 13px;
                font-weight: 500;
                color: var(--text-primary);
                text-align: center;
              ">${action.title}</span>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- 2.7 Skills Section -->
      <div class="skills-section" style="
        background: var(--bg-card);
        padding: 16px;
        margin-top: 8px;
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
          ">${icon('target', 20)} 技能标签</h2>
          <span style="
            font-size: 12px;
            color: var(--color-primary);
            cursor: pointer;
          ">编辑</span>
        </div>
        
        <div class="skills-list" style="
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        ">
          ${user.skills.map(skill => `
            <span style="
              padding: 6px 14px;
              background: var(--color-secondary-bg);
              color: var(--color-secondary);
              border-radius: 16px;
              font-size: 13px;
              font-weight: 500;
              display: flex;
              align-items: center;
              gap: 4px;
            ">${skill} <span style="font-size: 10px; opacity: 0.7;">Lv.${skillLevels[skill] || 1}</span></span>
          `).join('')}
        </div>
        
        <div 
          id="explore-skills-link"
          style="
            font-size: 13px;
            color: var(--color-primary);
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 4px;
          "
        >探索更多技能 ></div>
      </div>
      
      <!-- 2.8 Social/Network Section -->
      <div class="social-section-container" style="
        background: var(--bg-card);
        padding: 16px;
        margin-top: 8px;
      ">
        <h2 style="
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
        ">${icon('users', 20)} 学习伙伴 <span style="font-size: 12px; color: var(--text-secondary); font-weight: 400;">(${user.learningPartners.length}人)</span></h2>
        
        <div class="social-section">
          ${user.learningPartners.slice(0, 4).map(partner => `
            <div class="partner-row" data-partner-name="${partner.nickname}" style="cursor: pointer;">
              <div class="partner-avatar">${getInitials(partner.nickname)}</div>
              <div style="flex: 1;">
                <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">${partner.nickname}</div>
                <div style="font-size: 11px; color: var(--text-secondary);">一起学习过</div>
              </div>
            </div>
          `).join('')}
        </div>
        
        <!-- Discovery Prompt -->
        <div style="
          background: linear-gradient(135deg, #FFF8E1, #FFECB3);
          border-radius: 12px;
          padding: 12px 14px;
          margin: 12px 0;
        ">
          <span style="font-size: 13px; color: #E65100; display: flex; align-items: center; gap: 4px;">${icon('sparkle', 13, '#E65100')} 3人与你技能匹配，发现更多学习伙伴</span>
        </div>
        
        <!-- Share Stats Card -->
        <div id="share-stats-card" style="
          background: linear-gradient(135deg, var(--color-primary-bg) 0%, #FFF5F5 100%);
          border-radius: 12px;
          padding: 14px 16px;
          margin: 12px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
        ">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 24px;">${icon('celebration', 24)}</span>
            <div>
              <div style="font-size: 13px; color: var(--text-primary); font-weight: 500;">
                已邀请 ${mockShareStats.totalInvited} 人, ${mockShareStats.totalJoined} 人已加入
              </div>
              <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">
                继续分享，获得更多学习伙伴
              </div>
            </div>
          </div>
        </div>
        
        <!-- Invite Button -->
        <button id="share-profile-btn" style="
          width: 100%;
          height: 44px;
          border-radius: 22px;
          background: var(--color-primary);
          border: none;
          color: white;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        ">
          ${icon('share', 16)} 分享我的主页
        </button>
      </div>
      
      <!-- Bottom Spacer -->
      <div style="height: 24px;"></div>
    </div>
  `;
}

export function init(params) {
  // Quick action card click handlers
  const actionCards = document.querySelectorAll('.action-card');
  actionCards.forEach(card => {
    card.addEventListener('click', () => {
      const route = card.dataset.route;
      const special = card.dataset.special;
      const paramsStr = card.dataset.params;
      
      let navParams = {};
      if (paramsStr) {
        try {
          navParams = JSON.parse(paramsStr);
        } catch (e) {
          // Ignore parse errors
        }
      }
      
      // Handle special check-in route with dynamic group_buy_id
      if (special === 'true' && route === 'checkin-submit') {
        const inProgressGroupBuy = mockGroupBuys.find(gb => gb.status === 'in_progress');
        if (inProgressGroupBuy) {
          navigate(route, { group_buy_id: inProgressGroupBuy.id });
        } else {
          navigate(route, { group_buy_id: 4 }); // fallback to mock data
        }
      } else {
        navigate(route, Object.keys(navParams).length > 0 ? navParams : undefined);
      }
    });
    
    // Add hover effect
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-2px)';
      card.style.boxShadow = 'var(--shadow-sm)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
      card.style.boxShadow = 'none';
    });
  });
  
  // Edit profile icon button handler
  const editProfileIcon = document.getElementById('edit-profile-icon');
  if (editProfileIcon) {
    editProfileIcon.addEventListener('click', () => {
      navigate('settings');
    });
  }
  
  // View all learning progress link
  const viewAllLink = document.querySelector('.view-all-link');
  if (viewAllLink) {
    viewAllLink.addEventListener('click', () => {
      navigate(viewAllLink.dataset.route);
    });
  }
  
  // Progress card click handlers
  const progressCards = document.querySelectorAll('.progress-card');
  progressCards.forEach(card => {
    card.addEventListener('click', () => {
      const type = card.dataset.type;
      const id = card.dataset.id;
      if (type === 'group_buy') {
        navigate('group-buy-detail', { id: parseInt(id) });
      } else {
        navigate('course-detail', { id: parseInt(id) });
      }
    });
    
    // Add hover effect
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-2px)';
      card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
      card.style.boxShadow = 'none';
    });
  });
  
  // Explore skills link
  const exploreSkillsLink = document.getElementById('explore-skills-link');
  if (exploreSkillsLink) {
    exploreSkillsLink.addEventListener('click', () => {
      navigate('search');
    });
  }
  
  // Share profile button handler
  const shareProfileBtn = document.getElementById('share-profile-btn');
  if (shareProfileBtn) {
    shareProfileBtn.addEventListener('click', () => {
      window.location.hash = '#/share-poster?type=profile&id=1';
    });
  }
  
  // Achievement badge click handlers
  const badgeCircles = document.querySelectorAll('.badge-circle');
  badgeCircles.forEach(badge => {
    badge.addEventListener('click', () => {
      const badgeName = badge.dataset.badgeName;
      const isEarned = badge.dataset.earned === 'true';
      if (isEarned) {
        showToast(`已获得成就: ${badgeName}`);
      } else {
        showToast(`继续努力，解锁: ${badgeName}`);
      }
    });
  });
  
  // Timeline item click handlers
  const timelineItems = document.querySelectorAll('.timeline-item');
  timelineItems.forEach(item => {
    item.addEventListener('click', () => {
      const activityIcon = item.dataset.activityIcon;
      // Navigate based on activity type
      if (activityIcon === 'book' || activityIcon === 'play-circle' || activityIcon === 'clipboard') {
        navigate('my-courses');
      } else if (activityIcon === 'users') {
        navigate('group-buy-detail', { id: 1 });
      } else if (activityIcon === 'checkin') {
        navigate('checkin-submit');
      } else if (activityIcon === 'coin') {
        navigate('payment-history');
      } else if (activityIcon === 'star' || activityIcon === 'sparkle') {
        navigate('profile');
      } else {
        navigate('profile');
      }
    });
  });
  
  // Learning partner click handlers
  const partnerRows = document.querySelectorAll('.partner-row');
  partnerRows.forEach(row => {
    row.addEventListener('click', () => {
      const partnerName = row.dataset.partnerName;
      showToast(`查看 ${partnerName} 的主页`);
    });
  });
  
  // Share stats card click handler
  const shareStatsCard = document.getElementById('share-stats-card');
  if (shareStatsCard) {
    shareStatsCard.addEventListener('click', () => {
      window.location.hash = '#/share-poster?type=profile&id=1';
    });
  }
}
