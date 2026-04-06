/**
 * Order Apply Page Module
 */

import { mockOrders } from '../js/mock-data.js';
import { goBack, showToast } from '../js/utils.js';

export function render(container, params) {
  const orderId = parseInt(params.orderId) || 1;
  const order = mockOrders.find(o => o.id === orderId) || mockOrders[0];
  
  container.innerHTML = `
    <div class="order-apply-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
      <!-- Order Summary Card -->
      <div class="card" style="margin: 16px; background: var(--color-primary-bg);">
        <div style="font-size: 16px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px;">${order.title}</div>
        <div style="display: flex; gap: 16px;">
          <div>
            <div style="font-size: 12px; color: var(--text-tertiary);">预算</div>
            <div style="font-size: 15px; font-weight: 600; color: var(--color-primary);">${order.budget}</div>
          </div>
          <div>
            <div style="font-size: 12px; color: var(--text-tertiary);">周期</div>
            <div style="font-size: 15px; font-weight: 500; color: var(--text-primary);">${order.timeline}</div>
          </div>
        </div>
      </div>
      
      <!-- Application Form -->
      <div style="padding: 0 16px;">
        <!-- 申请说明 -->
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-primary); margin-bottom: 8px;">
            申请说明 <span style="color: var(--color-error);">*</span>
          </label>
          <textarea id="apply-description" class="textarea-field" placeholder="描述您的相关经验和优势..." style="min-height: 100px;"></textarea>
        </div>
        
        <!-- 报价 -->
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-primary); margin-bottom: 8px;">
            报价 <span style="color: var(--color-error);">*</span>
          </label>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 18px; color: var(--text-primary);">¥</span>
            <input id="apply-price" type="number" class="input-field" placeholder="输入您的报价" style="flex: 1;">
          </div>
        </div>
        
        <!-- 预计工期 -->
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-primary); margin-bottom: 8px;">
            预计工期 <span style="color: var(--color-error);">*</span>
          </label>
          <div id="duration-selector" style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${['1周', '2周', '1个月', '2个月', '灵活'].map((d, i) => `
              <div class="duration-option ${i === 0 ? 'active' : ''}" data-duration="${d}" style="padding: 8px 16px; background: ${i === 0 ? 'var(--color-primary-bg)' : 'var(--color-gray-100)'}; border: 1px solid ${i === 0 ? 'var(--color-primary)' : 'var(--color-gray-200)'}; border-radius: 8px; font-size: 14px; color: ${i === 0 ? 'var(--color-primary)' : 'var(--text-primary)'}; cursor: pointer; transition: all 0.2s;">
                ${d}
              </div>
            `).join('')}
          </div>
        </div>
        
        <!-- 相关作品 -->
        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-primary); margin-bottom: 8px;">
            相关作品
          </label>
          <div id="file-upload-area" style="border: 2px dashed var(--color-gray-300); border-radius: 12px; padding: 32px 16px; text-align: center; cursor: pointer;">
            <div style="width: 48px; height: 48px; background: var(--color-gray-100); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </div>
            <div style="font-size: 14px; color: var(--text-secondary);">点击上传作品文件</div>
            <div style="font-size: 12px; color: var(--text-tertiary); margin-top: 4px;">支持 JPG、PNG、PDF 格式</div>
          </div>
        </div>
      </div>
      
      </div>
      <!-- Bottom Action Bar -->
      <div style="flex-shrink: 0; background: var(--bg-card); padding: 12px 16px; box-shadow: 0 -2px 10px rgba(0,0,0,0.08); z-index: 100;">
        <button class="btn btn-primary btn-large btn-full" id="submit-apply-btn">
          提交申请
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  // Duration selector
  const durationOptions = document.querySelectorAll('.duration-option');
  durationOptions.forEach(option => {
    option.addEventListener('click', () => {
      durationOptions.forEach(o => {
        o.classList.remove('active');
        o.style.background = 'var(--color-gray-100)';
        o.style.borderColor = 'var(--color-gray-200)';
        o.style.color = 'var(--text-primary)';
      });
      option.classList.add('active');
      option.style.background = 'var(--color-primary-bg)';
      option.style.borderColor = 'var(--color-primary)';
      option.style.color = 'var(--color-primary)';
    });
  });
  
  // File upload area
  const fileUploadArea = document.getElementById('file-upload-area');
  if (fileUploadArea) {
    fileUploadArea.addEventListener('click', () => {
      showToast('文件上传功能演示中');
    });
  }
  
  // Submit button
  const submitBtn = document.getElementById('submit-apply-btn');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const description = document.getElementById('apply-description')?.value;
      const price = document.getElementById('apply-price')?.value;
      
      if (!description || !price) {
        showToast('请填写必填项');
        return;
      }
      
      showToast('申请已提交');
      setTimeout(() => {
        goBack();
      }, 1000);
    });
  }
}
