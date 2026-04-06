/**
 * Check-in Submit Page
 * Daily study check-in submission
 */

const { post, get } = require('../../utils/request.js');
const { formatDate } = require('../../utils/format.js');

Page({
  /**
   * Page initial data
   */
  data: {
    groupBuyId: '',
    hasCheckedIn: false,
    streak: 0,
    notes: '',
    photos: [],
    calendarDays: [],
    weekdays: ['一', '二', '三', '四', '五', '六', '日'],
    ruleFrequency: '周',
    ruleCount: 3,
    isLoading: true
  },

  /**
   * Lifecycle onLoad
   */
  onLoad(options) {
    if (options.group_buy_id) {
      this.setData({ groupBuyId: options.group_buy_id });
      this.loadCheckInData(options.group_buy_id);
    } else {
      this.loadMockData();
    }
  },

  /**
   * Load check-in data from API
   */
  async loadCheckInData(groupBuyId) {
    try {
      const res = await get(`/group-buys/${groupBuyId}/checkin/status`);
      this.processCheckInData(res.data);
    } catch (err) {
      console.error('Load check-in data failed:', err);
      this.loadMockData();
    }
  },

  /**
   * Load mock data for demo
   */
  loadMockData() {
    const today = new Date();
    const todayStr = formatDate(today, 'YYYY-MM-DD');
    
    // Mock check-in history (last 30 days)
    const mockCheckInDates = [
      '2026-03-28', '2026-03-29', '2026-03-30', '2026-03-31',
      '2026-04-01', '2026-04-02', '2026-04-03'
    ];
    
    const hasCheckedIn = mockCheckInDates.includes(todayStr);
    
    // Calculate streak
    let streak = 0;
    const sortedDates = [...mockCheckInDates].sort((a, b) => new Date(b) - new Date(a));
    
    for (let i = 0; i < sortedDates.length; i++) {
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);
      const expectedStr = formatDate(expectedDate, 'YYYY-MM-DD');
      
      if (sortedDates.includes(expectedStr)) {
        streak++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    
    // Generate calendar
    const calendarDays = this.generateCalendarDays(mockCheckInDates, todayStr);
    
    this.setData({
      hasCheckedIn,
      streak,
      calendarDays,
      isLoading: false
    });
  },

  /**
   * Process check-in data from API
   */
  processCheckInData(data) {
    const calendarDays = this.generateCalendarDays(data.checkInDates || [], data.today);
    
    this.setData({
      hasCheckedIn: data.hasCheckedIn || false,
      streak: data.streak || 0,
      calendarDays,
      ruleFrequency: data.ruleFrequency === 'weekly' ? '周' : '天',
      ruleCount: data.ruleCount || 3,
      notes: data.todayNote || '',
      photos: data.todayPhotos || [],
      isLoading: false
    });
  },

  /**
   * Generate calendar days for heatmap
   */
  generateCalendarDays(checkInDates, todayStr) {
    const days = [];
    const today = new Date(todayStr);
    const checkedSet = new Set(checkInDates);
    
    // Start from 29 days ago
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 29);
    
    // Adjust to start from Monday
    const dayOfWeek = startDate.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startDate.setDate(startDate.getDate() - diff);
    
    // Generate days
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() + 6);
    
    const current = new Date(startDate);
    while (current <= endDate || days.length % 7 !== 0) {
      const dateStr = formatDate(current, 'YYYY-MM-DD');
      const isToday = dateStr === todayStr;
      const isFuture = current > today;
      
      let status = 'future';
      if (!isFuture) {
        status = checkedSet.has(dateStr) ? 'checked' : '';
      }
      if (isToday) {
        status = 'today ' + status;
      }
      
      days.push({
        date: dateStr,
        status: status.trim()
      });
      
      current.setDate(current.getDate() + 1);
      
      if (days.length > 42) break;
    }
    
    return days;
  },

  /**
   * Handle notes input
   */
  onNotesInput(e) {
    this.setData({ notes: e.detail.value });
  },

  /**
   * Handle choose image
   */
  onChooseImage() {
    if (this.data.hasCheckedIn) return;
    
    const remaining = 3 - this.data.photos.length;
    if (remaining <= 0) return;
    
    wx.chooseImage({
      count: remaining,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newPhotos = [...this.data.photos, ...res.tempFilePaths];
        this.setData({ photos: newPhotos });
      }
    });
  },

  /**
   * Handle remove photo
   */
  onRemovePhoto(e) {
    const index = e.currentTarget.dataset.index;
    const photos = [...this.data.photos];
    photos.splice(index, 1);
    this.setData({ photos });
  },

  /**
   * Handle submit check-in
   */
  async onSubmit() {
    if (this.data.hasCheckedIn) return;
    
    const { notes, photos, groupBuyId } = this.data;
    
    if (!notes.trim()) {
      wx.showToast({
        title: '请填写学习内容',
        icon: 'none'
      });
      return;
    }
    
    try {
      await post(`/group-buys/${groupBuyId}/checkin`, {
        notes: notes.trim(),
        photos
      });
      
      wx.showToast({
        title: '打卡成功！',
        icon: 'success'
      });
      
      // Reload data
      setTimeout(() => {
        this.loadCheckInData(groupBuyId);
      }, 1000);
    } catch (err) {
      console.error('Submit check-in failed:', err);
      // Mock success
      wx.showToast({
        title: '打卡成功！继续保持！',
        icon: 'success'
      });
      
      this.setData({
        hasCheckedIn: true,
        streak: this.data.streak + 1
      });
    }
  },

  /**
   * Share functionality
   */
  onShareAppMessage() {
    return {
      title: '我在OPC Hub完成了今日学习打卡',
      path: `/pages/checkin-submit/checkin-submit?group_buy_id=${this.data.groupBuyId}`
    };
  }
});
