const { get } = require('../../utils/request.js');
const { formatDate } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    isLoading: false,
    report: null,
    reportDate: ''
  },

  /**
   * Lifecycle onLoad
   */
  onLoad() {
    this.loadReport();
  },

  /**
   * Load assessment report
   */
  async loadReport() {
    this.setData({ isLoading: true });
    
    try {
      const res = await get('/assessment/report');
      
      if (res && res.data) {
        // Add colors to skill scores
        const skillScores = (res.data.skill_radar || []).map((skill, index) => ({
          ...skill,
          color: this.getSkillColor(index)
        }));
        
        this.setData({
          report: {
            careerDirection: res.data.career_direction || '自由职业者',
            careerDescription: res.data.career_description || '根据你的技能评估，你适合从事自由职业工作。',
            skillScores: skillScores,
            recommendedCourses: res.data.recommended_courses || []
          },
          reportDate: formatDate(new Date(), 'YYYY-MM-DD'),
          isLoading: false
        });
        
        // Draw radar chart after data is set
        setTimeout(() => {
          this.drawRadarChart(skillScores);
        }, 100);
      } else {
        this.setData({
          report: null,
          isLoading: false
        });
      }
    } catch (error) {
      console.error('Failed to load report:', error);
      this.setData({ isLoading: false });
      
      // For demo purposes, set mock data if API fails
      this.setMockData();
    }
  },

  /**
   * Set mock data for demo
   */
  setMockData() {
    const mockSkillScores = [
      { name: '技术能力', score: 85, description: '编程和工具使用能力较强' },
      { name: '沟通协作', score: 72, description: '团队合作和沟通能力良好' },
      { name: '项目管理', score: 68, description: '项目规划和执行能力中等' },
      { name: '创新思维', score: 78, description: '创新能力和解决问题能力较好' },
      { name: '商业意识', score: 65, description: '商业敏感度有待提升' },
      { name: '自我管理', score: 80, description: '时间管理和自律能力较强' }
    ].map((skill, index) => ({
      ...skill,
      color: this.getSkillColor(index)
    }));
    
    this.setData({
      report: {
        careerDirection: '全栈开发工程师',
        careerDescription: '根据你的技能评估，你具备成为全栈开发工程师的潜力。你的技术能力突出，自我管理能力较强，适合独立承接项目或加入创业公司。',
        skillScores: mockSkillScores,
        recommendedCourses: []
      },
      reportDate: formatDate(new Date(), 'YYYY-MM-DD')
    });
    
    setTimeout(() => {
      this.drawRadarChart(mockSkillScores);
    }, 100);
  },

  /**
   * Get color for skill based on index
   */
  getSkillColor(index) {
    const colors = [
      '#FF4059', // Coral
      '#3397FF', // Blue
      '#22C55E', // Green
      '#FF9633', // Orange
      '#8B5CF6', // Purple
      '#14B8A6'  // Teal
    ];
    return colors[index % colors.length];
  },

  /**
   * Draw radar chart on canvas
   */
  drawRadarChart(skillScores) {
    if (!skillScores || skillScores.length === 0) return;
    
    const query = wx.createSelectorQuery();
    query.select('#radarCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) return;
        
        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');
        const width = res[0].width;
        const height = res[0].height;
        
        // Set canvas size for retina display
        const dpr = wx.getSystemInfoSync().pixelRatio;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 40;
        const angleStep = (Math.PI * 2) / skillScores.length;
        
        // Draw grid circles
        const levels = 5;
        ctx.strokeStyle = '#E0E0E0';
        ctx.lineWidth = 1;
        
        for (let i = 1; i <= levels; i++) {
          ctx.beginPath();
          const levelRadius = (radius / levels) * i;
          
          for (let j = 0; j <= skillScores.length; j++) {
            const angle = j * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * levelRadius;
            const y = centerY + Math.sin(angle) * levelRadius;
            
            if (j === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          
          ctx.closePath();
          ctx.stroke();
        }
        
        // Draw axis lines
        ctx.strokeStyle = '#E0E0E0';
        for (let i = 0; i < skillScores.length; i++) {
          const angle = i * angleStep - Math.PI / 2;
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius;
          
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(x, y);
          ctx.stroke();
          
          // Draw labels
          ctx.fillStyle = '#616161';
          ctx.font = '12px PingFang SC';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          const labelRadius = radius + 20;
          const labelX = centerX + Math.cos(angle) * labelRadius;
          const labelY = centerY + Math.sin(angle) * labelRadius;
          ctx.fillText(skillScores[i].name, labelX, labelY);
        }
        
        // Draw data polygon
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255, 64, 89, 0.2)';
        ctx.strokeStyle = '#FF4059';
        ctx.lineWidth = 2;
        
        for (let i = 0; i <= skillScores.length; i++) {
          const index = i % skillScores.length;
          const score = skillScores[index].score;
          const angle = index * angleStep - Math.PI / 2;
          const dataRadius = (score / 100) * radius;
          const x = centerX + Math.cos(angle) * dataRadius;
          const y = centerY + Math.sin(angle) * dataRadius;
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Draw data points
        for (let i = 0; i < skillScores.length; i++) {
          const score = skillScores[i].score;
          const angle = i * angleStep - Math.PI / 2;
          const dataRadius = (score / 100) * radius;
          const x = centerX + Math.cos(angle) * dataRadius;
          const y = centerY + Math.sin(angle) * dataRadius;
          
          ctx.beginPath();
          ctx.fillStyle = '#FF4059';
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
          
          // Draw score value
          ctx.fillStyle = '#FF4059';
          ctx.font = 'bold 10px PingFang SC';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const scoreX = centerX + Math.cos(angle) * (dataRadius + 12);
          const scoreY = centerY + Math.sin(angle) * (dataRadius + 12);
          ctx.fillText(score.toString(), scoreX, scoreY);
        }
      });
  },

  /**
   * Handle canvas touch
   */
  onCanvasTouch(e) {
    // Could add interactivity here
    console.log('Canvas touched', e);
  },

  /**
   * Handle course tap
   */
  onCourseTap(e) {
    const courseId = e.detail.courseId;
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${courseId}`
    });
  },

  /**
   * Handle retake assessment
   */
  onRetakeAssessment() {
    wx.navigateTo({
      url: '/pages/assessment-entry/assessment-entry'
    });
  },

  /**
   * Handle share report
   */
  onShareReport() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  /**
   * Handle start assessment
   */
  onStartAssessment() {
    wx.navigateTo({
      url: '/pages/assessment-entry/assessment-entry'
    });
  },

  /**
   * Share message
   */
  onShareAppMessage() {
    return {
      title: '我的OPC职业评估报告',
      path: '/pages/career-report/career-report',
      imageUrl: '/assets/icons/share-report.png'
    };
  }
});
