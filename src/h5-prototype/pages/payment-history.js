/**
 * Payment History Page Module
 * Transaction history list
 */

import { mockTransactions } from '../js/mock-data.js';
import { navigate, showToast } from '../js/utils.js';
import { icon } from '../js/icons.js';

// Current filter state
let currentFilter = 'all';

export function render(container, params) {
  container.innerHTML = `
    <div class="payment-history-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Filter Tabs -->
      <div class="transaction-filter-tabs" id="filter-tabs">
        <div class="transaction-filter-tab active" data-filter="all">全部</div>
        <div class="transaction-filter-tab" data-filter="paid">已支付</div>
        <div class="transaction-filter-tab" data-filter="escrow_held">托管中</div>
        <div class="transaction-filter-tab" data-filter="released">已释放</div>
        <div class="transaction-filter-tab" data-filter="refunded">已退款</div>
      </div>

      <!-- Transaction List -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;" id="transaction-list">
        ${renderTransactionList('all')}
      </div>
    </div>
  `;
}

export function init(params) {
  // Filter tab click handlers
  const filterTabs = document.querySelectorAll('.transaction-filter-tab');
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Update active state
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Filter transactions
      const filter = tab.dataset.filter;
      currentFilter = filter;
      const listContainer = document.getElementById('transaction-list');
      if (listContainer) {
        listContainer.innerHTML = renderTransactionList(filter);
        bindTransactionEvents();
      }
    });
  });

  bindTransactionEvents();
}

function bindTransactionEvents() {
  // Transaction item click - toggle detail
  const items = document.querySelectorAll('.transaction-item');
  items.forEach(item => {
    item.addEventListener('click', () => {
      const detail = item.querySelector('.transaction-detail');
      if (detail) {
        const isVisible = detail.style.display !== 'none';
        detail.style.display = isVisible ? 'none' : 'block';
      }
    });
  });

  // Refund button
  const refundBtns = document.querySelectorAll('.refund-btn');
  refundBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      showToast('退款申请已提交');
    });
  });

  // View group buy button
  const viewGbBtns = document.querySelectorAll('.view-gb-btn');
  viewGbBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const groupBuyId = btn.dataset.gbid;
      if (groupBuyId) {
        navigate('group-buy-detail', { id: groupBuyId });
      }
    });
  });
}

function renderTransactionList(filter) {
  let transactions = [...mockTransactions];

  // Apply filter
  if (filter !== 'all') {
    transactions = transactions.filter(t => t.status === filter);
  }

  if (transactions.length === 0) {
    return `
      <div class="empty-state" style="height: 100%;">
        <div class="empty-state-icon">${icon('package', 48, 'var(--text-tertiary)')}</div>
        <div class="empty-state-title">暂无交易记录</div>
        <div class="empty-state-desc">您还没有相关交易记录</div>
      </div>
    `;
  }

  return transactions.map(t => renderTransactionItem(t)).join('');
}

function renderTransactionItem(transaction) {
  const statusConfig = {
    paid: { label: '已支付', class: 'paid' },
    escrow_held: { label: '托管中', class: 'escrow_held' },
    released: { label: '已释放', class: 'released' },
    refunded: { label: '已退款', class: 'refunded' }
  };

  const config = statusConfig[transaction.status] || statusConfig.paid;
  const methodIcon = transaction.method === 'wechat_pay' ? icon('phone', 14, '#22C55E') : icon('laptop', 14, '#3397FF');
  const methodName = transaction.method === 'wechat_pay' ? '微信支付' : '支付宝';

  return `
    <div class="transaction-item" data-id="${transaction.id}">
      <div class="transaction-header">
        <div>
          <div class="transaction-title">${transaction.title}</div>
          <div class="transaction-date">${transaction.paid_at} · ${methodIcon} ${methodName}</div>
        </div>
        <div style="text-align: right;">
          <div class="transaction-amount">¥${transaction.total}</div>
          <span class="transaction-status ${config.class}">${config.label}</span>
        </div>
      </div>

      ${transaction.escrow ? `
        <div class="transaction-detail" style="display: none;">
          <div style="margin-bottom: 12px;">
            <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 8px;">托管状态</div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: var(--text-secondary);">托管金额</span>
              <span style="color: var(--text-primary);">¥${transaction.escrow.held}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 13px;">
              <span style="color: var(--text-secondary);">已释放</span>
              <span style="color: var(--color-success);">¥${transaction.escrow.released}</span>
            </div>
          </div>

          <div style="margin-bottom: 12px;">
            <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 8px;">释放条件进度</div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span style="font-size: 12px; color: var(--text-tertiary);">里程碑</span>
              <div style="flex: 1; height: 6px; background: var(--color-gray-200); border-radius: 3px; overflow: hidden;">
                <div style="height: 100%; width: ${(transaction.escrow.conditions.milestones_done / transaction.escrow.conditions.milestones_total) * 100}%; background: var(--color-success); border-radius: 3px;"></div>
              </div>
              <span style="font-size: 12px; color: var(--text-secondary);">${transaction.escrow.conditions.milestones_done}/${transaction.escrow.conditions.milestones_total}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 12px; color: var(--text-tertiary);">出勤率</span>
              <div style="flex: 1; height: 6px; background: var(--color-gray-200); border-radius: 3px; overflow: hidden;">
                <div style="height: 100%; width: ${Math.min(transaction.escrow.conditions.attendance_current, 100)}%; background: ${transaction.escrow.conditions.attendance_current >= transaction.escrow.conditions.attendance_threshold ? 'var(--color-success)' : 'var(--color-warning)'}; border-radius: 3px;"></div>
              </div>
              <span style="font-size: 12px; color: var(--text-secondary);">${transaction.escrow.conditions.attendance_current}%</span>
            </div>
          </div>

          <div style="display: flex; gap: 8px;">
            ${transaction.group_buy_id ? `
              <button class="btn btn-secondary btn-small view-gb-btn" data-gb-id="${transaction.group_buy_id}" style="flex: 1;">查看详情</button>
            ` : ''}
            ${transaction.status === 'escrow_held' ? `
              <button class="btn btn-text btn-small refund-btn" style="color: var(--color-error);">申请退款</button>
            ` : ''}
          </div>
        </div>
      ` : `
        <div class="transaction-detail" style="display: none;">
          <div style="font-size: 13px; color: var(--text-secondary);">
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span>课程费用</span>
              <span>¥${transaction.amount}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>平台服务费</span>
              <span>¥${transaction.fee}</span>
            </div>
          </div>
          ${transaction.status === 'refunded' ? `
            <div style="margin-top: 12px;">
              <button class="btn btn-text btn-small" style="color: var(--text-secondary);">查看退款详情</button>
            </div>
          ` : ''}
        </div>
      `}
    </div>
  `;
}
