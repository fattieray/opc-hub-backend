/**
 * AI Hub Page Module
 * AI assistant selection and recent conversations
 */

import { navigate, generateAvatar } from '../js/utils.js';
import { icon } from '../js/icons.js';

// AI Agent definitions
const aiAgents = [
  {
    id: 'career',
    name: '职业规划',
    description: 'AI驱动的职业评估',
    icon: icon('target', 24, 'white'),
    color: 'linear-gradient(135deg, #FF4059 0%, #FF667A 100%)',
    route: 'assessment-entry'
  },
  {
    id: 'sales',
    name: '销售助手',
    description: '智能OPC匹配推荐',
    icon: icon('briefcase', 24, 'white'),
    color: 'linear-gradient(135deg, #3397FF 0%, #66B3FF 100%)',
    route: 'ai-chat',
    params: { agent: 'sales' }
  },
  {
    id: 'demand',
    name: '需求引导',
    description: 'AI辅助需求梳理',
    icon: icon('clipboard', 24, 'white'),
    color: 'linear-gradient(135deg, #FF9633 0%, #FFAB5C 100%)',
    route: 'demand-submit'
  },
  {
    id: 'pm',
    name: '项目管理',
    description: '智能项目跟踪',
    icon: icon('chart-up', 24, 'white'),
    color: 'linear-gradient(135deg, #22C55E 0%, #4ADE80 100%)',
    route: 'ai-chat',
    params: { agent: 'pm' }
  }
];

// Mock recent conversations
const recentConversations = [
  {
    id: 1,
    agentName: '职业规划',
    agentIcon: icon('target', 20, 'var(--color-accent)'),
    lastMessage: '根据您的评估结果，推荐您学习内容营销方向...',
    time: '昨天 14:30'
  },
  {
    id: 2,
    agentName: '销售助手',
    agentIcon: icon('briefcase', 20, 'var(--color-primary)'),
    lastMessage: '为您找到3位匹配的OPC专家，是否查看详情？',
    time: '2天前'
  },
  {
    id: 3,
    agentName: '项目管理',
    agentIcon: icon('chart-up', 20, 'var(--color-success)'),
    lastMessage: '您的订单"SEO优化"进度已更新，当前完成60%...',
    time: '3天前'
  }
];

export function render(container, params) {
  container.innerHTML = `
    <div class="ai-hub-page" style="min-height: 100%; background: var(--bg-page);">
      <!-- Header -->
      <div style="
        padding: 20px 16px 16px;
        background: var(--bg-card);
      ">
        <h1 style="
          font-size: 22px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        ">智能助手</h1>
        <p style="
          font-size: 13px;
          color: var(--text-secondary);
        ">选择AI助手，开始对话</p>
      </div>
      
      <!-- Agent Grid -->
      <div class="agent-grid" style="
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        padding: 16px;
      ">
        ${aiAgents.map(agent => `
          <div class="agent-card" data-agent-id="${agent.id}" style="
            background: var(--bg-card);
            border-radius: 16px;
            padding: 16px;
            cursor: pointer;
            transition: transform 0.2s ease, box-shadow 0.2s ease;
            border: 1px solid var(--color-gray-100);
          ">
            <div style="
              width: 48px;
              height: 48px;
              border-radius: 14px;
              background: ${agent.color};
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 24px;
              margin-bottom: 12px;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            ">${agent.icon}</div>
            <h3 style="
              font-size: 15px;
              font-weight: 600;
              color: var(--text-primary);
              margin-bottom: 4px;
            ">${agent.name}</h3>
            <p style="
              font-size: 12px;
              color: var(--text-secondary);
              line-height: 1.4;
            ">${agent.description}</p>
          </div>
        `).join('')}
      </div>
      
      <!-- Recent Conversations -->
      <div class="recent-section" style="
        background: var(--bg-card);
        margin-top: 8px;
        padding: 16px;
      ">
        <h2 style="
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
        ">最近对话</h2>
        
        <div class="conversation-list">
          ${recentConversations.map(conv => `
            <div class="conversation-item" data-conv-id="${conv.id}" style="
              display: flex;
              align-items: center;
              gap: 12px;
              padding: 12px 0;
              border-bottom: 1px solid var(--color-gray-100);
              cursor: pointer;
            ">
              <div style="
                width: 40px;
                height: 40px;
                border-radius: 12px;
                background: var(--color-gray-100);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 18px;
              ">${conv.agentIcon}</div>
              <div style="flex: 1; min-width: 0;">
                <div style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 4px;
                ">
                  <span style="
                    font-size: 14px;
                    font-weight: 500;
                    color: var(--text-primary);
                  ">${conv.agentName}</span>
                  <span style="
                    font-size: 11px;
                    color: var(--text-tertiary);
                  ">${conv.time}</span>
                </div>
                <p style="
                  font-size: 12px;
                  color: var(--text-secondary);
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                ">${conv.lastMessage}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9E9E9E" stroke-width="2">
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </div>
          `).join('')}
        </div>
      </div>
      
      <!-- Bottom Spacer -->
      <div style="height: 24px;"></div>
    </div>
  `;
}

export function init(params) {
  // Agent card click handlers
  const agentCards = document.querySelectorAll('.agent-card');
  agentCards.forEach(card => {
    const agentId = card.dataset.agentId;
    const agent = aiAgents.find(a => a.id === agentId);
    
    // Add hover effect
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-2px)';
      card.style.boxShadow = 'var(--shadow-md)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
      card.style.boxShadow = 'none';
    });
    
    // Add click handler
    card.addEventListener('click', () => {
      if (agent) {
        navigate(agent.route, agent.params || {});
      }
    });
  });
  
  // Conversation item click handlers
  const conversationItems = document.querySelectorAll('.conversation-item');
  conversationItems.forEach(item => {
    item.addEventListener('click', () => {
      const convId = item.dataset.convId;
      const conv = recentConversations.find(c => c.id === parseInt(convId, 10));
      
      if (conv) {
        // Find matching agent and navigate
        const agent = aiAgents.find(a => a.name === conv.agentName);
        if (agent) {
          navigate(agent.route, agent.params || {});
        }
      }
    });
    
    // Add hover effect
    item.addEventListener('mouseenter', () => {
      item.style.background = 'var(--color-gray-50)';
    });
    item.addEventListener('mouseleave', () => {
      item.style.background = 'transparent';
    });
  });
}
