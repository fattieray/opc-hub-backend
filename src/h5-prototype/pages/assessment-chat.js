/**
 * Assessment Chat Page Module
 * Interactive AI-driven career assessment with 5 stages
 */

import { mockAssessmentScript } from '../js/mock-data.js';
import { navigate, showToast } from '../js/utils.js';
import { icon } from '../js/icons.js';
import { agentChat, checkBackendHealth, isUsingMock, clearAgentSession, ApiError } from '../js/api.js';

// Local state for the assessment flow
let currentStage = 0;
let currentMessageIndex = 0;
let chatMessages = [];
let isTyping = false;
let liveMode = false;
let sessionId = null;

export function render(container, params) {
  // Reset state
  currentStage = 0;
  currentMessageIndex = 0;
  chatMessages = [];
  isTyping = false;
  
  container.innerHTML = `
    <div class="assessment-chat-page" style="
      min-height: 100%;
      background: var(--bg-page);
      display: flex;
      flex-direction: column;
      position: relative;
    ">
      <!-- Mode Badge -->
      <div id="mode-badge" style="position: absolute; top: 8px; right: 12px; font-size: 10px; padding: 2px 8px; border-radius: 10px; background: var(--color-gray-100); color: var(--text-tertiary);">Demo</div>
      <!-- Step Indicator -->
      <div class="step-indicator" style="
        background: var(--bg-card);
        padding: 16px;
        border-bottom: 1px solid var(--color-gray-100);
      ">
        ${renderStepIndicator()}
      </div>
      
      <!-- Chat Area -->
      <div id="chat-messages" class="chat-messages" style="
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      ">
        <!-- Messages will be dynamically added here -->
      </div>
      
      <!-- Quick Replies -->
      <div id="quick-replies" class="quick-replies" style="
        background: var(--bg-card);
        padding: 12px 16px;
        border-top: 1px solid var(--color-gray-100);
      ">
        <!-- Quick replies will be dynamically added here -->
      </div>
      
      <!-- Input Bar -->
      <div class="input-bar" style="
        background: var(--bg-card);
        padding: 12px 16px;
        border-top: 1px solid var(--color-gray-100);
        display: flex;
        gap: 12px;
        align-items: center;
      ">
        <input 
          type="text" 
          id="chat-input" 
          class="input-field" 
          placeholder="输入消息..."
          style="flex: 1;"
        >
        <button id="send-btn" style="
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--color-primary);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        ">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  // Bind send button
  const sendBtn = document.getElementById('send-btn');
  const chatInput = document.getElementById('chat-input');

  if (sendBtn && chatInput) {
    sendBtn.addEventListener('click', () => {
      const text = chatInput.value.trim();
      if (text) {
        handleUserMessage(text);
        chatInput.value = '';
      }
    });

    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const text = chatInput.value.trim();
        if (text) {
          handleUserMessage(text);
          chatInput.value = '';
        }
      }
    });
  }

  // Check backend and start appropriate flow
  checkBackendHealth().then(available => {
    liveMode = available;
    updateModeBadge(available);
    if (liveMode) {
      startLiveFlow();
    } else {
      startAssessmentFlow(); // existing mock flow
    }
  });
}

function renderStepIndicator() {
  const stages = mockAssessmentScript.stages;
  const stageNames = stages.map(s => s.name);
  
  return stageNames.map((name, index) => {
    let dotClass = 'step-dot';
    let lineClass = 'step-line';
    
    if (index < currentStage) {
      dotClass += ' completed';
      lineClass += ' completed';
    } else if (index === currentStage) {
      dotClass += ' active';
    }
    
    const isLast = index === stageNames.length - 1;
    
    return `
      <div class="step-item">
        <div class="${dotClass}"></div>
        <span style="
          font-size: var(--font-size-xs);
          color: ${index <= currentStage ? 'var(--color-primary)' : 'var(--text-tertiary)'};
          font-weight: ${index === currentStage ? 'var(--font-weight-semibold)' : 'var(--font-weight-normal)'};
        ">${name}</span>
        ${!isLast ? `<div class="${lineClass}"></div>` : ''}
      </div>
    `;
  }).join('');
}

function startAssessmentFlow() {
  // Show first agent message with typing animation
  showTypingIndicator(() => {
    addAgentMessage(mockAssessmentScript.stages[0].agentMessages[0]);
    currentMessageIndex = 1;
    
    // Continue with remaining messages in stage 1
    setTimeout(() => {
      showTypingIndicator(() => {
        addAgentMessage(mockAssessmentScript.stages[0].agentMessages[1]);
        
        setTimeout(() => {
          showTypingIndicator(() => {
            addAgentMessage(mockAssessmentScript.stages[0].agentMessages[2]);
            showQuickReplies(mockAssessmentScript.stages[0].quickReplies);
          });
        }, 800);
      });
    }, 800);
  });
}

function showTypingIndicator(callback) {
  isTyping = true;
  const chatMessagesEl = document.getElementById('chat-messages');
  
  if (!chatMessagesEl) {
    isTyping = false;
    if (callback) callback();
    return;
  }
  
  const typingId = 'typing-' + Date.now();
  const typingHtml = `
    <div id="${typingId}" class="chat-bubble-agent">
      <div class="chat-bubble-agent-avatar" style="background: var(--color-secondary-bg);">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--color-secondary)">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
        </svg>
      </div>
      <div class="chat-bubble-agent-content">
        <div class="chat-bubble-agent-name">AI助手</div>
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>
  `;
  
  chatMessagesEl.insertAdjacentHTML('beforeend', typingHtml);
  scrollToBottom();
  
  // Remove typing indicator and show message after delay
  setTimeout(() => {
    const typingEl = document.getElementById(typingId);
    if (typingEl) {
      typingEl.remove();
    }
    isTyping = false;
    if (callback) callback();
  }, 1000);
}

function addAgentMessage(text) {
  const chatMessagesEl = document.getElementById('chat-messages');
  if (!chatMessagesEl) return;
  
  const messageHtml = `
    <div class="chat-bubble-agent" style="animation: fadeIn 0.3s ease;">
      <div class="chat-bubble-agent-avatar" style="background: var(--color-secondary-bg);">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--color-secondary)">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
        </svg>
      </div>
      <div class="chat-bubble-agent-content">
        <div class="chat-bubble-agent-name">AI助手</div>
        <div class="chat-bubble-agent-message">${text}</div>
      </div>
    </div>
  `;
  
  chatMessagesEl.insertAdjacentHTML('beforeend', messageHtml);
  scrollToBottom();
}

function addUserMessage(text) {
  const chatMessagesEl = document.getElementById('chat-messages');
  if (!chatMessagesEl) return;
  
  const messageHtml = `
    <div class="chat-bubble-user" style="animation: fadeIn 0.3s ease;">
      <div class="chat-bubble-user-message">${text}</div>
    </div>
  `;
  
  chatMessagesEl.insertAdjacentHTML('beforeend', messageHtml);
  scrollToBottom();
}

function showQuickReplies(replies) {
  const quickRepliesContainer = document.getElementById('quick-replies');
  if (!quickRepliesContainer) return;
  
  const repliesHtml = `
    <div class="quick-reply-row" style="justify-content: center; flex-wrap: wrap;">
      ${replies.map(reply => `
        <button class="quick-reply-chip" data-reply="${reply}">${reply}</button>
      `).join('')}
    </div>
  `;
  
  quickRepliesContainer.innerHTML = repliesHtml;
  
  // Bind click handlers
  const chips = quickRepliesContainer.querySelectorAll('.quick-reply-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const reply = chip.dataset.reply;
      handleUserMessage(reply);
    });
  });
}

function handleUserMessage(text) {
  addUserMessage(text);

  const quickRepliesContainer = document.getElementById('quick-replies');
  if (quickRepliesContainer) quickRepliesContainer.innerHTML = '';

  if (liveMode) {
    handleLiveReply(text);
  } else {
    setTimeout(() => advanceToNextStage(), 500);
  }
}

function advanceToNextStage() {
  currentStage++;
  
  // Update step indicator
  const stepIndicator = document.querySelector('.step-indicator');
  if (stepIndicator) {
    stepIndicator.innerHTML = renderStepIndicator();
  }
  
  // Check if assessment is complete
  if (currentStage >= mockAssessmentScript.stages.length) {
    showCompletionCard();
    return;
  }
  
  // Show next stage messages
  const stage = mockAssessmentScript.stages[currentStage];
  
  // Show first message of new stage
  showTypingIndicator(() => {
    addAgentMessage(stage.agentMessages[0]);
    
    // If there are more messages, continue
    if (stage.agentMessages.length > 1) {
      setTimeout(() => {
        showTypingIndicator(() => {
          addAgentMessage(stage.agentMessages[1]);
          
          // Show quick replies after all messages
          setTimeout(() => {
            showQuickReplies(stage.quickReplies);
          }, 500);
        });
      }, 800);
    } else {
      // Show quick replies after single message
      setTimeout(() => {
        showQuickReplies(stage.quickReplies);
      }, 500);
    }
  });
}

function showCompletionCard() {
  const chatMessagesEl = document.getElementById('chat-messages');
  const quickRepliesContainer = document.getElementById('quick-replies');
  
  // Clear quick replies
  if (quickRepliesContainer) {
    quickRepliesContainer.innerHTML = '';
  }
  
  // Show completion card
  const completionHtml = `
    <div class="completion-card" style="
      background: var(--bg-card);
      border-radius: 16px;
      padding: 24px;
      margin: 16px 0;
      text-align: center;
      box-shadow: var(--shadow-md);
      animation: slideUp 0.5s ease;
    ">
      <div style="
        width: 64px;
        height: 64px;
        margin: 0 auto 16px;
        border-radius: 50%;
        background: var(--color-success-bg);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32px;
      ">${icon('check-circle', 32, 'var(--color-success)')}</div>
      <h3 style="
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-semibold);
        color: var(--text-primary);
        margin-bottom: 8px;
      ">评估完成！</h3>
      <p style="
        font-size: var(--font-size-base);
        color: var(--text-secondary);
        margin-bottom: 20px;
      ">你的专属职业报告已生成</p>
      <button id="view-report-btn" class="btn btn-primary btn-full">
        查看报告
      </button>
    </div>
  `;
  
  if (chatMessagesEl) {
    chatMessagesEl.insertAdjacentHTML('beforeend', completionHtml);
    scrollToBottom();
  }
  
  // Bind view report button
  const viewReportBtn = document.getElementById('view-report-btn');
  if (viewReportBtn) {
    viewReportBtn.addEventListener('click', () => {
      navigate('career-report');
    });
  }
}

function scrollToBottom() {
  const chatMessages = document.getElementById('chat-messages');
  if (chatMessages) {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

// ============ Live Mode Functions ============

async function startLiveFlow() {
  showTypingIndicator(async () => {
    try {
      const result = await agentChat('career', 'start', null);
      sessionId = result.session_id;

      // Update step indicator from API
      if (result.structured_data?.current_stage !== undefined) {
        currentStage = result.structured_data.current_stage - 1; // 0-indexed
        updateStepIndicatorUI();
      }

      addAgentMessage(result.response);

      if (result.structured_data?.is_complete) {
        showLiveReport(result.structured_data.report);
      } else if (result.suggestions?.length > 0) {
        showQuickReplies(result.suggestions);
      }
    } catch (err) {
      showToast('AI暂时不可用，使用演示模式');
      liveMode = false;
      updateModeBadge(false);
      startAssessmentFlow();
    }
  });
}

async function handleLiveReply(message) {
  showLiveTyping();
  try {
    const result = await agentChat('career', message, sessionId);
    removeLiveTyping();

    // Update stage
    if (result.structured_data?.current_stage !== undefined) {
      currentStage = result.structured_data.current_stage - 1;
      updateStepIndicatorUI();
    }

    addAgentMessage(result.response);

    // Check completion
    if (result.structured_data?.is_complete) {
      showLiveReport(result.structured_data.report);
      return;
    }

    // Show next options
    if (result.suggestions?.length > 0) {
      showQuickReplies(result.suggestions);
    }
  } catch (err) {
    removeLiveTyping();
    showToast('请求失败，请重试');
  }
}

function showLiveTyping() {
  const chatMessagesEl = document.getElementById('chat-messages');
  if (!chatMessagesEl) return;

  const typingHtml = `
    <div id="live-typing" class="chat-bubble-agent">
      <div class="chat-bubble-agent-avatar" style="background: var(--color-secondary-bg);">
        ${icon('robot', 20, 'var(--color-secondary)')}
      </div>
      <div class="chat-bubble-agent-content">
        <div class="chat-bubble-agent-name">AI助手</div>
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>
  `;
  chatMessagesEl.insertAdjacentHTML('beforeend', typingHtml);
  scrollToBottom();
}

function removeLiveTyping() {
  const el = document.getElementById('live-typing');
  if (el) el.remove();
}

function showLiveReport(report) {
  if (!report) {
    showCompletionCard(); // fallback to basic completion
    return;
  }

  const chatMessagesEl = document.getElementById('chat-messages');
  const quickRepliesContainer = document.getElementById('quick-replies');
  if (quickRepliesContainer) quickRepliesContainer.innerHTML = '';

  const radar = report.skill_radar || {};
  const radarDimensions = [
    { key: 'technical', label: '技术能力' },
    { key: 'creative', label: '创意能力' },
    { key: 'analytical', label: '分析能力' },
    { key: 'communication', label: '沟通能力' },
    { key: 'leadership', label: '领导力' }
  ];

  const reportHtml = `
    <div class="career-report-card" style="background: var(--bg-card); border-radius: 16px; padding: 20px; margin: 12px 0; box-shadow: var(--shadow-md);">
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 16px;">
        <div style="font-size: 18px; font-weight: 700; color: var(--text-primary);">${icon('target', 20, 'var(--color-primary)')} 职业规划报告</div>
        <div style="font-size: 13px; color: var(--text-tertiary); margin-top: 4px;">基于AI评估生成</div>
      </div>

      <!-- Positioning -->
      <div style="background: var(--color-primary-bg); border-radius: 12px; padding: 16px; margin-bottom: 16px; text-align: center;">
        <div style="font-size: 14px; color: var(--text-secondary); margin-bottom: 4px;">推荐定位</div>
        <div style="font-size: 20px; font-weight: 700; color: var(--color-primary);">${report.positioning || '全栈数字营销师'}</div>
        <div style="font-size: 12px; color: var(--text-tertiary); margin-top: 4px;">${report.positioning_description || ''}</div>
        <div style="margin-top: 8px;">
          <span style="display: inline-block; padding: 4px 12px; background: var(--color-primary); color: white; border-radius: 12px; font-size: 12px;">匹配度 ${report.match_score || 0}%</span>
        </div>
      </div>

      <!-- Skill Radar (horizontal bars) -->
      <div style="margin-bottom: 16px;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 10px;">${icon('chart-up', 16)} 技能评估</div>
        ${radarDimensions.map(d => `
          <div style="display: flex; align-items: center; margin-bottom: 8px;">
            <span style="width: 60px; font-size: 12px; color: var(--text-secondary);">${d.label}</span>
            <div style="flex: 1; height: 8px; background: var(--color-gray-100); border-radius: 4px; overflow: hidden;">
              <div style="width: ${radar[d.key] || 0}%; height: 100%; background: var(--color-primary); border-radius: 4px;"></div>
            </div>
            <span style="width: 32px; text-align: right; font-size: 12px; color: var(--text-primary); font-weight: 600;">${radar[d.key] || 0}</span>
          </div>
        `).join('')}
      </div>

      <!-- Career Options -->
      ${report.career_options?.length ? `
        <div style="margin-bottom: 16px;">
          <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 10px;">${icon('briefcase', 16)} 推荐方向</div>
          ${report.career_options.map(opt => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: var(--bg-page); border-radius: 8px; margin-bottom: 6px;">
              <div>
                <div style="font-size: 14px; font-weight: 500; color: var(--text-primary);">${opt.title}</div>
                <div style="font-size: 12px; color: var(--text-tertiary);">${opt.description}</div>
              </div>
              <span style="padding: 2px 8px; background: ${opt.match >= 70 ? 'var(--color-success-bg)' : 'var(--color-warning-bg)'}; color: ${opt.match >= 70 ? 'var(--color-success)' : 'var(--color-warning)'}; border-radius: 10px; font-size: 11px; font-weight: 600;">${opt.match}%</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Learning Path -->
      ${report.recommended_path ? `
        <div style="margin-bottom: 16px;">
          <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 10px;">${icon('graduation', 16)} ${report.recommended_path.title || '学习路径'}</div>
          ${(report.recommended_path.stages || []).map((stage, i) => `
            <div style="display: flex; gap: 10px; margin-bottom: 10px;">
              <div style="width: 24px; height: 24px; border-radius: 50%; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex-shrink: 0;">${i + 1}</div>
              <div style="flex: 1;">
                <div style="font-size: 13px; font-weight: 500; color: var(--text-primary);">${stage.name} <span style="font-size: 11px; color: var(--text-tertiary);">${stage.duration}</span></div>
                <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">${(stage.courses || []).join(' · ')}</div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Summary -->
      ${report.summary ? `
        <div style="background: var(--bg-page); border-radius: 8px; padding: 12px; font-size: 13px; color: var(--text-secondary); line-height: 1.6;">
          ${report.summary}
        </div>
      ` : ''}

      <!-- Action buttons -->
      <div style="margin-top: 16px; display: flex; gap: 8px;">
        <button id="save-report-btn" class="btn btn-primary" style="flex: 1;">保存报告</button>
        <button id="start-learning-btn" class="btn btn-secondary" style="flex: 1; background: transparent; border: 1px solid var(--color-primary); color: var(--color-primary);">开始学习</button>
      </div>
    </div>
  `;

  if (chatMessagesEl) {
    chatMessagesEl.insertAdjacentHTML('beforeend', reportHtml);
    scrollToBottom();
  }

  // Bind buttons
  document.getElementById('save-report-btn')?.addEventListener('click', () => showToast('报告已保存'));
  document.getElementById('start-learning-btn')?.addEventListener('click', () => navigate('learning-hub'));
}

function updateStepIndicatorUI() {
  const stepIndicator = document.querySelector('.step-indicator');
  if (stepIndicator) {
    stepIndicator.innerHTML = renderStepIndicator();
  }
}

function updateModeBadge(isLive) {
  const badge = document.getElementById('mode-badge');
  if (badge) {
    badge.textContent = isLive ? 'AI' : 'Demo';
    badge.style.background = isLive ? 'var(--color-success-bg)' : 'var(--color-gray-100)';
    badge.style.color = isLive ? 'var(--color-success)' : 'var(--text-tertiary)';
  }
}
