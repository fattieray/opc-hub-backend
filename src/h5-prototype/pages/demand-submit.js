/**
 * Demand Submit Page Module
 * Interactive demand submission with step-by-step chat interface
 */

import { mockDemandScript } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar } from '../js/utils.js';
import { icon } from '../js/icons.js';
import { agentChat, checkBackendHealth, isUsingMock, clearAgentSession, ApiError } from '../js/api.js';

// State
let currentTurn = 0;
let answers = [];
let chatMessages = [];
let liveMode = false;
let sessionId = null;
let totalTurns = 6; // Updated from API response

export function render(container, params) {
  // Reset state
  currentTurn = 0;
  answers = [];
  chatMessages = [];
  liveMode = false;
  sessionId = null;
  totalTurns = 6;
  
  container.innerHTML = `
    <div class="demand-submit-page" style="min-height: 100%; background: var(--bg-page); display: flex; flex-direction: column; position: relative;">
      <!-- Mode Badge -->
      <div id="mode-badge" style="position: absolute; top: 8px; right: 12px; font-size: 10px; padding: 2px 8px; border-radius: 10px; background: var(--color-gray-100); color: var(--text-tertiary); z-index: 10;">Demo</div>
      <!-- Step Indicator -->
      <div class="step-indicator" id="step-indicator" style="background: var(--bg-card); border-bottom: 1px solid var(--color-gray-100);">
        ${mockDemandScript.turns.map((_, i) => `
          <div class="step-item" style="display: flex; align-items: center;">
            <div class="step-dot ${i < currentTurn ? 'completed' : i === currentTurn ? 'active' : ''}" style="width: 10px; height: 10px; border-radius: 50%; background: ${i < currentTurn ? 'var(--color-success)' : i === currentTurn ? 'var(--color-primary)' : 'var(--color-gray-300)'}; ${i === currentTurn ? 'transform: scale(1.2);' : ''}"></div>
            ${i < mockDemandScript.turns.length - 1 ? `<div class="step-line ${i < currentTurn ? 'completed' : ''}" style="width: 24px; height: 2px; background: ${i < currentTurn ? 'var(--color-success)' : 'var(--color-gray-300)'};"></div>` : ''}
          </div>
        `).join('')}
      </div>
      
      <!-- Chat Container -->
      <div id="chat-container" style="flex: 1; overflow-y: auto; padding: 16px;">
        <div id="chat-messages" class="chat-container" style="display: flex; flex-direction: column; gap: 12px;">
        </div>
      </div>
      
      <!-- Quick Replies -->
      <div id="quick-reply-area" style="background: var(--bg-card); border-top: 1px solid var(--color-gray-100); padding: 12px 16px;">
        <div id="quick-reply-row" class="quick-reply-row" style="display: flex; gap: 8px; overflow-x: auto;">
        </div>
        <!-- Text input area (hidden by default) -->
        <div id="text-input-area" style="display: none;">
          <textarea id="demand-textarea" class="textarea-field" placeholder="请描述您的项目需求..." style="min-height: 80px; margin-bottom: 8px;"></textarea>
          <button class="btn btn-primary btn-full" id="submit-text-btn">提交</button>
        </div>
      </div>
    </div>
  `;
}

export function init(params) {
  // Check backend and start appropriate flow
  checkBackendHealth().then(available => {
    liveMode = available;
    updateModeBadge(available);
    
    if (liveMode) {
      // Clear any existing session for fresh start
      clearAgentSession('demand');
      startLiveFlow();
    } else {
      // Fall back to mock script
      startMockFlow();
    }
  });
}

/**
 * Start live API flow - real agent conversation
 */
async function startLiveFlow() {
  showTypingIndicator();
  try {
    const result = await agentChat('demand', '开始', null);
    sessionId = result.session_id;
    removeTypingIndicator();
    
    // Update total turns from response
    if (result.structured_data?.total_turns) {
      totalTurns = result.structured_data.total_turns;
      rebuildStepIndicator(totalTurns);
    }
    
    // Update step indicator
    if (result.structured_data?.current_turn !== undefined) {
      currentTurn = result.structured_data.current_turn - 1; // 0-indexed
      updateStepIndicator();
    }
    
    showAgentMessage(result.response);
    
    // Check if this turn needs text input
    if (result.structured_data?.turn_name === 'description') {
      showTextInput();
    } else {
      showDynamicQuickReplies(result.suggestions || []);
    }
  } catch (err) {
    removeTypingIndicator();
    showToast('AI暂时不可用，使用演示模式');
    liveMode = false;
    updateModeBadge(false);
    startMockFlow();
  }
}

/**
 * Start mock flow - demo script conversation
 */
function startMockFlow() {
  // Show initial agent message (mock)
  setTimeout(() => {
    showAgentMessage(mockDemandScript.turns[0].agent);
    showQuickReplies(mockDemandScript.turns[0].quickReplies);
  }, 300);
}

/**
 * Handle live reply from user
 */
async function handleLiveReply(message) {
  showUserMessage(message);
  showTypingIndicator();
  
  try {
    const result = await agentChat('demand', message, sessionId);
    removeTypingIndicator();
    
    // Update turn state
    if (result.structured_data?.current_turn !== undefined) {
      currentTurn = result.structured_data.current_turn - 1;
      updateStepIndicator();
    }
    
    showAgentMessage(result.response);
    
    // Check completion
    if (result.structured_data?.is_complete) {
      showLiveConfirmationCard(result.structured_data);
      return;
    }
    
    // Show next input
    if (result.structured_data?.turn_name === 'description') {
      showTextInput();
    } else {
      showDynamicQuickReplies(result.suggestions || []);
    }
  } catch (err) {
    removeTypingIndicator();
    showToast('请求失败，请重试');
    // Show retry options
    showDynamicQuickReplies([message]);
  }
}

/**
 * Show dynamic quick replies from API suggestions
 */
function showDynamicQuickReplies(suggestions) {
  const quickReplyRow = document.getElementById('quick-reply-row');
  const textInputArea = document.getElementById('text-input-area');
  
  if (!quickReplyRow || !textInputArea) return;
  
  quickReplyRow.style.display = 'flex';
  textInputArea.style.display = 'none';
  
  if (!suggestions || suggestions.length === 0) {
    suggestions = ['继续']; // Fallback
  }
  
  quickReplyRow.innerHTML = suggestions.map(reply => `
    <div class="quick-reply-chip" data-reply="${reply}" style="flex-shrink: 0; padding: 8px 16px; background: var(--bg-card); border: 1px solid var(--color-gray-300); border-radius: 20px; font-size: 14px; color: var(--text-primary); cursor: pointer;">
      ${reply}
    </div>
  `).join('');
  
  // Bind click events
  const chips = quickReplyRow.querySelectorAll('.quick-reply-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const reply = chip.dataset.reply;
      handleQuickReply(reply);
    });
  });
}

/**
 * Show text input for description turn
 */
function showTextInput() {
  const quickReplyRow = document.getElementById('quick-reply-row');
  const textInputArea = document.getElementById('text-input-area');
  
  if (!quickReplyRow || !textInputArea) return;
  
  quickReplyRow.style.display = 'none';
  textInputArea.style.display = 'block';
  
  const submitBtn = document.getElementById('submit-text-btn');
  const textarea = document.getElementById('demand-textarea');
  
  if (submitBtn && textarea) {
    // Remove existing listener
    const newBtn = submitBtn.cloneNode(true);
    submitBtn.parentNode.replaceChild(newBtn, submitBtn);
    
    newBtn.addEventListener('click', () => {
      const text = textarea.value.trim();
      if (text) {
        if (liveMode) {
          handleLiveReply(text);
        } else {
          answers.push(text);
          showUserMessage(text);
          textInputArea.style.display = 'none';
          quickReplyRow.style.display = 'flex';
          advanceToNextTurn();
        }
        textarea.value = '';
      }
    });
  }
}

/**
 * Show confirmation card from live API data
 */
function showLiveConfirmationCard(structuredData) {
  const chatMessages = document.getElementById('chat-messages');
  const quickReplyArea = document.getElementById('quick-reply-area');
  
  if (!chatMessages || !quickReplyArea) return;
  
  // Hide quick reply area
  quickReplyArea.style.display = 'none';
  
  const orderData = structuredData.order || structuredData;
  
  // Show confirmation card with data from API
  const cardHtml = `
    <div class="confirmation-card" style="background: var(--bg-card); border-radius: 16px; padding: 16px; box-shadow: var(--shadow-md); margin-top: 8px; max-width: 85%; align-self: flex-start; margin-left: 44px;">
      <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">${icon('clipboard', 18, 'var(--color-primary)')} 需求确认</div>
      <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.8;">
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">服务类型</span>
          <span style="color: var(--text-primary);">${orderData.category || '未选择'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">项目描述</span>
          <span style="color: var(--text-primary); max-width: 150px; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${orderData.description || '未填写'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">预算范围</span>
          <span style="color: var(--text-primary);">${orderData.budget || '未选择'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">项目周期</span>
          <span style="color: var(--text-primary);">${orderData.timeline || '未选择'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0;">
          <span style="color: var(--text-tertiary);">额外技能</span>
          <span style="color: var(--text-primary);">${orderData.skills || '不需要'}</span>
        </div>
      </div>
      <button class="btn btn-primary btn-full" id="confirm-submit-btn" style="margin-top: 16px;">
        确认发布
      </button>
    </div>
  `;
  
  chatMessages.insertAdjacentHTML('beforeend', cardHtml);
  scrollToBottom();
  
  // Bind confirm button
  const confirmBtn = document.getElementById('confirm-submit-btn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      showToast('需求已发布');
      // Clear the session after successful submission
      clearAgentSession('demand');
      setTimeout(() => {
        navigate('order-hall');
      }, 1000);
    });
  }
}

/**
 * Rebuild step indicator for dynamic turn count
 */
function rebuildStepIndicator(count) {
  const stepIndicator = document.getElementById('step-indicator');
  if (!stepIndicator) return;
  
  let dotsHtml = '';
  for (let i = 0; i < count; i++) {
    dotsHtml += `
      <div class="step-item" style="display: flex; align-items: center;">
        <div class="step-dot" style="width: 10px; height: 10px; border-radius: 50%; background: var(--color-gray-300);"></div>
        ${i < count - 1 ? '<div class="step-line" style="width: 24px; height: 2px; background: var(--color-gray-300);"></div>' : ''}
      </div>
    `;
  }
  stepIndicator.innerHTML = dotsHtml;
}

/**
 * Update mode badge appearance
 */
function updateModeBadge(isLive) {
  const badge = document.getElementById('mode-badge');
  if (!badge) return;
  
  if (isLive) {
    badge.textContent = 'Live';
    badge.style.background = 'var(--color-success-bg, #E8F5E9)';
    badge.style.color = 'var(--color-success)';
  } else {
    badge.textContent = 'Demo';
    badge.style.background = 'var(--color-gray-100)';
    badge.style.color = 'var(--text-tertiary)';
  }
}

function showAgentMessage(content) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  
  const messageHtml = `
    <div class="chat-bubble-agent" style="display: flex; gap: 8px; max-width: 80%; align-self: flex-start;">
      <div class="chat-bubble-agent-avatar" style="width: 36px; height: 36px; border-radius: 50%; background: var(--color-secondary-bg); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        ${icon('robot', 20, 'var(--color-secondary)')}
      </div>
      <div class="chat-bubble-agent-content" style="display: flex; flex-direction: column; gap: 2px;">
        <div class="chat-bubble-agent-name" style="font-size: 10px; color: var(--text-tertiary); margin-left: 8px;">需求助手</div>
        <div class="chat-bubble-agent-message" style="background: var(--color-gray-100); color: var(--text-primary); padding: 10px 14px; border-radius: 4px 16px 16px 16px; font-size: 14px; line-height: 1.5;">
          ${content}
        </div>
      </div>
    </div>
  `;
  
  chatMessages.insertAdjacentHTML('beforeend', messageHtml);
  scrollToBottom();
}

function showUserMessage(content) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  
  const messageHtml = `
    <div class="chat-bubble-user" style="display: flex; max-width: 80%; align-self: flex-end;">
      <div class="chat-bubble-user-message" style="background: var(--color-primary); color: white; padding: 10px 14px; border-radius: 16px 16px 4px 16px; font-size: 14px; line-height: 1.5;">
        ${content}
      </div>
    </div>
  `;
  
  chatMessages.insertAdjacentHTML('beforeend', messageHtml);
  scrollToBottom();
}

function showQuickReplies(replies) {
  const quickReplyRow = document.getElementById('quick-reply-row');
  const textInputArea = document.getElementById('text-input-area');
  
  if (!quickReplyRow || !textInputArea) return;
  
  // Check if this is turn 2 (description input)
  if (currentTurn === 1) {
    quickReplyRow.style.display = 'none';
    textInputArea.style.display = 'block';
    
    const submitBtn = document.getElementById('submit-text-btn');
    const textarea = document.getElementById('demand-textarea');
    
    if (submitBtn && textarea) {
      submitBtn.onclick = () => {
        const text = textarea.value.trim();
        if (text) {
          answers.push(text);
          showUserMessage(text);
          textInputArea.style.display = 'none';
          quickReplyRow.style.display = 'flex';
          advanceToNextTurn();
        }
      };
    }
  } else {
    quickReplyRow.style.display = 'flex';
    textInputArea.style.display = 'none';
    
    quickReplyRow.innerHTML = replies.map(reply => `
      <div class="quick-reply-chip" data-reply="${reply}" style="flex-shrink: 0; padding: 8px 16px; background: var(--bg-card); border: 1px solid var(--color-gray-300); border-radius: 20px; font-size: 14px; color: var(--text-primary); cursor: pointer;">
        ${reply}
      </div>
    `).join('');
    
    // Bind click events
    const chips = quickReplyRow.querySelectorAll('.quick-reply-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        const reply = chip.dataset.reply;
        handleQuickReply(reply);
      });
    });
  }
}

function handleQuickReply(reply) {
  // Route through live or mock based on mode
  if (liveMode) {
    handleLiveReply(reply);
    return;
  }
  
  // Mock mode logic below
  // Add user message
  showUserMessage(reply);
  answers.push(reply);
  
  // Check for confirmation (last turn)
  if (currentTurn === mockDemandScript.turns.length - 1 && reply === '确认发布') {
    showConfirmationCard();
    return;
  }
  
  if (reply === '再修改一下') {
    // Go back to beginning
    currentTurn = 0;
    answers = [];
    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages) {
      chatMessages.innerHTML = '';
    }
    updateStepIndicator();
    setTimeout(() => {
      showAgentMessage(mockDemandScript.turns[0].agent);
      showQuickReplies(mockDemandScript.turns[0].quickReplies);
    }, 300);
    return;
  }
  
  advanceToNextTurn();
}

function advanceToNextTurn() {
  currentTurn++;
  updateStepIndicator();
  
  if (currentTurn < mockDemandScript.turns.length) {
    // Show typing indicator
    showTypingIndicator();
    
    setTimeout(() => {
      removeTypingIndicator();
      showAgentMessage(mockDemandScript.turns[currentTurn].agent);
      showQuickReplies(mockDemandScript.turns[currentTurn].quickReplies);
    }, 1000);
  }
}

function showTypingIndicator() {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  
  const typingHtml = `
    <div id="typing-indicator" class="chat-bubble-agent" style="display: flex; gap: 8px; max-width: 80%; align-self: flex-start;">
      <div class="chat-bubble-agent-avatar" style="width: 36px; height: 36px; border-radius: 50%; background: var(--color-secondary-bg); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        ${icon('robot', 20, 'var(--color-secondary)')}
      </div>
      <div class="typing-indicator" style="display: flex; align-items: center; gap: 4px; padding: 12px 14px; background: var(--color-gray-100); border-radius: 4px 16px 16px 16px;">
        <div class="typing-dot" style="width: 8px; height: 8px; background: var(--text-tertiary); border-radius: 50%; animation: typingBounce 1.4s infinite ease-in-out both;"></div>
        <div class="typing-dot" style="width: 8px; height: 8px; background: var(--text-tertiary); border-radius: 50%; animation: typingBounce 1.4s infinite ease-in-out both; animation-delay: -0.16s;"></div>
        <div class="typing-dot" style="width: 8px; height: 8px; background: var(--text-tertiary); border-radius: 50%; animation: typingBounce 1.4s infinite ease-in-out both; animation-delay: -0.32s;"></div>
      </div>
    </div>
  `;
  
  chatMessages.insertAdjacentHTML('beforeend', typingHtml);
  scrollToBottom();
}

function removeTypingIndicator() {
  const typingIndicator = document.getElementById('typing-indicator');
  if (typingIndicator) {
    typingIndicator.remove();
  }
}

function showConfirmationCard() {
  const chatMessages = document.getElementById('chat-messages');
  const quickReplyArea = document.getElementById('quick-reply-area');
  
  if (!chatMessages || !quickReplyArea) return;
  
  // Hide quick reply area
  quickReplyArea.style.display = 'none';
  
  // Show confirmation card
  const cardHtml = `
    <div class="confirmation-card" style="background: var(--bg-card); border-radius: 16px; padding: 16px; box-shadow: var(--shadow-md); margin-top: 8px; max-width: 85%; align-self: flex-start; margin-left: 44px;">
      <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">${icon('clipboard', 18, 'var(--color-primary)')} 需求确认</div>
      <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.8;">
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">服务类型</span>
          <span style="color: var(--text-primary);">${answers[0] || '未选择'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">项目描述</span>
          <span style="color: var(--text-primary); max-width: 150px; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${answers[1] || '未填写'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">预算范围</span>
          <span style="color: var(--text-primary);">${answers[2] || '未选择'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">项目周期</span>
          <span style="color: var(--text-primary);">${answers[3] || '未选择'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0;">
          <span style="color: var(--text-tertiary);">额外技能</span>
          <span style="color: var(--text-primary);">${answers[4] || '不需要'}</span>
        </div>
      </div>
      <button class="btn btn-primary btn-full" id="confirm-submit-btn" style="margin-top: 16px;">
        确认发布
      </button>
    </div>
  `;
  
  chatMessages.insertAdjacentHTML('beforeend', cardHtml);
  scrollToBottom();
  
  // Bind confirm button
  const confirmBtn = document.getElementById('confirm-submit-btn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      showToast('需求已发布');
      setTimeout(() => {
        navigate('order-hall');
      }, 1000);
    });
  }
}

function updateStepIndicator() {
  const dots = document.querySelectorAll('.step-dot');
  const lines = document.querySelectorAll('.step-line');
  
  dots.forEach((dot, i) => {
    if (i < currentTurn) {
      dot.style.background = 'var(--color-success)';
      dot.classList.add('completed');
      dot.classList.remove('active');
    } else if (i === currentTurn) {
      dot.style.background = 'var(--color-primary)';
      dot.style.transform = 'scale(1.2)';
      dot.classList.add('active');
    } else {
      dot.style.background = 'var(--color-gray-300)';
      dot.style.transform = 'scale(1)';
    }
  });
  
  lines.forEach((line, i) => {
    if (i < currentTurn) {
      line.style.background = 'var(--color-success)';
    } else {
      line.style.background = 'var(--color-gray-300)';
    }
  });
}

function scrollToBottom() {
  const chatContainer = document.getElementById('chat-container');
  if (chatContainer) {
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }
}
