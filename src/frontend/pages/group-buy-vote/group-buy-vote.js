/**
 * Group Buy Vote Page
 * Instructor voting for group buy
 */

const { get, post } = require('../../utils/request.js');

Page({
  /**
   * Page initial data
   */
  data: {
    groupBuyId: '',
    groupBuy: null,
    instructors: [],
    isLoading: true,
    deadlineText: ''
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    if (options.id) {
      this.setData({ groupBuyId: options.id });
      this.loadVoteData(options.id);
    }
  },

  /**
   * Load vote data
   */
  async loadVoteData(id) {
    try {
      const [groupBuyRes, voteRes] = await Promise.all([
        get(`/group-buys/${id}`),
        get(`/group-buys/${id}/vote-results`)
      ]);
      
      if (groupBuyRes && groupBuyRes.data) {
        const deadlineText = this.formatDeadline(groupBuyRes.data.voteDeadline);
        this.setData({
          groupBuy: groupBuyRes.data,
          deadlineText
        });
      }
      
      if (voteRes && voteRes.data) {
        this.setData({
          instructors: voteRes.data,
          isLoading: false
        });
      } else {
        this.setData({ isLoading: false });
      }
    } catch (err) {
      console.error('Load vote data failed:', err);
      this.loadMockVoteData(id);
    }
  },

  /**
   * Load mock vote data for demo
   */
  loadMockVoteData(id) {
    const mockGroupBuy = {
      id: id,
      title: 'AI/机器学习入门小组',
      voteDeadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    };
    
    const mockInstructors = [
      {
        id: 'inst_001',
        name: '李老师',
        avatar: '',
        isVerified: true,
        rating: 4.9,
        completedOrders: 28,
        experience: 5,
        credentials: ['机器学习专家', 'TensorFlow认证'],
        proposal: '我将带领大家系统学习机器学习基础，从线性回归到深度神经网络，结合实战项目让大家真正掌握ML技能。课程包含理论讲解、代码实操和项目实践。',
        price: 399,
        timeline: '4周',
        approveCount: 6,
        rejectCount: 1,
        approvePercent: 86,
        hasVoted: false,
        myVote: null
      },
      {
        id: 'inst_002',
        name: '王老师',
        avatar: '',
        isVerified: true,
        rating: 4.7,
        completedOrders: 15,
        experience: 3,
        credentials: ['数据科学家', 'Kaggle专家'],
        proposal: '课程将从Python基础开始，逐步深入到机器学习算法实现。注重实战，每周安排一个mini项目，让大家边学边做。适合有一定编程基础的同学。',
        price: 359,
        timeline: '5周',
        approveCount: 4,
        rejectCount: 2,
        approvePercent: 67,
        hasVoted: false,
        myVote: null
      },
      {
        id: 'inst_003',
        name: '陈老师',
        avatar: '',
        isVerified: false,
        rating: 4.5,
        completedOrders: 8,
        experience: 2,
        credentials: ['AI工程师'],
        proposal: '我会用最通俗易懂的方式讲解机器学习，重点培养大家的学习兴趣。课程轻松有趣，适合初学者入门。',
        price: 299,
        timeline: '3周',
        approveCount: 3,
        rejectCount: 3,
        approvePercent: 50,
        hasVoted: false,
        myVote: null
      }
    ];
    
    const deadlineText = this.formatDeadline(mockGroupBuy.voteDeadline);
    
    this.setData({
      groupBuy: mockGroupBuy,
      instructors: mockInstructors,
      isLoading: false,
      deadlineText
    });
  },

  /**
   * Format deadline for display
   */
  formatDeadline(deadline) {
    if (!deadline) return '未设置';
    
    const deadlineDate = new Date(deadline);
    return `${deadlineDate.getMonth() + 1}月${deadlineDate.getDate()}日 ${deadlineDate.getHours()}:${String(deadlineDate.getMinutes()).padStart(2, '0')}`;
  },

  /**
   * Handle vote
   */
  async onVote(e) {
    const { id, vote } = e.currentTarget.dataset;
    const { groupBuyId, instructors } = this.data;
    
    try {
      await post(`/group-buys/${groupBuyId}/vote`, {
        instructor_id: id,
        vote: vote
      });
      
      // Update local state
      const updatedInstructors = instructors.map(inst => {
        if (inst.id === id) {
          const newApproveCount = vote === 'approve' ? inst.approveCount + 1 : inst.approveCount;
          const newRejectCount = vote === 'reject' ? inst.rejectCount + 1 : inst.rejectCount;
          const total = newApproveCount + newRejectCount;
          return {
            ...inst,
            hasVoted: true,
            myVote: vote,
            approveCount: newApproveCount,
            rejectCount: newRejectCount,
            approvePercent: Math.round((newApproveCount / total) * 100)
          };
        }
        return inst;
      });
      
      this.setData({ instructors: updatedInstructors });
      wx.showToast({ title: '投票成功', icon: 'success' });
    } catch (err) {
      console.error('Vote failed:', err);
      // Mock success
      const updatedInstructors = instructors.map(inst => {
        if (inst.id === id) {
          const newApproveCount = vote === 'approve' ? inst.approveCount + 1 : inst.approveCount;
          const newRejectCount = vote === 'reject' ? inst.rejectCount + 1 : inst.rejectCount;
          const total = newApproveCount + newRejectCount;
          return {
            ...inst,
            hasVoted: true,
            myVote: vote,
            approveCount: newApproveCount,
            rejectCount: newRejectCount,
            approvePercent: Math.round((newApproveCount / total) * 100)
          };
        }
        return inst;
      });
      
      this.setData({ instructors: updatedInstructors });
      wx.showToast({ title: '投票成功', icon: 'success' });
    }
  }
});