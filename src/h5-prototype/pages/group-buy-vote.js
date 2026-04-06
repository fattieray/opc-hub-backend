/**
 * Group Buy Vote Page Module
 * Instructor voting decision center
 */

import { mockGroupBuys, mockInstructorApplications } from '../js/mock-data.js';
import { navigate, showToast, generateAvatar, generateStarRating } from '../js/utils.js';
import { icon } from '../js/icons.js';

export function render(container, params) {
  const groupBuyId = parseInt(params.id) || 1;
  const groupBuy = mockGroupBuys.find(gb => gb.id === groupBuyId) || mockGroupBuys[0];

  // Calculate days until deadline
  const deadlineDate = new Date(groupBuy.deadline);
  const today = new Date('2026-04-04');
  const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

  container.innerHTML = `
    <div class="group-buy-vote-page" style="display: flex; flex-direction: column; height: 100%; background: var(--bg-page);">
      <!-- Scrollable Content -->
      <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
      <!-- Header -->
      <div style="background: var(--bg-card); padding: 16px; margin-bottom: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <h1 style="font-size: 18px; font-weight: 700; color: var(--text-primary);">投票选老师</h1>
          <span style="font-size: 13px; color: ${daysLeft <= 3 ? 'var(--color-warning)' : 'var(--text-secondary)'};">
            ${daysLeft > 0 ? `截止还有${daysLeft}天` : '已截止'}
          </span>
        </div>
        <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.5;">
          ${groupBuy.title}
        </p>
      </div>

      <!-- Instructor Applications -->
      <div style="padding: 0 16px;">
        <h2 style="font-size: 14px; font-weight: 600; color: var(--text-secondary); margin-bottom: 12px; margin-top: 8px;">
          老师申请 (${mockInstructorApplications.length})
        </h2>

        ${mockInstructorApplications.map(instructor => renderInstructorVoteCard(instructor)).join('')}
      </div>

      </div>
      <!-- Bottom Info -->
      <div style="flex-shrink: 0; background: var(--bg-card); padding: 12px 16px; box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05); z-index: 100;">
        <p style="font-size: 12px; color: var(--text-secondary); text-align: center;">
          投票截止后自动选定得票最高的老师
        </p>
      </div>
    </div>
  `;
}

function renderInstructorVoteCard(instructor) {
  const totalVotes = instructor.voteApprove + instructor.voteReject;
  const approvePercent = totalVotes > 0 ? (instructor.voteApprove / totalVotes) * 100 : 0;
  const rejectPercent = totalVotes > 0 ? (instructor.voteReject / totalVotes) * 100 : 0;

  return `
    <div class="vote-card instructor-vote-card" data-instructor-id="${instructor.id}" style="background: var(--bg-card); border-radius: 12px; padding: 16px; margin-bottom: 12px; box-shadow: var(--shadow-sm);">
      <!-- Header -->
      <div class="vote-card-header" style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
        ${generateAvatar(instructor.name, 48)}
        <div class="vote-card-info" style="flex: 1;">
          <div class="vote-card-name" style="font-size: 16px; font-weight: 600; color: var(--text-primary); margin-bottom: 2px;">${instructor.name}</div>
          <div class="vote-card-title" style="font-size: 13px; color: var(--text-secondary); margin-bottom: 4px;">${instructor.title}</div>
          <div class="vote-card-rating" style="display: flex; align-items: center; gap: 4px;">
            ${generateStarRating(instructor.rating, 14)}
            <span style="font-size: 12px; color: var(--color-accent);">${instructor.rating}</span>
            <span style="font-size: 11px; color: var(--text-tertiary);">(${instructor.students}学员)</span>
          </div>
        </div>
      </div>

      <!-- Proposal -->
      <div class="vote-card-proposal" style="font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 12px; padding: 12px; background: var(--color-gray-100); border-radius: 8px;">
        ${instructor.proposal}
        <div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--color-gray-300);">
          <span style="color: var(--color-primary); font-weight: 600;">¥${instructor.price}/人</span>
          <span style="color: var(--text-tertiary); margin: 0 8px;">|</span>
          <span style="color: var(--text-secondary);">${instructor.timeline}</span>
        </div>
      </div>

      <!-- Vote Bar -->
      <div style="margin-bottom: 12px;">
        <div class="vote-bar" style="width: 100%; height: 10px; background: var(--color-gray-200); border-radius: 5px; overflow: hidden; display: flex; margin-bottom: 8px;">
          <div class="vote-bar-approve" data-approve style="height: 100%; background: var(--color-success); transition: width 0.5s ease; width: ${approvePercent}%;"></div>
          <div class="vote-bar-reject" data-reject style="height: 100%; background: var(--color-error); transition: width 0.5s ease; width: ${rejectPercent}%;"></div>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 12px;">
          <span style="color: var(--color-success); font-weight: 500;">
            ${icon('check', 12)} ${instructor.voteApprove} 赞成 (${Math.round(approvePercent)}%)
          </span>
          <span style="color: var(--color-error); font-weight: 500;">
            ${icon('close', 12)} ${instructor.voteReject} 反对 (${Math.round(rejectPercent)}%)
          </span>
        </div>
      </div>

      <!-- Vote Buttons -->
      <div class="vote-actions" style="display: flex; gap: 12px;">
        <button class="vote-btn vote-btn-approve" data-instructor="${instructor.id}" data-action="approve" style="flex: 1; padding: 12px; border-radius: 8px; font-size: 14px; font-weight: 600; border: none; cursor: pointer; background: var(--color-success-bg); color: var(--color-success); transition: all 0.2s ease;">
          ${icon('check', 14)} 赞成
        </button>
        <button class="vote-btn vote-btn-reject" data-instructor="${instructor.id}" data-action="reject" style="flex: 1; padding: 12px; border-radius: 8px; font-size: 14px; font-weight: 600; border: none; cursor: pointer; background: var(--color-error-bg); color: var(--color-error); transition: all 0.2s ease;">
          ${icon('close', 14)} 反对
        </button>
      </div>
    </div>
  `;
}

export function init(params) {
  const groupBuyId = parseInt(params.id) || 1;

  // Instructor card click handlers (show details)
  const instructorCards = document.querySelectorAll('.instructor-vote-card');
  instructorCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // Don't trigger if clicking on vote buttons
      if (e.target.closest('.vote-btn')) return;
      
      const instructorId = parseInt(card.dataset.instructorId);
      const instructor = mockInstructorApplications.find(i => i.id === instructorId);
      if (instructor) {
        showToast(`${instructor.name} - ${instructor.title}`);
      }
    });
  });

  // Vote button handlers
  const voteBtns = document.querySelectorAll('.vote-btn');
  voteBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const instructorId = parseInt(btn.dataset.instructor);
      const action = btn.dataset.action;

      // Find the instructor card
      const card = document.querySelector(`.instructor-vote-card[data-instructor-id="${instructorId}"]`);
      if (!card) return;

      // Find the instructor data
      const instructor = mockInstructorApplications.find(i => i.id === instructorId);
      if (!instructor) return;

      // Update vote counts
      if (action === 'approve') {
        instructor.voteApprove++;
      } else {
        instructor.voteReject++;
      }

      // Recalculate percentages
      const totalVotes = instructor.voteApprove + instructor.voteReject;
      const approvePercent = (instructor.voteApprove / totalVotes) * 100;
      const rejectPercent = (instructor.voteReject / totalVotes) * 100;

      // Update vote bar
      const approveBar = card.querySelector('[data-approve]');
      const rejectBar = card.querySelector('[data-reject]');
      if (approveBar) approveBar.style.width = `${approvePercent}%`;
      if (rejectBar) rejectBar.style.width = `${rejectPercent}%`;

      // Update vote counts text
      const voteInfo = card.querySelector('.vote-bar + div');
      if (voteInfo) {
        voteInfo.innerHTML = `
          <span style="color: var(--color-success); font-weight: 500;">
            ${icon('check', 12)} ${instructor.voteApprove} 赞成 (${Math.round(approvePercent)}%)
          </span>
          <span style="color: var(--color-error); font-weight: 500;">
            ${icon('close', 12)} ${instructor.voteReject} 反对 (${Math.round(rejectPercent)}%)
          </span>
        `;
      }

      // Disable buttons for this instructor
      const cardButtons = card.querySelectorAll('.vote-btn');
      cardButtons.forEach(b => {
        b.disabled = true;
        b.style.opacity = '0.5';
        b.style.cursor = 'not-allowed';
      });

      // Highlight the selected button
      btn.style.opacity = '1';
      if (action === 'approve') {
        btn.style.background = 'var(--color-success)';
        btn.style.color = 'white';
      } else {
        btn.style.background = 'var(--color-error)';
        btn.style.color = 'white';
      }

      showToast('投票成功！');
    });
  });
}
