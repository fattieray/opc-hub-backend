/**
 * Role Select Page Module
 * Full-screen page for selecting user role
 */

import { navigate } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  container.innerHTML = `
    <div class="role-select-page" style="
      min-height: 100%;
      background: var(--bg-page);
      display: flex;
      flex-direction: column;
      padding: 60px 24px 40px;
    ">
      <!-- Title -->
      <h1 style="
        font-size: 24px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 8px;
        text-align: center;
      ">选择身份</h1>
      
      <p style="
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 32px;
        text-align: center;
      ">选择你的身份，获取个性化体验</p>
      
      <!-- Role Cards -->
      <div class="role-cards" style="
        display: flex;
        flex-direction: column;
        gap: 16px;
        flex: 1;
      ">
        <!-- Learner Role -->
        <div class="role-card" data-role="learner" style="
          background: linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%);
          border-radius: 16px;
          padding: 24px;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          border: 2px solid transparent;
        ">
          <div style="display: flex; align-items: center; gap: 16px;">
            <div style="
              width: 56px;
              height: 56px;
              border-radius: 16px;
              background: white;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 28px;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            ">${icon('graduation', 32, 'var(--color-primary)')}</div>
            <div style="flex: 1;">
              <h3 style="
                font-size: 18px;
                font-weight: 600;
                color: var(--text-primary);
                margin-bottom: 4px;
              ">学习者</h3>
              <p style="
                font-size: 13px;
                color: var(--text-secondary);
              ">探索课程，提升技能</p>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#757575" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
        </div>
        
        <!-- OPC Expert Role -->
        <div class="role-card" data-role="opc" style="
          background: linear-gradient(135deg, #FFEBEE 0%, #FFCDD2 100%);
          border-radius: 16px;
          padding: 24px;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          border: 2px solid transparent;
        ">
          <div style="display: flex; align-items: center; gap: 16px;">
            <div style="
              width: 56px;
              height: 56px;
              border-radius: 16px;
              background: white;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 28px;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            ">${icon('briefcase', 32, 'var(--color-primary)')}</div>
            <div style="flex: 1;">
              <h3 style="
                font-size: 18px;
                font-weight: 600;
                color: var(--text-primary);
                margin-bottom: 4px;
              ">OPC专家</h3>
              <p style="
                font-size: 13px;
                color: var(--text-secondary);
              ">接单赚钱，展示才华</p>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#757575" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
        </div>
        
        <!-- Enterprise Role -->
        <div class="role-card" data-role="enterprise" style="
          background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
          border-radius: 16px;
          padding: 24px;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          border: 2px solid transparent;
        ">
          <div style="display: flex; align-items: center; gap: 16px;">
            <div style="
              width: 56px;
              height: 56px;
              border-radius: 16px;
              background: white;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 28px;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            ">${icon('users', 32, 'var(--color-primary)')}</div>
            <div style="flex: 1;">
              <h3 style="
                font-size: 18px;
                font-weight: 600;
                color: var(--text-primary);
                margin-bottom: 4px;
              ">企业用户</h3>
              <p style="
                font-size: 13px;
                color: var(--text-secondary);
              ">发布需求，找到人才</p>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#757575" stroke-width="2">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
        </div>
      </div>
      
      <!-- Skip Option -->
      <p style="
        font-size: 13px;
        color: var(--text-tertiary);
        text-align: center;
        margin-top: 24px;
      ">
        稍后可在设置中更改身份
      </p>
    </div>
  `;
}

export function init(params) {
  const roleCards = document.querySelectorAll('.role-card');
  
  roleCards.forEach(card => {
    // Add hover effect
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-2px)';
      card.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
      card.style.boxShadow = 'none';
    });
    
    // Add click handler
    card.addEventListener('click', () => {
      const role = card.dataset.role;
      
      // Update user role in sessionStorage
      const userStr = sessionStorage.getItem('opchub_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.role = role;
        sessionStorage.setItem('opchub_user', JSON.stringify(user));
      } else {
        // Create user if not exists
        const newUser = {
          id: 1,
          nickname: '张三',
          role: role,
          phone: '138****8888'
        };
        sessionStorage.setItem('opchub_user', JSON.stringify(newUser));
      }
      
      // Navigate to home
      navigate('home');
    });
  });
}
