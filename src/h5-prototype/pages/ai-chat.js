/**
 * AI Chat Page Module
 * Dynamic chat interface for different agent types
 */

import { showToast, delay } from '../js/utils.js';
import { icon } from '../js/icons.js';
import { agentChat, checkBackendHealth, isUsingMock, setMockMode, clearAgentSession, ApiError } from '../js/api.js';

// State variables
let sessionId = null;
let liveMode = false; // true = real API, false = mock

// Agent configurations
const agentConfig = {
  sales: {
    name: '销售助手',
    avatar: icon('briefcase', 24, 'var(--color-primary)'),
    greeting: [
      '你好！我是你的销售助手小销。',
      '我可以帮你解答产品定价、客户沟通、销售策略等问题。',
      '请问有什么可以帮助你的？'
    ],
    quickReplies: ['如何提高转化率', '定价策略建议', '客户跟进技巧', '其他问题']
  },
  pm: {
    name: '项目管理',
    avatar: icon('clipboard', 24, 'var(--color-secondary)'),
    greeting: [
      '你好！我是项目管理助手。',
      '我可以帮你管理项目进度、分配任务、跟踪里程碑。',
      '你想了解什么？'
    ],
    quickReplies: ['如何制定计划', '团队协作建议', '进度跟踪方法', '其他问题']
  },
  career: {
    name: '职业规划',
    avatar: icon('target', 24, 'var(--color-accent)'),
    greeting: [
      '你好！我是职业规划顾问。',
      '我可以帮你分析职业方向、提升技能、规划发展路径。',
      '让我们一起聊聊你的职业目标吧！'
    ],
    quickReplies: ['职业测评', '技能提升建议', '行业趋势分析', '其他问题']
  },
  demand: {
    name: '需求引导',
    avatar: icon('checkin', 24, 'var(--color-warning)'),
    greeting: [
      '你好！我是需求助手。',
      '我可以帮你梳理项目需求、明确目标、制定计划。',
      '请告诉我你想做什么项目？'
    ],
    quickReplies: ['发布新需求', '需求模板', '需求分析帮助', '其他问题']
  }
};

// Agent responses for demo
const agentResponses = {
  sales: [
    '提高转化率的关键在于：\n1. 了解客户痛点\n2. 提供清晰的价值主张\n3. 建立信任关系\n\n你想深入了解哪一点？',
    '定价策略需要考虑：成本、市场、竞争对手和客户价值感知。我建议采用价值定价法...',
    '客户跟进的最佳实践：及时响应、个性化沟通、提供价值而非只是推销...'
  ],
  pm: [
    '制定项目计划的步骤：\n1. 明确目标和范围\n2. 分解任务\n3. 估算时间\n4. 分配资源\n5. 设置里程碑',
    '团队协作的关键是：清晰的沟通、明确的职责、有效的工具和定期的同步会议...',
    '推荐使用甘特图或看板来跟踪项目进度，可以直观地看到任务状态和瓶颈...'
  ],
  career: [
    '建议你先进行职业测评，了解自己的优势、兴趣和价值观，这能帮你找到最适合的方向。',
    '技能提升建议：专注于2-3个核心技能，结合理论学习和实践项目，持续积累作品集。',
    '当前热门领域包括：人工智能、数据分析、内容营销等，选择与你技能匹配的方向...'
  ],
  demand: [
    '发布需求前，建议先明确：项目目标、预算范围、时间要求和期望成果。这样可以吸引更匹配的OPC。',
    '需求模板可以帮助你快速梳理项目要点，提高沟通效率。需要我提供模板吗？',
    '好的，让我来帮你分析需求。请描述你的项目背景和目标...'
  ]
};

export function render(container, params) {
  const agentType = params.agent || 'sales';
  const agent = agentConfig[agentType] || agentConfig.sales;
  
  // Update nav title dynamically
  const navTitle = document.querySelector('.nav-title');
  if (navTitle) {
    navTitle.textContent = agent.name;
  }
  
  container.innerHTML = `
    <div class="ai-chat-page" style="min-height: 100%; background: var(--bg-page); display: flex; flex-direction: column; position: relative;">
      <!-- Mode Badge -->
      <div id="mode-badge" style="position: absolute; top: 8px; right: 12px; font-size: 10px; padding: 2px 8px; border-radius: 10px; background: var(--color-gray-100); color: var(--text-tertiary);">Demo</div>
      
      <!-- New Conversation Button -->
      <div id="new-chat-btn" style="position: absolute; top: 8px; left: 12px; font-size: 12px; padding: 4px 10px; border-radius: 12px; background: transparent; border: 1px solid var(--color-gray-300); color: var(--text-secondary); cursor: pointer;">新对话</div>
      
      <!-- Chat Messages -->
      <div id="chat-container" style="flex: 1; overflow-y: auto; padding: 16px;">
        <div id="chat-messages" class="chat-container" style="display: flex; flex-direction: column; gap: 12px;">
        </div>
      </div>
      
      <!-- Quick Replies -->
      <div id="quick-reply-area" style="background: var(--bg-card); border-top: 1px solid var(--color-gray-100); padding: 12px 16px;">
        <div id="quick-reply-row" class="quick-reply-row" style="display: flex; gap: 8px; overflow-x: auto;">
          ${agent.quickReplies.map(reply => `
            <div class="quick-reply-chip" data-reply="${reply}" style="flex-shrink: 0; padding: 8px 16px; background: var(--bg-card); border: 1px solid var(--color-gray-300); border-radius: 20px; font-size: 14px; color: var(--text-primary); cursor: pointer;">
              ${reply}
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- Input Bar -->
      <div style="background: var(--bg-card); border-top: 1px solid var(--color-gray-100); padding: 8px 16px 16px;">
        <div style="display: flex; gap: 8px; align-items: center;">
          <input id="chat-input" type="text" class="input-field" placeholder="输入消息..." style="flex: 1;">
          <button id="send-btn" class="btn btn-primary" style="width: 44px; height: 44px; padding: 0;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `;
  
  // Store agent type for init
  container.dataset.agentType = agentType;
}

export function init(params) {
  const agentType = document.querySelector('.ai-chat-page')?.parentElement?.dataset?.agentType || params.agent || 'sales';
  const agent = agentConfig[agentType] || agentConfig.sales;
  
  // Show greeting messages
  showGreeting(agent);
  
  // Quick reply chips
  bindQuickReplyEvents(agent, agentType);
  
  // Send button
  const sendBtn = document.getElementById('send-btn');
  const chatInput = document.getElementById('chat-input');
  
  if (sendBtn && chatInput) {
    sendBtn.addEventListener('click', () => {
      sendMessage(agent, agentType);
    });
    
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        sendMessage(agent, agentType);
      }
    });
  }
  
  // Check backend availability
  checkBackendHealth().then(available => {
    liveMode = available;
    const badge = document.getElementById('mode-badge');
    if (badge) {
      badge.textContent = available ? 'AI' : 'Demo';
      badge.style.background = available ? 'var(--color-success-bg)' : 'var(--color-gray-100)';
      badge.style.color = available ? 'var(--color-success)' : 'var(--text-tertiary)';
    }
  });
  
  // New conversation button
  const newChatBtn = document.getElementById('new-chat-btn');
  if (newChatBtn) {
    newChatBtn.addEventListener('click', () => {
      clearAgentSession(agentType);
      sessionId = null;
      // Clear chat messages and restart
      const chatMsgs = document.getElementById('chat-messages');
      if (chatMsgs) chatMsgs.innerHTML = '';
      showGreeting(agent);
    });
  }
}

function showGreeting(agent) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  
  agent.greeting.forEach((msg, i) => {
    setTimeout(() => {
      showAgentMessage(msg, agent.avatar, agent.name);
    }, i * 500);
  });
}

function bindQuickReplyEvents(agent, agentType) {
  const chips = document.querySelectorAll('.quick-reply-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const reply = chip.dataset.reply;
      handleQuickReply(reply, agent, agentType);
    });
  });
}

async function handleQuickReply(reply, agent, agentType) {
  showUserMessage(reply);
  
  // Show typing indicator
  showTypingIndicator(agent.avatar);
  
  if (liveMode) {
    try {
      const result = await agentChat(agentType, reply, sessionId);
      sessionId = result.session_id || sessionId;
      
      removeTypingIndicator();
      showAgentMessage(result.response, agent.avatar, agent.name);
      
      // Update quick replies from API response
      if (result.suggestions?.length > 0) {
        updateQuickReplies(result.suggestions, agent, agentType);
      }
      
      // Handle structured data
      handleStructuredData(result.structured_data, agentType);
    } catch (error) {
      // Fall back to mock response
      showToast('AI暂时不可用，使用演示模式');
      useMockFallback(reply, agent, agentType);
    }
  } else {
    // Use existing mock behavior
    useMockFallback(reply, agent, agentType);
  }
}

async function sendMessage(agent, agentType) {
  const chatInput = document.getElementById('chat-input');
  if (!chatInput) return;
  
  const message = chatInput.value.trim();
  if (!message) return;
  
  showUserMessage(message);
  chatInput.value = '';
  
  // Show typing indicator
  showTypingIndicator(agent.avatar);
  
  if (liveMode) {
    try {
      const result = await agentChat(agentType, message, sessionId);
      sessionId = result.session_id || sessionId;
      
      removeTypingIndicator();
      showAgentMessage(result.response, agent.avatar, agent.name);
      
      // Update quick replies from API response
      if (result.suggestions?.length > 0) {
        updateQuickReplies(result.suggestions, agent, agentType);
      }
      
      // Handle structured data
      handleStructuredData(result.structured_data, agentType);
    } catch (error) {
      // Fall back to mock response
      showToast('AI暂时不可用，使用演示模式');
      useMockFallback(message, agent, agentType);
    }
  } else {
    // Use existing mock behavior
    useMockFallback(message, agent, agentType);
  }
}

function useMockFallback(message, agent, agentType) {
  // Get a random response
  const responses = agentResponses[agentType] || agentResponses.sales;
  const response = responses[Math.floor(Math.random() * responses.length)];
  
  setTimeout(() => {
    removeTypingIndicator();
    showAgentMessage(response, agent.avatar, agent.name);
  }, 1000 + Math.random() * 500);
}

function updateQuickReplies(suggestions, agent, agentType) {
  const quickReplyRow = document.getElementById('quick-reply-row');
  if (!quickReplyRow || !suggestions?.length) return;
  
  quickReplyRow.innerHTML = suggestions.map(reply => `
    <div class="quick-reply-chip" data-reply="${reply}" style="flex-shrink: 0; padding: 8px 16px; background: var(--bg-card); border: 1px solid var(--color-gray-300); border-radius: 20px; font-size: 14px; color: var(--text-primary); cursor: pointer;">
      ${reply}
    </div>
  `).join('');
  
  quickReplyRow.querySelectorAll('.quick-reply-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      handleQuickReply(chip.dataset.reply, agent, agentType);
    });
  });
}

function handleStructuredData(structuredData, agentType) {
  if (!structuredData) return;
  
  // Career agent: show career report
  if (agentType === 'career' && structuredData.is_complete && structuredData.report) {
    showCareerReport(structuredData.report);
  }
  
  // Sales agent: show match cards
  if (agentType === 'sales' && structuredData.matches?.length > 0) {
    showMatchCards(structuredData.matches);
  }
  
  // Demand agent: show confirmation
  if (agentType === 'demand' && structuredData.is_complete && structuredData.order_id) {
    showToast('需求已发布！');
  }
}

function showCareerReport(report) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  
  // Skill radar summary (5 dimensions as horizontal bars)
  const skillBars = report.skills ? report.skills.map(skill => `
    <div style="margin-bottom: 8px;">
      <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px;">
        <span>${skill.name}</span>
        <span>${skill.score}/100</span>
      </div>
      <div style="height: 6px; background: var(--color-gray-200); border-radius: 3px; overflow: hidden;">
        <div style="width: ${skill.score}%; height: 100%; background: var(--color-primary); border-radius: 3px;"></div>
      </div>
    </div>
  `).join('') : '';
  
  // Career positioning with match score
  const positioning = report.positioning ? `
    <div style="margin-top: 12px; padding: 12px; background: var(--color-primary-bg); border-radius: 8px;">
      <div style="font-size: 14px; font-weight: 600; color: var(--color-primary); margin-bottom: 4px;">${report.positioning.title}</div>
      <div style="font-size: 12px; color: var(--text-secondary);">匹配度: ${report.positioning.match_score}%</div>
    </div>
  ` : '';
  
  // Recommended learning path stages
  const learningPath = report.learning_path ? `
    <div style="margin-top: 12px;">
      <div style="font-size: 12px; font-weight: 600; margin-bottom: 8px;">推荐学习路径</div>
      ${report.learning_path.map((stage, index) => `
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: 12px;">
          <div style="width: 20px; height: 20px; border-radius: 50%; background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 10px;">${index + 1}</div>
          <span>${stage}</span>
        </div>
      `).join('')}
    </div>
  ` : '';
  
  const reportHtml = `
    <div class="career-report-card" style="max-width: 85%; align-self: flex-start; margin-left: 44px; margin-top: 8px; padding: 16px; background: var(--bg-card); border: 1px solid var(--color-gray-200); border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
      <div style="font-size: 14px; font-weight: 600; margin-bottom: 12px; color: var(--text-primary);">职业测评报告</div>
      ${skillBars}
      ${positioning}
      ${learningPath}
    </div>
  `;
  
  chatMessages.insertAdjacentHTML('beforeend', reportHtml);
  scrollToBottom();
}

function showMatchCards(matches) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  
  const cardsHtml = matches.map(match => `
    <div class="match-card" style="padding: 12px; background: var(--bg-card); border: 1px solid var(--color-gray-200); border-radius: 8px; margin-bottom: 8px;">
      <div style="font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px;">${match.title || match.name}</div>
      <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 8px;">${match.description || ''}</div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 12px; color: var(--color-primary); font-weight: 500;">匹配度: ${match.match_score || match.score}%</span>
        <button style="padding: 4px 12px; font-size: 12px; background: var(--color-primary); color: white; border: none; border-radius: 12px; cursor: pointer;">查看详情</button>
      </div>
    </div>
  `).join('');
  
  const containerHtml = `
    <div class="match-cards-container" style="max-width: 85%; align-self: flex-start; margin-left: 44px; margin-top: 8px;">
      ${cardsHtml}
    </div>
  `;
  
  chatMessages.insertAdjacentHTML('beforeend', containerHtml);
  scrollToBottom();
}

function showAgentMessage(content, avatar, name) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  
  const messageHtml = `
    <div class="chat-bubble-agent" style="display: flex; gap: 8px; max-width: 85%; align-self: flex-start;">
      <div class="chat-bubble-agent-avatar" style="width: 36px; height: 36px; border-radius: 50%; background: var(--bg-ai-agent); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 18px;">
        ${avatar}
      </div>
      <div class="chat-bubble-agent-content" style="display: flex; flex-direction: column; gap: 2px;">
        <div class="chat-bubble-agent-name" style="font-size: 10px; color: var(--text-tertiary); margin-left: 8px;">${name}</div>
        <div class="chat-bubble-agent-message" style="background: var(--color-gray-100); color: var(--text-primary); padding: 10px 14px; border-radius: 4px 16px 16px 16px; font-size: 14px; line-height: 1.6; white-space: pre-line;">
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
    <div class="chat-bubble-user" style="display: flex; max-width: 85%; align-self: flex-end;">
      <div class="chat-bubble-user-message" style="background: var(--color-primary); color: white; padding: 10px 14px; border-radius: 16px 16px 4px 16px; font-size: 14px; line-height: 1.5;">
        ${content}
      </div>
    </div>
  `;
  
  chatMessages.insertAdjacentHTML('beforeend', messageHtml);
  scrollToBottom();
}

function showTypingIndicator(avatar) {
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;
  
  const typingHtml = `
    <div id="typing-indicator" class="chat-bubble-agent" style="display: flex; gap: 8px; max-width: 80%; align-self: flex-start;">
      <div class="chat-bubble-agent-avatar" style="width: 36px; height: 36px; border-radius: 50%; background: var(--bg-ai-agent); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 18px;">
        ${avatar}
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

function scrollToBottom() {
  const chatContainer = document.getElementById('chat-container');
  if (chatContainer) {
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }
}
