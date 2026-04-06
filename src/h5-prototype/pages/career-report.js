/**
 * Career Report Page Module
 * Displays career assessment results with radar chart and recommendations
 */

import { mockCareerReport, mockCourses } from '../js/mock-data.js';
import { navigate, generateStarRating, formatNumber } from '../js/utils.js';

export function render(container, params) {
  container.innerHTML = `
    <div class="career-report-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
      <!-- Career Direction Card -->
      <div class="direction-card" style="
        background: linear-gradient(135deg, #FF4059 0%, #FF667A 100%);
        margin: 16px;
        border-radius: 16px;
        padding: 24px;
        color: white;
      ">
        <div style="
          font-size: var(--font-size-sm);
          opacity: 0.9;
          margin-bottom: 8px;
        ">推荐职业方向</div>
        <h2 style="
          font-size: var(--font-size-xl);
          font-weight: var(--font-weight-bold);
          margin-bottom: 12px;
        ">${mockCareerReport.direction}</h2>
        <p style="
          font-size: var(--font-size-base);
          opacity: 0.9;
          line-height: var(--line-height-relaxed);
        ">${mockCareerReport.summary}</p>
        <div style="
          display: flex;
          gap: 16px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.2);
        ">
          <div>
            <div style="font-size: var(--font-size-xs); opacity: 0.8;">薪资范围</div>
            <div style="font-size: var(--font-size-md); font-weight: var(--font-weight-semibold);">${mockCareerReport.salaryRange}</div>
          </div>
          <div>
            <div style="font-size: var(--font-size-xs); opacity: 0.8;">相关职位</div>
            <div style="font-size: var(--font-size-md); font-weight: var(--font-weight-semibold);">${formatNumber(mockCareerReport.jobCount)}+</div>
          </div>
        </div>
      </div>
      
      <!-- Radar Chart Section -->
      <div class="radar-section" id="radar-section" style="
        background: var(--bg-card);
        margin: 16px;
        border-radius: 16px;
        padding: 20px;
        box-shadow: var(--shadow-sm);
        cursor: pointer;
      ">
        <h3 style="
          font-size: var(--font-size-lg);
          font-weight: var(--font-weight-semibold);
          color: var(--text-primary);
          margin-bottom: 16px;
          text-align: center;
        ">技能雷达图</h3>
        <div class="radar-chart-container" style="
          display: flex;
          justify-content: center;
          margin-bottom: 16px;
        ">
          ${renderRadarChart()}
        </div>
        <div style="text-align: center; font-size: 12px; color: var(--text-tertiary);">点击查看详细分析</div>
      </div>
      
      <!-- Detailed Scores Section -->
      <div class="scores-section" style="
        background: var(--bg-card);
        margin: 16px;
        border-radius: 16px;
        padding: 20px;
        box-shadow: var(--shadow-sm);
      ">
        <h3 style="
          font-size: var(--font-size-lg);
          font-weight: var(--font-weight-semibold);
          color: var(--text-primary);
          margin-bottom: 16px;
        ">详细评分</h3>
        ${renderDetailedScores()}
      </div>
      
      <!-- Recommended Learning Paths -->
      <div class="paths-section" style="
        background: var(--bg-card);
        margin: 16px;
        border-radius: 16px;
        padding: 20px;
        box-shadow: var(--shadow-sm);
      ">
        <h3 style="
          font-size: var(--font-size-lg);
          font-weight: var(--font-weight-semibold);
          color: var(--text-primary);
          margin-bottom: 16px;
        ">推荐学习路径</h3>
        ${renderLearningPaths()}
      </div>
      
      </div>
      <!-- Bottom Actions -->
      <div class="bottom-actions" style="
        flex-shrink: 0;
        background: var(--bg-card);
        padding: 16px;
        display: flex;
        gap: 12px;
        box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
      ">
        <button id="retake-btn" class="btn btn-secondary" style="flex: 1;">
          重新评估
        </button>
        <button id="share-btn" class="btn btn-primary" style="flex: 1;">
          分享报告
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  // Retake assessment button
  const retakeBtn = document.getElementById('retake-btn');
  if (retakeBtn) {
    retakeBtn.addEventListener('click', () => {
      navigate('assessment-entry');
    });
  }
  
  // Share report button
  const shareBtn = document.getElementById('share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      // Show share toast
      const toast = document.createElement('div');
      toast.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 16px 32px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 10000;
        animation: fadeIn 0.3s ease;
      `;
      toast.textContent = '报告链接已复制到剪贴板';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }, 2000);
    });
  }
  
  // Course card click handlers
  const courseCards = document.querySelectorAll('.recommended-course-card');
  courseCards.forEach(card => {
    card.addEventListener('click', () => {
      const courseId = card.dataset.courseId;
      if (courseId) {
        navigate('course-detail', { id: courseId });
      }
    });
  });

  // Radar section click handler - navigate to learning hub for course recommendations
  const radarSection = document.getElementById('radar-section');
  if (radarSection) {
    radarSection.addEventListener('click', () => {
      navigate('learning-hub');
    });
  }
}

function renderRadarChart() {
  const { labels, values } = mockCareerReport.radarData;
  const size = 220;
  const center = size / 2;
  const radius = 80;
  const levels = 5;
  const maxValue = 100;
  const angleStep = (Math.PI * 2) / labels.length;
  
  // Generate grid polygons
  let gridPolygons = '';
  for (let i = 1; i <= levels; i++) {
    const levelRadius = (radius / levels) * i;
    const points = [];
    for (let j = 0; j < labels.length; j++) {
      const angle = j * angleStep - Math.PI / 2;
      const x = center + levelRadius * Math.cos(angle);
      const y = center + levelRadius * Math.sin(angle);
      points.push(`${x},${y}`);
    }
    gridPolygons += `<polygon points="${points.join(' ')}" fill="none" stroke="#E0E0E0" stroke-width="1"/>`;
  }
  
  // Generate axis lines
  let axisLines = '';
  for (let i = 0; i < labels.length; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    axisLines += `<line x1="${center}" y1="${center}" x2="${x}" y2="${y}" stroke="#E0E0E0" stroke-width="1"/>`;
  }
  
  // Generate data polygon
  const dataPoints = [];
  for (let i = 0; i < values.length; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const valueRadius = (values[i] / maxValue) * radius;
    const x = center + valueRadius * Math.cos(angle);
    const y = center + valueRadius * Math.sin(angle);
    dataPoints.push(`${x},${y}`);
  }
  const dataPolygon = `<polygon points="${dataPoints.join(' ')}" fill="rgba(255, 64, 89, 0.3)" stroke="#FF4059" stroke-width="2"/>`;
  
  // Generate data points
  let dataCircles = '';
  for (let i = 0; i < values.length; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const valueRadius = (values[i] / maxValue) * radius;
    const x = center + valueRadius * Math.cos(angle);
    const y = center + valueRadius * Math.sin(angle);
    dataCircles += `<circle cx="${x}" cy="${y}" r="4" fill="#FF4059"/>`;
  }
  
  // Generate labels
  let labelElements = '';
  for (let i = 0; i < labels.length; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const labelRadius = radius + 20;
    const x = center + labelRadius * Math.cos(angle);
    const y = center + labelRadius * Math.sin(angle);
    labelElements += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="#757575">${labels[i]}</text>`;
  }
  
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      ${gridPolygons}
      ${axisLines}
      ${dataPolygon}
      ${dataCircles}
      ${labelElements}
    </svg>
  `;
}

function renderDetailedScores() {
  return mockCareerReport.detailedScores.map(item => {
    const getProgressColor = (score) => {
      if (score >= 80) return 'var(--color-success)';
      if (score >= 60) return 'var(--color-primary)';
      if (score >= 40) return 'var(--color-warning)';
      return 'var(--color-error)';
    };
    
    return `
      <div class="score-item" style="margin-bottom: 16px;">
        <div style="
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        ">
          <span style="
            font-size: var(--font-size-base);
            color: var(--text-primary);
            font-weight: var(--font-weight-medium);
          ">${item.skill}</span>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="
              font-size: var(--font-size-sm);
              color: ${getProgressColor(item.score)};
              font-weight: var(--font-weight-semibold);
            ">${item.score}分</span>
            <span class="tag ${item.score >= 80 ? 'tag-success' : item.score >= 60 ? 'tag-primary' : 'tag-warning'}" style="font-size: 10px;">
              ${item.level}
            </span>
          </div>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="
            width: ${item.score}%;
            background: ${getProgressColor(item.score)};
          "></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderLearningPaths() {
  return mockCareerReport.recommendedPaths.map((path, index) => {
    // Find course details for recommended courses
    const pathCourses = path.courses.map(courseTitle => {
      return mockCourses.find(c => c.title.includes(courseTitle)) || null;
    }).filter(Boolean);
    
    return `
      <div class="path-card" style="
        background: var(--color-gray-100);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 12px;
      ">
        <div style="
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        ">
          <div style="
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: var(--gradient-primary);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 14px;
            font-weight: var(--font-weight-bold);
          ">${index + 1}</div>
          <div>
            <div style="
              font-size: var(--font-size-base);
              font-weight: var(--font-weight-semibold);
              color: var(--text-primary);
            ">${path.title}</div>
            <div style="
              font-size: var(--font-size-xs);
              color: var(--text-tertiary);
            ">预计学习周期：${path.time}</div>
          </div>
        </div>
        <p style="
          font-size: var(--font-size-sm);
          color: var(--text-secondary);
          margin-bottom: 12px;
          line-height: var(--line-height-normal);
        ">${path.description}</p>
        <div style="
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        ">
          ${pathCourses.map(course => `
            <div class="recommended-course-card" data-course-id="${course.id}" style="
              background: var(--bg-card);
              border-radius: 8px;
              padding: 10px 12px;
              cursor: pointer;
              flex: 1;
              min-width: 140px;
              border: 1px solid var(--color-gray-200);
              transition: all 0.2s ease;
            " onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--color-gray-200)'">
              <div style="
                font-size: var(--font-size-sm);
                font-weight: var(--font-weight-medium);
                color: var(--text-primary);
                margin-bottom: 4px;
              ">${course.title}</div>
              <div style="
                font-size: var(--font-size-xs);
                color: ${course.price === 0 ? 'var(--color-success)' : 'var(--color-primary)'};
                font-weight: var(--font-weight-semibold);
              ">${course.price === 0 ? '免费' : `¥${course.price}`}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
}
