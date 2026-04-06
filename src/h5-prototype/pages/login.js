/**
 * Login Page Module
 * Full-screen page with app branding and login options
 */

import { navigate } from '../js/utils.js';

export function render(container, params) {
  container.innerHTML = `
    <div class="login-page" style="
      min-height: 100%;
      background: linear-gradient(180deg, #FFF0F2 0%, #FFFFFF 50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 60px 32px 40px;
    ">
      <!-- App Logo -->
      <div class="app-logo" style="
        width: 100px;
        height: 100px;
        border-radius: 24px;
        background: linear-gradient(135deg, #FF4059 0%, #FF9633 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 12px 32px rgba(255, 64, 89, 0.3);
        margin-bottom: 24px;
      ">
        <span style="
          font-size: 32px;
          font-weight: 700;
          color: white;
          letter-spacing: 2px;
        ">OPC</span>
      </div>
      
      <!-- App Name -->
      <h1 style="
        font-size: 28px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 8px;
      ">OPC Hub</h1>
      
      <!-- Tagline -->
      <p style="
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 60px;
      ">AI驱动的学习与服务平台</p>
      
      <!-- WeChat Login Button -->
      <button id="wechat-login-btn" class="btn btn-full" style="
        height: 50px;
        background: #07C160;
        color: white;
        border-radius: 25px;
        font-size: 16px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-bottom: 16px;
        border: none;
        cursor: pointer;
      ">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.555a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.045c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.269-.03-.406-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"/>
        </svg>
        微信一键登录
      </button>
      
      <!-- Phone Login Button -->
      <button id="phone-login-btn" class="btn btn-full" style="
        height: 50px;
        background: transparent;
        color: var(--text-secondary);
        border: 1px solid var(--color-gray-300);
        border-radius: 25px;
        font-size: 16px;
        font-weight: 500;
        cursor: pointer;
      ">
        手机号登录
      </button>
      
      <!-- Terms -->
      <p style="
        font-size: 11px;
        color: var(--text-tertiary);
        margin-top: auto;
        text-align: center;
        line-height: 1.6;
      ">
        登录即表示同意
        <span style="color: var(--color-primary);">用户协议</span>
        和
        <span style="color: var(--color-primary);">隐私政策</span>
      </p>
    </div>
  `;
}

export function init(params) {
  // WeChat login button handler
  const wechatBtn = document.getElementById('wechat-login-btn');
  if (wechatBtn) {
    wechatBtn.addEventListener('click', () => {
      // Store mock user in sessionStorage
      const mockUser = {
        id: 1,
        nickname: '张三',
        role: 'learner',
        phone: '138****8888'
      };
      sessionStorage.setItem('opchub_user', JSON.stringify(mockUser));
      
      // Navigate to role select
      navigate('role-select');
    });
  }
  
  // Phone login button handler
  const phoneBtn = document.getElementById('phone-login-btn');
  if (phoneBtn) {
    phoneBtn.addEventListener('click', () => {
      // For prototype, same behavior as WeChat login
      const mockUser = {
        id: 1,
        nickname: '张三',
        role: 'learner',
        phone: '138****8888'
      };
      sessionStorage.setItem('opchub_user', JSON.stringify(mockUser));
      
      navigate('role-select');
    });
  }
}
