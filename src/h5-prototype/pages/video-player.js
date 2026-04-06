/**
 * Video Player Page Module
 * Video lesson player with navigation and lesson list
 */

import { mockCourses } from '../js/mock-data.js';
import { navigate, getQueryParams, showToast, goBack } from '../js/utils.js';
import { icon } from '../js/icons.js';

let course = null;
let currentLessonIndex = 0;
let isLessonListVisible = false;
let isCompleted = false;

export function render(container, params) {
  // Get params
  const { courseId, lessonId } = params;
  
  // Find course
  course = mockCourses.find(c => c.id === parseInt(courseId));
  
  if (!course) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 64px 24px;">
        <div class="empty-state-icon">${icon('book', 48, 'var(--text-tertiary)')}</div>
        <div class="empty-state-title">课程未找到</div>
        <div class="empty-state-desc">该课程不存在或已被删除</div>
        <button onclick="window.history.back()" class="btn btn-primary" style="margin-top: 20px;">
          返回
        </button>
      </div>
    `;
    return;
  }
  
  // Set current lesson
  currentLessonIndex = parseInt(lessonId) || 0;
  if (currentLessonIndex < 0) currentLessonIndex = 0;
  if (currentLessonIndex >= course.lessons.length) currentLessonIndex = course.lessons.length - 1;
  
  // Reset state
  isLessonListVisible = false;
  isCompleted = false;
  
  const currentLesson = course.lessons[currentLessonIndex];
  
  container.innerHTML = `
    <div class="video-player-page" style="min-height: 100%; background: var(--bg-page); display: flex; flex-direction: column;">
      <!-- Video Area -->
      <div class="video-area" style="
        position: relative;
        width: 100%;
        aspect-ratio: 16/9;
        background: #000;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <!-- Video Placeholder -->
        <div class="video-placeholder" style="
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        ">
          <!-- Play Button -->
          <div class="play-button" style="
            width: 72px;
            height: 72px;
            border-radius: 50%;
            background: rgba(255, 64, 89, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.2s ease, background 0.2s ease;
          " onmouseover="this.style.transform='scale(1.1)'; this.style.background='rgba(255, 64, 89, 1)'" 
             onmouseout="this.style.transform='scale(1)'; this.style.background='rgba(255, 64, 89, 0.9)'">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white" style="margin-left: 4px;">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
        </div>
        
        <!-- Back Button -->
        <button onclick="window.history.back()" style="
          position: absolute;
          top: 16px;
          left: 16px;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.5);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
        ">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
        </button>
        
        <!-- Lesson List Toggle -->
        <button id="toggle-lesson-list" style="
          position: absolute;
          top: 16px;
          right: 16px;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.5);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
        ">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="M4 6h4v2H4zm0 5h4v2H4zm0 5h4v2H4zm6-10h10v2H10zm0 5h10v2H10zm0 5h10v2H10z"/>
          </svg>
        </button>
      </div>
      
      <!-- Lesson Info -->
      <div class="lesson-info" style="
        background: var(--bg-card);
        padding: 16px;
        border-bottom: 1px solid var(--color-gray-100);
      ">
        <div style="
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        ">
          <span class="tag tag-primary" style="font-size: 10px;">第 ${currentLessonIndex + 1} 课</span>
          <span style="
            font-size: var(--font-size-xs);
            color: var(--text-tertiary);
            display: flex;
            align-items: center;
            gap: 4px;
          ">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
            </svg>
            ${currentLesson.duration}
          </span>
        </div>
        <h2 style="
          font-size: var(--font-size-lg);
          font-weight: var(--font-weight-semibold);
          color: var(--text-primary);
          margin-bottom: 8px;
        ">${currentLesson.title}</h2>
        <p style="
          font-size: var(--font-size-sm);
          color: var(--text-secondary);
          line-height: var(--line-height-normal);
        ">本节课将详细讲解${currentLesson.title}的核心概念和实践技巧，帮助你掌握相关知识点。</p>
      </div>
      
      <!-- Navigation Buttons -->
      <div class="navigation-buttons" style="
        background: var(--bg-card);
        padding: 16px;
        display: flex;
        gap: 12px;
        border-bottom: 1px solid var(--color-gray-100);
      ">
        <button id="prev-lesson-btn" class="btn btn-secondary" style="flex: 1;" ${currentLessonIndex === 0 ? 'disabled' : ''}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="margin-right: 4px;">
            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
          </svg>
          上一课
        </button>
        <button id="next-lesson-btn" class="btn btn-secondary" style="flex: 1;" ${currentLessonIndex === course.lessons.length - 1 ? 'disabled' : ''}>
          下一课
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 4px;">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </button>
      </div>
      
      <!-- Complete Button -->
      <div class="complete-section" style="
        background: var(--bg-card);
        padding: 16px;
        flex: 1;
      ">
        <button id="complete-btn" class="btn btn-primary btn-full" style="
          height: 50px;
          font-size: var(--font-size-md);
        ">
          <span id="complete-btn-text">标记为已完成</span>
        </button>
      </div>
      
      <!-- Collapsible Lesson List Sidebar -->
      <div id="lesson-list-sidebar" class="lesson-list-sidebar" style="
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        width: 280px;
        background: var(--bg-card);
        box-shadow: -4px 0 20px rgba(0,0,0,0.15);
        z-index: 1000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        display: flex;
        flex-direction: column;
      ">
        <!-- Sidebar Header -->
        <div style="
          padding: 16px;
          border-bottom: 1px solid var(--color-gray-100);
          display: flex;
          align-items: center;
          justify-content: space-between;
        ">
          <h3 style="
            font-size: var(--font-size-lg);
            font-weight: var(--font-weight-semibold);
            color: var(--text-primary);
          ">课程目录</h3>
          <button id="close-sidebar" style="
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: none;
            background: var(--color-gray-100);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
          ">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text-secondary)">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
        
        <!-- Lesson List -->
        <div style="
          flex: 1;
          overflow-y: auto;
          padding: 12px;
        ">
          ${course.lessons.map((lesson, index) => `
            <div class="sidebar-lesson-item" data-index="${index}" style="
              display: flex;
              align-items: center;
              gap: 12px;
              padding: 12px;
              border-radius: 8px;
              cursor: pointer;
              margin-bottom: 4px;
              background: ${index === currentLessonIndex ? 'var(--color-primary-bg)' : 'transparent'};
              border-left: 3px solid ${index === currentLessonIndex ? 'var(--color-primary)' : 'transparent'};
            ">
              <div style="
                width: 28px;
                height: 28px;
                border-radius: 50%;
                background: ${index === currentLessonIndex ? 'var(--color-primary)' : 'var(--color-gray-200)'};
                color: ${index === currentLessonIndex ? 'white' : 'var(--text-secondary)'};
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 11px;
                font-weight: var(--font-weight-semibold);
                flex-shrink: 0;
              ">${index + 1}</div>
              <div style="flex: 1; min-width: 0;">
                <div style="
                  font-size: var(--font-size-sm);
                  font-weight: ${index === currentLessonIndex ? 'var(--font-weight-semibold)' : 'var(--font-weight-normal)'};
                  color: ${index === currentLessonIndex ? 'var(--color-primary)' : 'var(--text-primary)'};
                  margin-bottom: 2px;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                ">${lesson.title}</div>
                <div style="
                  font-size: var(--font-size-xs);
                  color: var(--text-tertiary);
                ">${lesson.duration}</div>
              </div>
              ${index === currentLessonIndex ? `
                <div style="
                  width: 8px;
                  height: 8px;
                  border-radius: 50%;
                  background: var(--color-primary);
                  flex-shrink: 0;
                "></div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- Overlay -->
      <div id="sidebar-overlay" style="
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 999;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.3s ease, visibility 0.3s ease;
      "></div>
    </div>
  `;
}

export function init(params) {
  // Navigation buttons
  const prevBtn = document.getElementById('prev-lesson-btn');
  const nextBtn = document.getElementById('next-lesson-btn');
  
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentLessonIndex > 0) {
        navigate('video-player', { 
          courseId: course.id, 
          lessonId: currentLessonIndex - 1 
        });
      }
    });
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentLessonIndex < course.lessons.length - 1) {
        navigate('video-player', { 
          courseId: course.id, 
          lessonId: currentLessonIndex + 1 
        });
      }
    });
  }
  
  // Complete button
  const completeBtn = document.getElementById('complete-btn');
  if (completeBtn) {
    completeBtn.addEventListener('click', handleCompleteLesson);
  }
  
  // Lesson list toggle
  const toggleBtn = document.getElementById('toggle-lesson-list');
  const closeBtn = document.getElementById('close-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  
  if (toggleBtn) {
    toggleBtn.addEventListener('click', openSidebar);
  }
  
  if (closeBtn) {
    closeBtn.addEventListener('click', closeSidebar);
  }
  
  if (overlay) {
    overlay.addEventListener('click', closeSidebar);
  }
  
  // Sidebar lesson item click handlers
  const sidebarLessonItems = document.querySelectorAll('.sidebar-lesson-item');
  sidebarLessonItems.forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.index);
      closeSidebar();
      if (index !== currentLessonIndex) {
        setTimeout(() => {
          navigate('video-player', { 
            courseId: course.id, 
            lessonId: index 
          });
        }, 300);
      }
    });
  });
  
  // Play button click
  const playButton = document.querySelector('.play-button');
  const videoPlaceholder = document.querySelector('.video-placeholder');
  if (videoPlaceholder && playButton) {
    videoPlaceholder.addEventListener('click', () => {
      showToast('视频播放功能演示');
    });
  }
}

function handleCompleteLesson() {
  if (isCompleted) return;
  
  isCompleted = true;
  
  // Show toast
  showToast('本课已标记为完成！');
  
  // Update button
  const completeBtn = document.getElementById('complete-btn');
  const completeBtnText = document.getElementById('complete-btn-text');
  
  if (completeBtn) {
    completeBtn.style.background = 'var(--color-success)';
    completeBtn.disabled = true;
  }
  
  if (completeBtnText) {
    completeBtnText.innerHTML = `已完成 ${icon('check', 14, 'white')}`;
  }
}

function openSidebar() {
  isLessonListVisible = true;
  
  const sidebar = document.getElementById('lesson-list-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  
  if (sidebar) {
    sidebar.style.transform = 'translateX(0)';
  }
  
  if (overlay) {
    overlay.style.opacity = '1';
    overlay.style.visibility = 'visible';
  }
}

function closeSidebar() {
  isLessonListVisible = false;
  
  const sidebar = document.getElementById('lesson-list-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  
  if (sidebar) {
    sidebar.style.transform = 'translateX(100%)';
  }
  
  if (overlay) {
    overlay.style.opacity = '0';
    overlay.style.visibility = 'hidden';
  }
}
