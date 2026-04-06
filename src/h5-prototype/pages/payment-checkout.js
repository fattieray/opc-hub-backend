/**
 * Payment Checkout Page Module
 * Payment confirmation and checkout flow
 */

import { mockGroupBuys, mockGroupBuyMembers } from '../js/mock-data.js';
import { navigate, showToast } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  const groupBuyId = parseInt(params.group_buy_id) || 1;
  const groupBuy = mockGroupBuys.find(gb => gb.id === groupBuyId) || mockGroupBuys[0];
  const members = mockGroupBuyMembers[groupBuyId] || [];

  // Calculate fees
  const courseFee = groupBuy.currentPrice;
  const serviceFee = Math.round(courseFee * 0.05);
  const total = courseFee + serviceFee;

  // Selected payment method
  let selectedMethod = 'wechat_pay';

  container.innerHTML = `
    <div class="payment-checkout-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden; padding: 16px;">

      <!-- Order Summary -->
      <div class="payment-summary">
        <div style="font-size: 16px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
          订单信息
        </div>
        <div style="display: flex; justify-content: space-between; align-items: flex-start; padding: 12px; background: var(--color-gray-100); border-radius: 8px;">
          <div style="flex: 1;">
            <div style="font-size: 15px; font-weight: 500; color: var(--text-primary); margin-bottom: 4px;">
              ${groupBuy.title}
            </div>
            <div style="font-size: 12px; color: var(--text-secondary);">
              ${groupBuy.category} · ${groupBuy.currentMembers}人已加入
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 18px; font-weight: 700; color: var(--color-primary);">
              ¥${groupBuy.currentPrice}
            </div>
            <div style="font-size: 12px; color: var(--text-tertiary); text-decoration: line-through;">
              ¥${groupBuy.originalPrice}
            </div>
          </div>
        </div>
      </div>

      <!-- Price Breakdown -->
      <div style="background: var(--bg-card); border-radius: 12px; padding: 16px; margin-top: 8px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
          费用明细
        </div>
        <div class="payment-breakdown">
          <div class="row">
            <span style="color: var(--text-secondary);">课程费用</span>
            <span style="color: var(--text-primary);">¥${courseFee}</span>
          </div>
          <div class="row">
            <span style="color: var(--text-secondary);">平台服务费 (5%)</span>
            <span style="color: var(--text-primary);">¥${serviceFee}</span>
          </div>
          <div class="row total">
            <span>合计</span>
            <span>¥${total}</span>
          </div>
        </div>
      </div>

      <!-- Payment Method Selector -->
      <div style="background: var(--bg-card); border-radius: 12px; padding: 16px; margin-top: 8px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
          支付方式
        </div>

        <div class="payment-method selected" data-method="wechat_pay" id="method-wechat">
          <span class="payment-method-icon">${icon('phone', 20, '#22C55E')}</span>
          <span class="payment-method-name">微信支付</span>
          <div class="payment-method-check">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
          </div>
        </div>

        <div class="payment-method" data-method="alipay" id="method-alipay">
          <span class="payment-method-icon">${icon('laptop', 20, '#3397FF')}</span>
          <span class="payment-method-name">支付宝</span>
          <div class="payment-method-check"></div>
        </div>
      </div>

      <!-- Escrow Trust Notice -->
      <div class="escrow-notice">
        <div class="escrow-notice-title">
          ${icon('lock', 20, '#1976D2')} 资金托管保障
        </div>
        <div style="font-size: 13px; color: #1976D2; line-height: 1.6;">
          资金将由平台托管，课程完成并通过考核后释放给老师
        </div>
        <ul class="escrow-conditions">
          <li>${icon('check', 14, 'currentColor')} 课程全部里程碑完成</li>
          <li>${icon('check', 14, 'currentColor')} 出勤率达到 80% 以上</li>
        </ul>
      </div>

      <!-- Escrow Release Conditions Summary -->
      <div style="background: var(--bg-card); border-radius: 12px; padding: 16px; margin-top: 8px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
          ${icon('clipboard', 18, 'var(--color-primary)')} 托管释放条件
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-secondary);">
            <span style="color: var(--color-success);">${icon('check', 14, 'var(--color-success)')}</span>
            课程全部里程碑完成
          </div>
          <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-secondary);">
            <span style="color: var(--color-success);">${icon('check', 14, 'var(--color-success)')}</span>
            出勤率达到 80% 以上
          </div>
        </div>
        <div style="margin-top: 12px; padding: 10px; background: var(--color-gray-100); border-radius: 8px; font-size: 12px; color: var(--text-tertiary);">
          ${icon('lightning', 14, 'var(--text-tertiary)')} 释放条件达成后，托管金额将自动释放给授课老师
        </div>
      </div>

      </div>
      <!-- Bottom Action Bar -->
      <div style="flex-shrink: 0; background: var(--bg-card); padding: 12px 16px; box-shadow: 0 -2px 10px rgba(0,0,0,0.08); z-index: 100;">
        <button class="btn btn-primary btn-large btn-full" id="confirm-pay-btn">
          确认支付 ¥${total}
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  const groupBuyId = parseInt(params.group_buy_id) || 1;

  // Payment method selection
  const methods = document.querySelectorAll('.payment-method');
  methods.forEach(method => {
    method.addEventListener('click', () => {
      // Remove selected from all
      methods.forEach(m => m.classList.remove('selected'));
      // Add selected to clicked
      method.classList.add('selected');
    });
  });

  // Confirm payment button
  const confirmPayBtn = document.getElementById('confirm-pay-btn');
  if (confirmPayBtn) {
    confirmPayBtn.addEventListener('click', () => {
      showToast('支付中...');

      // Simulate payment process
      setTimeout(() => {
        showToast('支付成功！');
        setTimeout(() => {
          navigate('group-buy-detail', { id: groupBuyId });
        }, 1000);
      }, 1500);
    });
  }
}
