/**
 * Group Buy Create Page Module
 * Conversational group buy creation flow
 */

import { mockGroupBuyScript } from '../js/mock-data.js';
import { navigate, showToast } from '../js/utils.js';
import { icon } from '../js/icons.js';
import { agentChat, checkBackendHealth, isUsingMock, clearAgentSession, ApiError } from '../js/api.js';

// State
let currentTurn = 0;
let answers = [];
let liveMode = false;
let sessionId = null;
let totalTurns = 7;

export function render(container, params) {
  // Reset state
  currentTurn = 0;
  answers = [];
  liveMode = false;
  sessionId = null;
  totalTurns = 7;

  container.innerHTML = `
    <div class="group-buy-create-page" style="min-height: 100%; background: var(--bg-page); display: flex; flex-direction: column; position: relative;">
      <!-- Mode Badge -->
      <div id="mode-badge" style="position: absolute; top: 8px; right: 12px; font-size: 10px; padding: 2px 8px; border-radius: 10px; background: var(--color-gray-100); color: var(--text-tertiary);">Demo</div>
      
      <!-- Step Indicator -->
      <div class="step-indicator" id="step-indicator" style="background: var(--bg-card); border-bottom: 1px solid var(--color-gray-100);">
        ${mockGroupBuyScript.turns.map((_, i) => `
          <div class="step-item" style="display: flex; align-items: center;">
            <div class="step-dot ${i === 0 ? 'active' : ''}" data-step="${i}" style="width: 10px; height: 10px; border-radius: 50%; background: ${i === 0 ? 'var(--color-primary)' : 'var(--color-gray-300)'}; ${i === 0 ? 'transform: scale(1.2);' : ''}"></div>
            ${i < mockGroupBuyScript.turns.length - 1 ? `<div class="step-line" data-line="${i}" style="width: 24px; height: 2px; background: var(--color-gray-300);"></div>` : ''}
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
          <textarea id="gb-textarea" class="textarea-field" placeholder="请详细描述你想学习的内容..." style="min-height: 80px; margin-bottom: 8px;"></textarea>
          <button class="btn btn-primary btn-full" id="submit-text-btn">提交</button>
        </div>
      </div>
    </div>
  `;
}

export function init(params) {
  checkBackendHealth().then(available => {
    liveMode = available;
    updateModeBadge(available);
    
    if (liveMode) {
      startLiveFlow();
    } else {
      startMockFlow();
    }
  });
}

function startMockFlow() {
  // Show initial agent message
  setTimeout(() => {
    showAgentMessage(mockGroupBuyScript.turns[0].agent);
    showQuickReplies(mockGroupBuyScript.turns[0].quickReplies);
  }, 300);
}

async function startLiveFlow() {
  showTypingIndicator();
  try {
    // Send initial message with group_buy mode context
    const result = await agentChat('demand', '开始', null, { mode: 'group_buy' });
    sessionId = result.session_id;
    removeTypingIndicator();
    
    if (result.structured_data?.total_turns) {
      totalTurns = result.structured_data.total_turns;
      rebuildStepIndicator(totalTurns);
    }
    
    if (result.structured_data?.current_turn !== undefined) {
      currentTurn = result.structured_data.current_turn - 1;
      updateStepIndicator();
    }
    
    showAgentMessage(result.response);
    
    // Check if this turn needs text input (description turn)
    if (result.structured_data?.turn_name === 'gb_description') {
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

async function handleLiveReply(message) {
  showUserMessage(message);
  answers.push(message); // Keep local answers for share prompt
  showTypingIndicator();
  
  try {
    const result = await agentChat('demand', message, sessionId);
    removeTypingIndicator();
    
    if (result.structured_data?.current_turn !== undefined) {
      currentTurn = result.structured_data.current_turn - 1;
      updateStepIndicator();
    }
    
    showAgentMessage(result.response);
    
    // Check completion
    if (result.structured_data?.is_complete) {
      showLiveSummaryCard(result.structured_data);
      return;
    }
    
    // Show next input
    if (result.structured_data?.turn_name === 'gb_description') {
      showTextInput();
    } else {
      showDynamicQuickReplies(result.suggestions || []);
    }
  } catch (err) {
    removeTypingIndicator();
    showToast('请求失败，请重试');
    showDynamicQuickReplies([message]);
  }
}

function showDynamicQuickReplies(suggestions) {
  const quickReplyRow = document.getElementById('quick-reply-row');
  const textInputArea = document.getElementById('text-input-area');

  if (!quickReplyRow || !textInputArea) return;

  quickReplyRow.style.display = 'flex';
  textInputArea.style.display = 'none';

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
      handleLiveReply(reply);
    });
  });
}

function showTextInput() {
  const quickReplyRow = document.getElementById('quick-reply-row');
  const textInputArea = document.getElementById('text-input-area');

  if (!quickReplyRow || !textInputArea) return;

  quickReplyRow.style.display = 'none';
  textInputArea.style.display = 'block';

  const submitBtn = document.getElementById('submit-text-btn');
  const textarea = document.getElementById('gb-textarea');

  if (submitBtn && textarea) {
    // Clear any existing click handlers by cloning the button
    const newSubmitBtn = submitBtn.cloneNode(true);
    submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);

    // Re-query the new button and textarea
    const freshSubmitBtn = document.getElementById('submit-text-btn');
    const freshTextarea = document.getElementById('gb-textarea');

    freshSubmitBtn.addEventListener('click', () => {
      const text = freshTextarea.value.trim();
      if (text) {
        handleLiveReply(text);
        freshTextarea.value = ''; // Clear the textarea
      }
    });

    // Focus the textarea
    freshTextarea.focus();
  }
}

function showLiveSummaryCard(structuredData) {
  const chatMessages = document.getElementById('chat-messages');
  const quickReplyArea = document.getElementById('quick-reply-area');

  if (!chatMessages || !quickReplyArea) return;

  // Hide quick reply area
  quickReplyArea.style.display = 'none';

  // Extract data from structured_data or use answers array as fallback
  const topic = structuredData.topic || answers[0] || '未指定';
  const description = structuredData.description || answers[1] || '未描述';
  const headcount = structuredData.target_headcount || structuredData.headcount || answers[2] || '20人';
  const priceRange = structuredData.price_range || answers[3] || '未指定';
  const instructor = structuredData.instructor_type || answers[4] || '未指定';
  const deadline = structuredData.deadline || answers[5] || '未指定';

  // Parse member count for price tiers
  const memberCount = parseInt(headcount) || 20;
  
  // Generate price tiers based on member count
  let priceTiers = [];
  if (memberCount === 10) {
    priceTiers = [{ count: 10, price: 199 }];
  } else if (memberCount === 20) {
    priceTiers = [{ count: 10, price: 249 }, { count: 20, price: 199 }];
  } else {
    priceTiers = [{ count: 20, price: 199 }, { count: 50, price: 149 }];
  }

  // Show summary card
  const cardHtml = `
    <div class="gb-summary-card" style="background: var(--bg-card); border-radius: 16px; padding: 16px; box-shadow: var(--shadow-md); margin-top: 8px; max-width: 85%; align-self: flex-start; margin-left: 44px; border: 2px solid var(--color-primary);">
      <div style="font-size: 16px; font-weight: 700; color: var(--color-primary); margin-bottom: 12px; text-align: center;">${icon('target', 18)} 拼团信息确认</div>

      <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.8;">
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">学习方向</span>
          <span style="color: var(--text-primary); font-weight: 500;">${topic}</span>
        </div>
        <div style="padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary); display: block; margin-bottom: 4px;">学习内容</span>
          <span style="color: var(--text-primary);">${description}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">目标人数</span>
          <span style="color: var(--text-primary); font-weight: 500;">${memberCount}人</span>
        </div>
        <div style="padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary); display: block; margin-bottom: 4px;">价格阶梯</span>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            ${priceTiers.map(tier => `
              <div style="display: flex; justify-content: space-between; background: var(--color-primary-bg); padding: 6px 10px; border-radius: 6px;">
                <span style="color: var(--text-secondary);">满${tier.count}人</span>
                <span style="color: var(--color-primary); font-weight: 600;">¥${tier.price}/人</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">期望价格</span>
          <span style="color: var(--text-primary);">${priceRange}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">老师要求</span>
          <span style="color: var(--text-primary);">${instructor}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0;">
          <span style="color: var(--text-tertiary);">截止时间</span>
          <span style="color: var(--text-primary);">${deadline}</span>
        </div>
      </div>

      <button class="btn btn-primary btn-full" id="confirm-gb-btn" style="margin-top: 16px;">
        确认发起拼团
      </button>
    </div>
  `;

  chatMessages.insertAdjacentHTML('beforeend', cardHtml);
  scrollToBottom();

  // Bind confirm button
  const confirmBtn = document.getElementById('confirm-gb-btn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      showToast('拼团已发起！');
      setTimeout(() => {
        showSharePrompt();
      }, 800);
    });
  }
}

function rebuildStepIndicator(count) {
  const stepIndicator = document.getElementById('step-indicator');
  if (!stepIndicator) return;
  
  stepIndicator.innerHTML = Array.from({ length: count }, (_, i) => `
    <div class="step-item" style="display: flex; align-items: center;">
      <div class="step-dot ${i === 0 ? 'active' : ''}" data-step="${i}" style="width: 10px; height: 10px; border-radius: 50%; background: ${i === 0 ? 'var(--color-primary)' : 'var(--color-gray-300)'}; ${i === 0 ? 'transform: scale(1.2);' : ''}"></div>
      ${i < count - 1 ? `<div class="step-line" data-line="${i}" style="width: 24px; height: 2px; background: var(--color-gray-300);"></div>` : ''}
    </div>
  `).join('');
}

function updateModeBadge(isLive) {
  const badge = document.getElementById('mode-badge');
  if (!badge) return;
  
  if (isLive) {
    badge.textContent = 'Live';
    badge.style.background = 'var(--color-success-bg, #d4edda)';
    badge.style.color = 'var(--color-success, #28a745)';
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
        ${icon('robot', 24)}
      </div>
      <div class="chat-bubble-agent-content" style="display: flex; flex-direction: column; gap: 2px;">
        <div class="chat-bubble-agent-name" style="font-size: 10px; color: var(--text-tertiary); margin-left: 8px;">拼团助手</div>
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
  // Re-query DOM elements each time to avoid stale references
  const quickReplyRow = document.getElementById('quick-reply-row');
  const textInputArea = document.getElementById('text-input-area');

  if (!quickReplyRow || !textInputArea) return;

  // Check if this turn requires text input by checking the turn configuration
  const currentTurnData = mockGroupBuyScript.turns[currentTurn];
  if (currentTurnData && currentTurnData.input === true) {
    // This turn requires text input, not quick replies
    quickReplyRow.style.display = 'none';
    textInputArea.style.display = 'block';

    // Re-query elements inside the text input area
    const submitBtn = document.getElementById('submit-text-btn');
    const textarea = document.getElementById('gb-textarea');

    if (submitBtn && textarea) {
      // Clear any existing click handlers by cloning the button
      const newSubmitBtn = submitBtn.cloneNode(true);
      submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);

      // Re-query the new button and textarea
      const freshSubmitBtn = document.getElementById('submit-text-btn');
      const freshTextarea = document.getElementById('gb-textarea');

      freshSubmitBtn.addEventListener('click', () => {
        const text = freshTextarea.value.trim();
        if (text) {
          if (liveMode) {
            handleLiveReply(text);
          } else {
            answers.push(text);
            showUserMessage(text);
            freshTextarea.value = ''; // Clear the textarea
            textInputArea.style.display = 'none';
            quickReplyRow.style.display = 'flex';
            advanceToNextTurn();
          }
        }
      });

      // Focus the textarea
      freshTextarea.focus();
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
  if (liveMode) {
    handleLiveReply(reply);
    return;
  }
  
  // Add user message
  showUserMessage(reply);
  answers.push(reply);

  // Check if this is the last turn
  if (currentTurn === mockGroupBuyScript.turns.length - 1) {
    showSummaryCard();
    return;
  }

  advanceToNextTurn();
}

function advanceToNextTurn() {
  currentTurn++;
  updateStepIndicator();

  if (currentTurn < mockGroupBuyScript.turns.length) {
    // Show typing indicator
    showTypingIndicator();

    setTimeout(() => {
      removeTypingIndicator();
      showAgentMessage(mockGroupBuyScript.turns[currentTurn].agent);
      showQuickReplies(mockGroupBuyScript.turns[currentTurn].quickReplies);
    }, 800);
  }
}

function showTypingIndicator() {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;

  const typingHtml = `
    <div id="typing-indicator" class="chat-bubble-agent" style="display: flex; gap: 8px; max-width: 80%; align-self: flex-start;">
      <div class="chat-bubble-agent-avatar" style="width: 36px; height: 36px; border-radius: 50%; background: var(--color-secondary-bg); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        ${icon('robot', 24)}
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

function showSummaryCard() {
  const chatMessages = document.getElementById('chat-messages');
  const quickReplyArea = document.getElementById('quick-reply-area');

  if (!chatMessages || !quickReplyArea) return;

  // Hide quick reply area
  quickReplyArea.style.display = 'none';

  // Parse member count from answer
  const memberCount = answers[2].includes('10') ? 10 : answers[2].includes('20') ? 20 : 50;
  const priceRange = answers[3];

  // Generate price tiers based on member count
  let priceTiers = [];
  if (memberCount === 10) {
    priceTiers = [{ count: 10, price: 199 }];
  } else if (memberCount === 20) {
    priceTiers = [{ count: 10, price: 249 }, { count: 20, price: 199 }];
  } else {
    priceTiers = [{ count: 20, price: 199 }, { count: 50, price: 149 }];
  }

  // Show summary card
  const cardHtml = `
    <div class="gb-summary-card" style="background: var(--bg-card); border-radius: 16px; padding: 16px; box-shadow: var(--shadow-md); margin-top: 8px; max-width: 85%; align-self: flex-start; margin-left: 44px; border: 2px solid var(--color-primary);">
      <div style="font-size: 16px; font-weight: 700; color: var(--color-primary); margin-bottom: 12px; text-align: center;">${icon('target', 18)} 拼团信息确认</div>

      <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.8;">
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">学习方向</span>
          <span style="color: var(--text-primary); font-weight: 500;">${answers[0]}</span>
        </div>
        <div style="padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary); display: block; margin-bottom: 4px;">学习内容</span>
          <span style="color: var(--text-primary);">${answers[1]}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">目标人数</span>
          <span style="color: var(--text-primary); font-weight: 500;">${memberCount}人</span>
        </div>
        <div style="padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary); display: block; margin-bottom: 4px;">价格阶梯</span>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            ${priceTiers.map(tier => `
              <div style="display: flex; justify-content: space-between; background: var(--color-primary-bg); padding: 6px 10px; border-radius: 6px;">
                <span style="color: var(--text-secondary);">满${tier.count}人</span>
                <span style="color: var(--color-primary); font-weight: 600;">¥${tier.price}/人</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">期望价格</span>
          <span style="color: var(--text-primary);">${priceRange}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-gray-100);">
          <span style="color: var(--text-tertiary);">老师要求</span>
          <span style="color: var(--text-primary);">${answers[4]}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 8px 0;">
          <span style="color: var(--text-tertiary);">截止时间</span>
          <span style="color: var(--text-primary);">${answers[5]}</span>
        </div>
      </div>

      <button class="btn btn-primary btn-full" id="confirm-gb-btn" style="margin-top: 16px;">
        确认发起拼团
      </button>
    </div>
  `;

  chatMessages.insertAdjacentHTML('beforeend', cardHtml);
  scrollToBottom();

  // Bind confirm button
  const confirmBtn = document.getElementById('confirm-gb-btn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      showToast('拼团已发起！');
      setTimeout(() => {
        showSharePrompt();
      }, 800);
    });
  }
}

function showSharePrompt() {
  const chatMessages = document.getElementById('chat-messages');
  const quickReplyArea = document.getElementById('quick-reply-area');

  if (!chatMessages) return;

  // Scroll to show the new content
  const sharePromptHtml = `
    <div class="share-prompt-card" style="background: var(--bg-card); border-radius: 16px; padding: 20px; box-shadow: var(--shadow-md); margin-top: 16px; max-width: 85%; align-self: flex-start; margin-left: 44px; border: 2px solid var(--color-primary); text-align: center;">
      <div style="font-size: 40px; margin-bottom: 12px;">${icon('celebration', 40)}</div>
      <div style="font-size: 16px; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">拼团发起成功！</div>
      <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.5;">
        分享拼团，邀请更多人加入<br>
        人数越多，价格越优惠哦～
      </div>
      
      <button class="btn btn-primary btn-full" id="generate-poster-btn" style="margin-bottom: 12px;">
        ${icon('share', 16)} 生成邀请海报
      </button>
      
      <button class="btn btn-secondary btn-full" id="skip-share-btn" style="background: transparent; border: 1px solid var(--color-gray-300); color: var(--text-secondary);">
        稍后再说
      </button>
    </div>
  `;

  chatMessages.insertAdjacentHTML('beforeend', sharePromptHtml);
  scrollToBottom();

  // Bind generate poster button
  const generatePosterBtn = document.getElementById('generate-poster-btn');
  if (generatePosterBtn) {
    generatePosterBtn.addEventListener('click', () => {
      window.location.hash = '#/share-poster?type=group_buy&id=new';
    });
  }

  // Bind skip button
  const skipShareBtn = document.getElementById('skip-share-btn');
  if (skipShareBtn) {
    skipShareBtn.addEventListener('click', () => {
      navigate('group-buy-detail', { id: 1 });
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
