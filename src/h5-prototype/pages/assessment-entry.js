/**
 * Assessment Entry Page Module
 * Entry point for career assessment flow
 */

import { navigate } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  container.innerHTML = `
    <div class="assessment-entry-page" style="min-height: 100%; background: var(--bg-page); padding: 16px;">
      <!-- Hero Section -->
      <div class="hero-section" style="text-align: center; padding: 32px 16px;">
        <div class="hero-icon" style="
          width: 120px;
          height: 120px;
          margin: 0 auto 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #FF4059 0%, #FF667A 50%, #3397FF 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 48px;
          box-shadow: 0 8px 32px rgba(255, 64, 89, 0.3);
        ">
          ${icon('target', 56, 'white')}
        </div>
        <h1 style="
          font-size: var(--font-size-2xl);
          font-weight: var(--font-weight-bold);
          color: var(--text-primary);
          margin-bottom: 8px;
        ">发现你的职业方向</h1>
        <p style="
          font-size: var(--font-size-base);
          color: var(--text-secondary);
        ">通过AI智能评估，找到最适合你的职业路径</p>
      </div>
      
      <!-- Feature Items -->
      <div class="features-section" style="
        display: flex;
        justify-content: center;
        gap: 24px;
        padding: 16px 0;
        margin-bottom: 24px;
      ">
        <div class="feature-item" style="text-align: center;">
          <div style="
            width: 48px;
            height: 48px;
            margin: 0 auto 8px;
            border-radius: 12px;
            background: var(--color-primary-bg);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
          ">${icon('clock', 24, 'var(--color-primary)')}</div>
          <div style="
            font-size: var(--font-size-sm);
            color: var(--text-secondary);
            font-weight: var(--font-weight-medium);
          ">5分钟快速评估</div>
        </div>
        <div class="feature-item" style="text-align: center;">
          <div style="
            width: 48px;
            height: 48px;
            margin: 0 auto 8px;
            border-radius: 12px;
            background: var(--color-secondary-bg);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
          ">${icon('chart-up', 24, 'var(--color-secondary)')}</div>
          <div style="
            font-size: var(--font-size-sm);
            color: var(--text-secondary);
            font-weight: var(--font-weight-medium);
          ">技能雷达图</div>
        </div>
        <div class="feature-item" style="text-align: center;">
          <div style="
            width: 48px;
            height: 48px;
            margin: 0 auto 8px;
            border-radius: 12px;
            background: var(--color-accent-bg);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
          ">${icon('target', 24, 'var(--color-accent)')}</div>
          <div style="
            font-size: var(--font-size-sm);
            color: var(--text-secondary);
            font-weight: var(--font-weight-medium);
          ">个性化学习路径</div>
        </div>
      </div>
      
      <!-- Assessment Overview Card -->
      <div class="overview-card" style="
        background: var(--bg-card);
        border-radius: 16px;
        padding: 20px;
        margin-bottom: 32px;
        box-shadow: var(--shadow-sm);
      ">
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          font-size: var(--font-size-sm);
          color: var(--text-secondary);
        ">
          <div style="display: flex; align-items: center; gap: 6px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--color-primary)">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
            </svg>
            <span>预计时长 5分钟</span>
          </div>
          <div style="width: 1px; height: 16px; background: var(--color-gray-300);"></div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--color-primary)">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
            </svg>
            <span>5个阶段</span>
          </div>
          <div style="width: 1px; height: 16px; background: var(--color-gray-300);"></div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--color-primary)">
              <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
            </svg>
            <span>生成专属报告</span>
          </div>
        </div>
      </div>
      
      <!-- Action Buttons -->
      <div class="action-section" style="padding: 0 16px;">
        <button id="start-assessment-btn" class="btn btn-primary btn-large btn-full" style="margin-bottom: 16px;">
          开始评估
        </button>
        <button id="skip-assessment-btn" class="btn btn-text btn-full" style="color: var(--text-tertiary);">
          跳过，稍后再做
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  // Start assessment button
  const startBtn = document.getElementById('start-assessment-btn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      navigate('assessment-chat');
    });
  }
  
  // Skip button
  const skipBtn = document.getElementById('skip-assessment-btn');
  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      navigate('home');
    });
  }
}
