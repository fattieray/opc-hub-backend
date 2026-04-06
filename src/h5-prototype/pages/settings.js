/**
 * Settings Page Module
 */

import { mockUser } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar, storage } from '../js/utils.js';

export function render(container, params) {
  container.innerHTML = `
    <div class="settings-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- Profile Section -->
      <div style="background: var(--bg-card); padding: 20px 16px; margin-bottom: 8px;">
        <div style="font-size: 12px; color: var(--text-tertiary); margin-bottom: 12px;">个人信息</div>
        
        <!-- Avatar -->
        <div id="avatar-section" style="display: flex; align-items: center; gap: 16px; margin-bottom: 16px; cursor: pointer;">
          ${generateAvatar(mockUser.nickname, 60)}
          <div>
            <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">头像</div>
            <div style="font-size: 12px; color: var(--text-tertiary);">点击修改</div>
          </div>
        </div>
        
        <!-- Nickname -->
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 12px; color: var(--text-tertiary); margin-bottom: 6px;">昵称</label>
          <input id="nickname-input" type="text" class="input-field" value="${mockUser.nickname}" style="background: var(--color-gray-50);">
        </div>
        
        <!-- Phone -->
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 12px; color: var(--text-tertiary); margin-bottom: 6px;">手机号</label>
          <div style="display: flex; align-items: center; height: 44px; padding: 0 12px; background: var(--color-gray-50); border-radius: 8px; font-size: 14px; color: var(--text-secondary);">
            ${mockUser.phone}
          </div>
        </div>
        
        <!-- Bio -->
        <div>
          <label style="display: block; font-size: 12px; color: var(--text-tertiary); margin-bottom: 6px;">个人简介</label>
          <textarea id="bio-input" class="textarea-field" placeholder="介绍一下自己..." style="min-height: 80px; background: var(--color-gray-50);">${mockUser.bio || ''}</textarea>
        </div>
      </div>
      
      <!-- Preferences Section -->
      <div style="background: var(--bg-card); padding: 16px; margin-bottom: 8px;">
        <div style="font-size: 12px; color: var(--text-tertiary); margin-bottom: 12px;">偏好设置</div>
        
        <!-- Push Notification Toggle -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--color-gray-100);">
          <div>
            <div style="font-size: 14px; color: var(--text-primary);">推送通知</div>
            <div style="font-size: 12px; color: var(--text-tertiary);">接收订单和项目更新提醒</div>
          </div>
          <label class="toggle-switch" style="position: relative; display: inline-block; width: 48px; height: 28px;">
            <input type="checkbox" checked style="opacity: 0; width: 0; height: 0;">
            <span class="toggle-slider" style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--color-primary); border-radius: 28px; transition: 0.3s;"></span>
          </label>
        </div>
        
        <!-- Email Notification Toggle -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0;">
          <div>
            <div style="font-size: 14px; color: var(--text-primary);">邮件通知</div>
            <div style="font-size: 12px; color: var(--text-tertiary);">接收周报和活动邮件</div>
          </div>
          <label class="toggle-switch" style="position: relative; display: inline-block; width: 48px; height: 28px;">
            <input type="checkbox" style="opacity: 0; width: 0; height: 0;">
            <span class="toggle-slider" style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--color-gray-300); border-radius: 28px; transition: 0.3s;"></span>
          </label>
        </div>
      </div>
      
      <!-- Account Section -->
      <div style="background: var(--bg-card); padding: 0 16px;">
        <div style="font-size: 12px; color: var(--text-tertiary); padding: 16px 0 8px;">账号</div>
        
        <!-- Clear Cache -->
        <div id="clear-cache" style="display: flex; justify-content: space-between; align-items: center; padding: 14px 0; border-bottom: 1px solid var(--color-gray-100); cursor: pointer;">
          <div style="font-size: 14px; color: var(--text-primary);">清除缓存</div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text-tertiary)">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </div>
        
        <!-- About -->
        <div id="about-us" style="display: flex; justify-content: space-between; align-items: center; padding: 14px 0; border-bottom: 1px solid var(--color-gray-100); cursor: pointer;">
          <div style="font-size: 14px; color: var(--text-primary);">关于我们</div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text-tertiary)">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </div>
        
        <!-- Logout -->
        <div id="logout" style="display: flex; justify-content: space-between; align-items: center; padding: 14px 0; cursor: pointer;">
          <div style="font-size: 14px; color: var(--color-error);">退出登录</div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text-tertiary)">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </div>
      </div>
      
      <!-- Version -->
      <div style="text-align: center; padding: 32px 16px;">
        <div style="font-size: 12px; color: var(--text-tertiary);">OPC Hub v1.0.0</div>
      </div>
      
      <!-- Confirm Modal (hidden) -->
      <div id="confirm-modal" class="modal-overlay" style="display: none;">
        <div class="modal-card">
          <div class="modal-title">确认退出</div>
          <div class="modal-message">确定要退出登录吗？</div>
          <div class="modal-actions">
            <button id="cancel-logout" class="btn btn-secondary" style="flex: 1;">取消</button>
            <button id="confirm-logout" class="btn btn-primary" style="flex: 1;">确定</button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // Add toggle switch styles
  const style = document.createElement('style');
  style.textContent = `
    .toggle-switch input:checked + .toggle-slider {
      background-color: var(--color-primary);
    }
    .toggle-slider:before {
      position: absolute;
      content: "";
      height: 22px;
      width: 22px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      border-radius: 50%;
      transition: 0.3s;
    }
    .toggle-switch input:checked + .toggle-slider:before {
      transform: translateX(20px);
    }
  `;
  document.head.appendChild(style);
}

export function init(params) {
  // Avatar section
  const avatarSection = document.getElementById('avatar-section');
  if (avatarSection) {
    avatarSection.addEventListener('click', () => {
      showToast('暂不支持修改');
    });
  }
  
  // Toggle switches
  const toggleInputs = document.querySelectorAll('.toggle-switch input');
  toggleInputs.forEach(input => {
    input.addEventListener('change', () => {
      showToast(input.checked ? '已开启' : '已关闭');
    });
  });
  
  // Clear cache
  const clearCache = document.getElementById('clear-cache');
  if (clearCache) {
    clearCache.addEventListener('click', () => {
      showToast('缓存已清除');
    });
  }
  
  // About us
  const aboutUs = document.getElementById('about-us');
  if (aboutUs) {
    aboutUs.addEventListener('click', () => {
      showToast('OPC Hub v1.0.0');
    });
  }
  
  // Logout
  const logout = document.getElementById('logout');
  const confirmModal = document.getElementById('confirm-modal');
  const cancelLogout = document.getElementById('cancel-logout');
  const confirmLogout = document.getElementById('confirm-logout');
  
  if (logout && confirmModal) {
    logout.addEventListener('click', () => {
      confirmModal.style.display = 'flex';
    });
    
    if (cancelLogout) {
      cancelLogout.addEventListener('click', () => {
        confirmModal.style.display = 'none';
      });
    }
    
    if (confirmLogout) {
      confirmLogout.addEventListener('click', () => {
        // Clear session storage
        storage.clear();
        showToast('已退出登录');
        setTimeout(() => {
          navigate('login');
        }, 500);
      });
    }
  }
  
  // Click outside modal to close
  if (confirmModal) {
    confirmModal.addEventListener('click', (e) => {
      if (e.target === confirmModal) {
        confirmModal.style.display = 'none';
      }
    });
  }
}
