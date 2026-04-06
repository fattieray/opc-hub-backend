/**
 * Order Detail Page Module
 */

import { mockOrders } from '../js/mock-data.js';
import { navigate, generateAvatar, showToast } from '../js/utils.js';

export function render(container, params) {
  const orderId = parseInt(params.id) || 1;
  const order = mockOrders.find(o => o.id === orderId) || mockOrders[0];
  
  container.innerHTML = `
    <div class="order-detail-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
      <!-- Order Info Card -->
      <div class="card" style="margin: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
          <h1 style="font-size: 18px; font-weight: 600; color: var(--text-primary); flex: 1; margin-right: 8px;">${order.title}</h1>
          <span class="tag tag-secondary">${order.category}</span>
        </div>
        
        <p style="font-size: 14px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px;">${order.description}</p>
        
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="font-size: 14px; color: var(--text-tertiary);">预算范围</span>
            <span style="font-size: 16px; font-weight: 600; color: var(--color-primary);">${order.budget}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="font-size: 14px; color: var(--text-tertiary);">项目周期</span>
            <span style="font-size: 14px; color: var(--text-primary);">${order.timeline}</span>
          </div>
        </div>
        
        <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--color-gray-100);">
          <span style="font-size: 12px; color: var(--text-tertiary);">所需技能</span>
          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px;">
            ${order.skills.map(skill => `<span class="tag tag-primary">${skill}</span>`).join('')}
          </div>
        </div>
      </div>
      
      <!-- Publisher Info -->
      <div class="card" style="margin: 0 16px 16px;">
        <div style="font-size: 12px; color: var(--text-tertiary); margin-bottom: 12px;">发布方</div>
        <div style="display: flex; align-items: center; gap: 12px;">
          ${generateAvatar(order.publisher.name, 48)}
          <div style="flex: 1;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="font-size: 16px; font-weight: 600; color: var(--text-primary);">${order.publisher.name}</span>
              <span style="display: inline-flex; align-items: center; gap: 2px; padding: 2px 6px; background: var(--color-success-bg); color: var(--color-success); font-size: 10px; border-radius: 4px;">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                已认证
              </span>
            </div>
            <div style="font-size: 14px; color: var(--text-secondary); margin-top: 2px;">${order.publisher.company}</div>
          </div>
        </div>
      </div>
      
      <!-- Application Count -->
      <div class="card" style="margin: 0 16px 16px; text-align: center; padding: 20px;">
        <div style="font-size: 28px; font-weight: 700; color: var(--color-primary);">${order.applicantCount}</div>
        <div style="font-size: 14px; color: var(--text-secondary); margin-top: 4px;">已有 ${order.applicantCount} 人申请</div>
      </div>
      
      </div>
      <!-- Bottom Action Bar -->
      <div style="flex-shrink: 0; background: var(--bg-card); padding: 12px 16px; box-shadow: 0 -2px 10px rgba(0,0,0,0.08); z-index: 100;">
        <button class="btn btn-primary btn-large btn-full" id="apply-btn">
          立即申请
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  const applyBtn = document.getElementById('apply-btn');
  const orderId = parseInt(params.id) || 1;
  
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      navigate('order-apply', { orderId });
    });
  }
}
