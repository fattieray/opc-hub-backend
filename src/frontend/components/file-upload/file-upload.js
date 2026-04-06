/**
 * File Upload Component
 * File/image upload with preview
 * Props: maxCount, accept, maxSize
 * Events: change, remove
 */

Component({
  /**
   * Component properties
   */
  properties: {
    // Maximum number of files
    maxCount: {
      type: Number,
      value: 9
    },
    // Accepted file types: 'image', 'video', 'all'
    accept: {
      type: String,
      value: 'image'
    },
    // Maximum file size in MB
    maxSize: {
      type: Number,
      value: 10
    },
    // Upload button text
    uploadText: {
      type: String,
      value: '上传文件'
    },
    // Initial files
    value: {
      type: Array,
      value: []
    }
  },

  /**
   * Component data
   */
  data: {
    files: []
  },

  /**
   * Component lifetimes
   */
  lifetimes: {
    attached() {
      if (this.properties.value && this.properties.value.length > 0) {
        this.setData({ files: this.properties.value });
      }
    }
  },

  /**
   * Observers
   */
  observers: {
    'value': function(value) {
      if (value && Array.isArray(value)) {
        this.setData({ files: value });
      }
    }
  },

  /**
   * Component methods
   */
  methods: {
    /**
     * Choose file
     */
    onChooseFile() {
      const { accept, maxCount, maxSize, files } = this.properties;
      const remaining = maxCount - this.data.files.length;

      if (remaining <= 0) {
        wx.showToast({
          title: `最多上传${maxCount}个文件`,
          icon: 'none'
        });
        return;
      }

      if (accept === 'image') {
        this.chooseImage(remaining, maxSize);
      } else if (accept === 'video') {
        this.chooseVideo(maxSize);
      } else {
        wx.showActionSheet({
          itemList: ['图片', '视频'],
          success: (res) => {
            if (res.tapIndex === 0) {
              this.chooseImage(remaining, maxSize);
            } else if (res.tapIndex === 1) {
              this.chooseVideo(maxSize);
            }
          }
        });
      }
    },

    /**
     * Choose image
     */
    chooseImage(count, maxSize) {
      wx.chooseMedia({
        count: count,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        sizeType: ['compressed'],
        success: (res) => {
          const newFiles = res.tempFiles.map((file, index) => ({
            id: `img_${Date.now()}_${index}`,
            url: file.tempFilePath,
            type: 'image',
            size: file.size,
            name: `image_${index}.jpg`
          }));

          // Check file size
          const oversized = newFiles.filter(f => f.size > maxSize * 1024 * 1024);
          if (oversized.length > 0) {
            wx.showToast({
              title: `文件大小不能超过${maxSize}MB`,
              icon: 'none'
            });
            return;
          }

          const files = [...this.data.files, ...newFiles];
          this.setData({ files });
          this.triggerEvent('change', { files });
        }
      });
    },

    /**
     * Choose video
     */
    chooseVideo(maxSize) {
      wx.chooseMedia({
        count: 1,
        mediaType: ['video'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const file = res.tempFiles[0];
          
          if (file.size > maxSize * 1024 * 1024) {
            wx.showToast({
              title: `视频大小不能超过${maxSize}MB`,
              icon: 'none'
            });
            return;
          }

          const newFile = {
            id: `video_${Date.now()}`,
            url: file.tempFilePath,
            type: 'video',
            size: file.size,
            name: 'video.mp4'
          };

          const files = [...this.data.files, newFile];
          this.setData({ files });
          this.triggerEvent('change', { files });
        }
      });
    },

    /**
     * Delete file
     */
    onDelete(e) {
      const { index } = e.currentTarget.dataset;
      const files = [...this.data.files];
      const removed = files.splice(index, 1)[0];
      
      this.setData({ files });
      this.triggerEvent('remove', { file: removed, files });
    },

    /**
     * Preview image
     */
    onPreview(e) {
      const { url } = e.currentTarget.dataset;
      const urls = this.data.files
        .filter(f => f.type === 'image')
        .map(f => f.url);

      wx.previewImage({
        current: url,
        urls: urls
      });
    },

    /**
     * Get files (for external access)
     */
    getFiles() {
      return this.data.files;
    }
  }
});
