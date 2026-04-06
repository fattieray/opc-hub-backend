/**
 * OPC Hub H5 Prototype - Mock Data
 * All content in Chinese to match the product
 */

// Current user
export const mockUser = {
  id: 1,
  nickname: '张三',
  avatar: '',
  role: 'learner',
  phone: '138****8888',
  referralCode: 'OPC2026ZS',
  bio: '数字营销专业学生，正在寻找实习机会',
  skills: ['SEO优化', '社交媒体运营', '内容营销', 'Google Analytics'],
  stats: {
    learningDays: 42,
    completedCourses: 3,
    earnedSkills: 8,
    ongoingOrders: 2,
    completedOrders: 5
  },
  level: 3,
  reputationScore: 4.8,
  badges: [
    { id: 1, name: '学习新手', icon: 'sparkle', description: '成功加入平台', earned: true, earnedAt: '2026-03-01' },
    { id: 2, name: '连续打卡7天', icon: 'fire', description: '连续7天完成学习打卡', earned: true, earnedAt: '2026-03-20' },
    { id: 3, name: '首次组团', icon: 'users', description: '首次发起或加入拼团', earned: true, earnedAt: '2026-03-25' },
    { id: 4, name: '完成首门课程', icon: 'book', description: '完成第一门课程的全部学习', earned: true, earnedAt: '2026-04-01' },
    { id: 5, name: '优质团长', icon: 'diamond', description: '作为团长完成3次成功拼团', earned: false, earnedAt: null },
    { id: 6, name: '学习达人', icon: 'trophy', description: '累计学习时长超过100小时', earned: false, earnedAt: null },
  ],
  recentActivity: [
    { id: 1, icon: 'clipboard', text: '完成了《SEO基础课程》的第3个里程碑', time: '2小时前' },
    { id: 2, icon: 'users', text: '加入了「小红书运营实战特训」拼团', time: '昨天' },
    { id: 3, icon: 'checkin', text: '提交了今日学习打卡', time: '昨天' },
    { id: 4, icon: 'coin', text: '支付了 ¥209 课程费用（托管中）', time: '2天前' },
    { id: 5, icon: 'sparkle', text: '获得了「学习新手」徽章', time: '3天前' },
  ],
  learningPartners: [
    { id: 2, nickname: '李四', avatar: '' },
    { id: 3, nickname: '王五', avatar: '' },
    { id: 5, nickname: '孙七', avatar: '' },
    { id: 6, nickname: '周八', avatar: '' },
  ],
  savedItems: [2, 5, 8],  // IDs of saved feed items
};

// Feed items for home page
export const mockFeedItems = [
  {
    id: 1,
    type: 'order',
    title: '需要SEO优化专家提升网站排名',
    category: 'SEO优化',
    budget: '¥5,000-8,000',
    timeline: '2周内交付',
    skills: ['SEO', '关键词研究', '内容优化'],
    publisher: {
      name: '李明',
      avatar: '',
      company: '某科技公司'
    },
    applicantCount: 12,
    createdAt: '2024-01-15T10:30:00'
  },
  {
    id: 2,
    type: 'course',
    title: 'SEO实战：从入门到精通',
    provider: '数字营销学院',
    price: 299,
    originalPrice: 599,
    rating: 4.8,
    enrollmentCount: 2341,
    coverColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    lessons: 24,
    description: '系统学习SEO优化技巧，提升网站搜索排名'
  },
  {
    id: 3,
    type: 'opc',
    name: '王芳',
    title: '资深SEO顾问',
    avatar: '',
    rating: 4.9,
    reviewCount: 128,
    skills: ['SEO策略', '技术SEO', '数据分析'],
    completedProjects: 56,
    hourlyRate: '¥300/小时'
  },
  {
    id: 4,
    type: 'order',
    title: '社交媒体账号运营（3个月）',
    category: '社交媒体',
    budget: '¥12,000-15,000',
    timeline: '3个月',
    skills: ['小红书运营', '内容创作', '粉丝增长'],
    publisher: {
      name: '张总',
      avatar: '',
      company: '美妆品牌'
    },
    applicantCount: 8,
    createdAt: '2024-01-14T16:20:00'
  },
  {
    id: 5,
    type: 'course',
    title: '小红书运营实战课',
    provider: '新媒体研究院',
    price: 199,
    originalPrice: 399,
    rating: 4.7,
    enrollmentCount: 1892,
    coverColor: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    lessons: 18,
    description: '掌握小红书算法，打造爆款笔记'
  },
  {
    id: 6,
    type: 'course',
    title: 'Google Analytics数据分析',
    provider: '数据驱动学院',
    price: 0,
    originalPrice: 299,
    rating: 4.6,
    enrollmentCount: 3421,
    coverColor: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    lessons: 12,
    description: '免费学习GA4，掌握网站数据分析'
  },
  {
    id: 7,
    type: 'opc',
    name: '陈杰',
    title: '社交媒体营销专家',
    avatar: '',
    rating: 4.8,
    reviewCount: 89,
    skills: ['小红书', '抖音', '微博运营'],
    completedProjects: 42,
    hourlyRate: '¥250/小时'
  },
  {
    id: 8,
    type: 'order',
    title: '品牌策划与内容营销方案',
    category: '品牌策划',
    budget: '¥20,000-30,000',
    timeline: '1个月',
    skills: ['品牌定位', '内容策略', '视觉设计'],
    publisher: {
      name: '刘经理',
      avatar: '',
      company: '创业公司'
    },
    applicantCount: 15,
    createdAt: '2024-01-13T09:00:00'
  },
  {
    id: 9,
    type: 'course',
    title: '内容营销策略与执行',
    provider: '内容营销实验室',
    price: 399,
    originalPrice: 799,
    rating: 4.9,
    enrollmentCount: 1567,
    coverColor: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    lessons: 32,
    description: '从策略到执行，打造高效内容营销体系'
  },
  {
    id: 10,
    type: 'opc',
    name: '林小雨',
    title: '品牌策划总监',
    avatar: '',
    rating: 5.0,
    reviewCount: 67,
    skills: ['品牌策略', 'VI设计', '营销方案'],
    completedProjects: 38,
    hourlyRate: '¥500/小时'
  },
  {
    id: 'gb1',
    type: 'group_buy',
    groupBuyId: 1,
    title: '小红书运营实战特训',
    category: '社交媒体运营',
    description: '系统学习小红书账号运营、内容策划、数据分析，从0到1打造爆款笔记',
    leader: { id: 1, nickname: '张三', avatar: '' },
    targetMembers: 10,
    currentMembers: 8,
    priceTiers: [{ count: 10, price: 199 }, { count: 20, price: 149 }],
    currentPrice: 199,
    originalPrice: 399,
    status: 'recruiting',
    deadline: '2026-04-10',
    skillsRequired: ['小红书', '内容运营', '数据分析'],
    createdAt: '2026-04-01'
  },
  {
    id: 'gb2',
    type: 'group_buy',
    groupBuyId: 2,
    title: 'Google Ads高级投放策略',
    category: 'SEM竞价广告',
    description: '深入学习Google Ads投放技巧、智能出价、再营销策略',
    leader: { id: 2, nickname: '李明', avatar: '' },
    targetMembers: 20,
    currentMembers: 20,
    priceTiers: [{ count: 10, price: 299 }, { count: 20, price: 249 }],
    currentPrice: 249,
    originalPrice: 499,
    status: 'pending_vote',
    deadline: '2026-04-08',
    skillsRequired: ['Google Ads', 'SEM', '数据分析'],
    createdAt: '2026-03-28'
  }
];

// Courses
export const mockCourses = [
  {
    id: 1,
    title: 'SEO实战：从入门到精通',
    provider: '数字营销学院',
    price: 299,
    originalPrice: 599,
    rating: 4.8,
    enrollmentCount: 2341,
    coverColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    lessons: [
      { title: 'SEO基础概念', duration: '15:30' },
      { title: '关键词研究方法', duration: '22:45' },
      { title: '页面优化技巧', duration: '18:20' },
      { title: '外链建设策略', duration: '25:10' }
    ],
    description: '系统学习SEO优化技巧，从基础概念到高级策略，帮助你提升网站搜索排名，获取更多自然流量。'
  },
  {
    id: 2,
    title: '小红书运营实战课',
    provider: '新媒体研究院',
    price: 199,
    originalPrice: 399,
    rating: 4.7,
    enrollmentCount: 1892,
    coverColor: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    lessons: [
      { title: '小红书算法解析', duration: '12:00' },
      { title: '爆款笔记创作', duration: '20:30' },
      { title: '粉丝增长策略', duration: '16:45' }
    ],
    description: '掌握小红书算法机制，学习爆款笔记创作技巧，实现快速涨粉和变现。'
  },
  {
    id: 3,
    title: 'Google Analytics数据分析',
    provider: '数据驱动学院',
    price: 0,
    originalPrice: 299,
    rating: 4.6,
    enrollmentCount: 3421,
    coverColor: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    lessons: [
      { title: 'GA4基础设置', duration: '10:20' },
      { title: '事件追踪配置', duration: '18:30' },
      { title: '数据报告解读', duration: '22:00' }
    ],
    description: '免费学习GA4新版本，掌握网站数据分析技能，用数据驱动决策。'
  },
  {
    id: 4,
    title: '内容营销策略与执行',
    provider: '内容营销实验室',
    price: 399,
    originalPrice: 799,
    rating: 4.9,
    enrollmentCount: 1567,
    coverColor: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    lessons: [
      { title: '内容营销框架', duration: '25:00' },
      { title: '用户画像分析', duration: '20:15' },
      { title: '内容日历规划', duration: '18:30' }
    ],
    description: '从策略到执行，打造高效内容营销体系，提升品牌影响力。'
  },
  {
    id: 5,
    title: '品牌策划全案实战',
    provider: '品牌研究院',
    price: 499,
    originalPrice: 999,
    rating: 4.8,
    enrollmentCount: 987,
    coverColor: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    lessons: [
      { title: '品牌定位方法论', duration: '30:00' },
      { title: 'VI系统设计', duration: '28:45' },
      { title: '品牌传播策略', duration: '24:20' }
    ],
    description: '系统学习品牌策划方法论，从定位到视觉，打造有影响力的品牌。'
  },
  {
    id: 6,
    title: 'SEM竞价广告投放',
    provider: '广告投放学院',
    price: 349,
    originalPrice: 699,
    rating: 4.5,
    enrollmentCount: 1234,
    coverColor: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    lessons: [
      { title: '竞价广告原理', duration: '15:30' },
      { title: '账户结构搭建', duration: '22:00' },
      { title: '关键词出价策略', duration: '19:45' }
    ],
    description: '掌握SEM竞价广告投放技巧，优化广告效果，降低获客成本。'
  }
];

// Orders
export const mockOrders = [
  {
    id: 1,
    title: '需要SEO优化专家提升网站排名',
    category: 'SEO优化',
    budget: '¥5,000-8,000',
    timeline: '2周内交付',
    skills: ['SEO', '关键词研究', '内容优化'],
    status: 'open',
    applicantCount: 12,
    publisher: {
      name: '李明',
      avatar: '',
      company: '某科技公司'
    },
    description: '我们的网站需要全面的SEO优化，包括技术SEO、内容优化和外链建设。',
    createdAt: '2024-01-15T10:30:00'
  },
  {
    id: 2,
    title: '社交媒体账号运营（3个月）',
    category: '社交媒体',
    budget: '¥12,000-15,000',
    timeline: '3个月',
    skills: ['小红书运营', '内容创作', '粉丝增长'],
    status: 'open',
    applicantCount: 8,
    publisher: {
      name: '张总',
      avatar: '',
      company: '美妆品牌'
    },
    description: '需要专业团队运营小红书账号，包括内容创作、互动维护和数据分析。',
    createdAt: '2024-01-14T16:20:00'
  },
  {
    id: 3,
    title: '品牌策划与内容营销方案',
    category: '品牌策划',
    budget: '¥20,000-30,000',
    timeline: '1个月',
    skills: ['品牌定位', '内容策略', '视觉设计'],
    status: 'in_progress',
    applicantCount: 15,
    publisher: {
      name: '刘经理',
      avatar: '',
      company: '创业公司'
    },
    description: '新品牌需要完整的品牌策划方案，包括定位、VI设计和营销方案。',
    createdAt: '2024-01-13T09:00:00'
  },
  {
    id: 4,
    title: 'Google Ads广告投放优化',
    category: 'SEM广告',
    budget: '¥8,000-12,000',
    timeline: '1个月内',
    skills: ['Google Ads', '数据分析', 'A/B测试'],
    status: 'open',
    applicantCount: 6,
    publisher: {
      name: '王总监',
      avatar: '',
      company: '跨境电商'
    },
    description: '需要优化现有的Google Ads账户，提升ROI，降低获客成本。',
    createdAt: '2024-01-12T14:30:00'
  },
  {
    id: 5,
    title: '短视频内容制作（月度合作）',
    category: '视频制作',
    budget: '¥15,000-20,000/月',
    timeline: '长期合作',
    skills: ['视频剪辑', '脚本创作', '抖音运营'],
    status: 'completed',
    applicantCount: 20,
    publisher: {
      name: '赵老板',
      avatar: '',
      company: 'MCN机构'
    },
    description: '需要专业的短视频制作团队，每月产出30条高质量视频。',
    createdAt: '2024-01-10T11:00:00'
  }
];

// OPC Profiles
export const mockOpcProfiles = [
  {
    id: 1,
    name: '王芳',
    title: '资深SEO顾问',
    avatar: '',
    rating: 4.9,
    reviewCount: 128,
    skills: ['SEO策略', '技术SEO', '数据分析', '内容优化'],
    completedProjects: 56,
    hourlyRate: '¥300/小时',
    bio: '10年SEO经验，曾服务多家知名企业，擅长技术SEO和大型网站优化。',
    availability: '可预约'
  },
  {
    id: 2,
    name: '陈杰',
    title: '社交媒体营销专家',
    avatar: '',
    rating: 4.8,
    reviewCount: 89,
    skills: ['小红书', '抖音', '微博运营', '内容创作'],
    completedProjects: 42,
    hourlyRate: '¥250/小时',
    bio: '专注社交媒体营销5年，操盘过多个百万粉丝账号，擅长爆款内容打造。',
    availability: '忙碌'
  },
  {
    id: 3,
    name: '林小雨',
    title: '品牌策划总监',
    avatar: '',
    rating: 5.0,
    reviewCount: 67,
    skills: ['品牌策略', 'VI设计', '营销方案', '市场调研'],
    completedProjects: 38,
    hourlyRate: '¥500/小时',
    bio: '前4A公司创意总监，15年品牌策划经验，服务过众多国际品牌。',
    availability: '可预约'
  }
];

// Notifications
export const mockNotifications = [
  {
    id: 1,
    type: 'system',
    title: '系统通知',
    content: '欢迎加入OPC Hub！完成职业测评可获得专属学习推荐。',
    time: '2024-01-15T09:00:00',
    read: false
  },
  {
    id: 2,
    type: 'order',
    title: '订单提醒',
    content: '您申请的"SEO优化专家"订单已被接受，请及时联系客户。',
    time: '2024-01-14T16:30:00',
    read: false
  },
  {
    id: 3,
    type: 'course',
    title: '课程更新',
    content: '您学习的《SEO实战课》更新了第5章内容，快来学习吧！',
    time: '2024-01-14T10:00:00',
    read: true
  },
  {
    id: 4,
    type: 'message',
    title: '新消息',
    content: '王芳给您发来了一条消息："关于SEO优化方案，我有些想法想和你讨论。"',
    time: '2024-01-13T18:20:00',
    read: false
  },
  {
    id: 5,
    type: 'system',
    title: '活动通知',
    content: '新年特惠活动开始啦！全场课程8折起，限时3天。',
    time: '2024-01-12T00:00:00',
    read: true
  },
  {
    id: 6,
    type: 'order',
    title: '订单完成',
    content: '恭喜！您的订单"社交媒体运营"已完成，客户给了五星好评。',
    time: '2024-01-11T14:00:00',
    read: true
  },
  {
    id: 7,
    type: 'course',
    title: '学习提醒',
    content: '您已连续学习3天，继续保持！今日推荐：《内容营销进阶》。',
    time: '2024-01-10T09:00:00',
    read: true
  },
  {
    id: 8,
    type: 'system',
    title: '认证通过',
    content: '恭喜！您的"数字营销师"技能认证已通过审核。',
    time: '2024-01-09T11:30:00',
    read: true
  }
];

// Search data
export const mockTrendingSearches = ['SEO优化', '品牌策划', '社交媒体', '数据分析', 'Google Ads', '内容运营', '小红书', '短视频'];
export const mockRecentSearches = ['Python数据分析', '新媒体运营', 'SEO工具'];

// Assessment chat script
export const mockAssessmentScript = {
  stages: [
    {
      name: '背景',
      agentMessages: [
        '你好！我是你的职业规划助手。',
        '为了更好地为你推荐适合的职业方向，我需要了解一些背景信息。',
        '你目前是在校学生、刚毕业，还是已经工作一段时间了？'
      ],
      quickReplies: ['在校学生', '刚毕业', '工作1-3年', '工作3年以上']
    },
    {
      name: '技能',
      agentMessages: [
        '了解了！接下来让我们聊聊你的技能。',
        '在以下领域中，你有哪些经验或技能？（可多选）'
      ],
      quickReplies: ['数据分析', '内容创作', '社交媒体', 'SEO优化', '广告投放', '品牌策划']
    },
    {
      name: '兴趣',
      agentMessages: [
        '很好！现在来看看你的兴趣方向。',
        '你更喜欢哪种类型的工作内容？'
      ],
      quickReplies: ['创意策划', '数据分析', '用户运营', '技术实现', '项目管理']
    },
    {
      name: '目标',
      agentMessages: [
        '了解了你的兴趣和技能！',
        '最后，你的职业目标是什么？'
      ],
      quickReplies: ['成为专家', '创业', '升职加薪', '转行', '自由职业']
    },
    {
      name: '总结',
      agentMessages: [
        '感谢你的回答！我已经收集到足够的信息。',
        '正在为你生成职业报告...'
      ],
      quickReplies: ['查看报告']
    }
  ]
};

// Demand submit script
export const mockDemandScript = {
  turns: [
    {
      agent: '你好！我是需求助手，帮你快速发布项目需求。请问你需要什么类型的服务？',
      quickReplies: ['SEO优化', '社交媒体运营', '品牌策划', '内容创作', '广告投放']
    },
    {
      agent: '好的！请简单描述一下你的项目需求。',
      quickReplies: ['提升网站排名', '运营社交账号', '品牌升级', '其他']
    },
    {
      agent: '了解！你的预算是多少？',
      quickReplies: ['5000以下', '5000-10000', '10000-30000', '30000以上', '需要报价']
    },
    {
      agent: '预计项目周期是多久？',
      quickReplies: ['1周内', '2周内', '1个月内', '1-3个月', '长期合作']
    },
    {
      agent: '还需要什么特定技能吗？',
      quickReplies: ['不需要了', '数据分析', '设计能力', '行业经验', '英文能力']
    },
    {
      agent: '完美！我已经整理好你的需求，确认发布吗？',
      quickReplies: ['确认发布', '再修改一下']
    }
  ]
};

// Career report
export const mockCareerReport = {
  direction: '数字营销策略师',
  summary: '基于你的技能和兴趣，你非常适合从事数字营销策略师的工作。这个岗位结合了数据分析、创意策划和项目管理，符合你的职业目标。',
  radarData: {
    labels: ['SEO', '社交媒体', '数据分析', '内容营销', '品牌策划'],
    values: [85, 72, 68, 90, 55]
  },
  detailedScores: [
    { skill: '内容营销', score: 90, level: '优秀' },
    { skill: 'SEO优化', score: 85, level: '良好' },
    { skill: '社交媒体', score: 72, level: '中等' },
    { skill: '数据分析', score: 68, level: '中等' },
    { skill: '品牌策划', score: 55, level: '待提升' }
  ],
  recommendedPaths: [
    {
      title: '内容营销专家路线',
      description: '深耕内容领域，成为资深内容策略师',
      courses: ['内容营销策略与执行', '品牌故事写作'],
      time: '3-6个月'
    },
    {
      title: '全栈数字营销师',
      description: '全面发展，掌握多种营销技能',
      courses: ['SEO实战课', 'Google Analytics', 'SEM竞价广告'],
      time: '6-12个月'
    }
  ],
  salaryRange: '¥15,000-30,000/月',
  jobCount: 2341
};

// Enrollments
export const mockEnrollments = [
  {
    id: 1,
    courseId: 1,
    title: 'SEO实战：从入门到精通',
    provider: '数字营销学院',
    coverColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    progress: 65,
    completedLessons: 16,
    totalLessons: 24,
    lastStudyAt: '2024-01-15T20:30:00'
  },
  {
    id: 2,
    courseId: 3,
    title: 'Google Analytics数据分析',
    provider: '数据驱动学院',
    coverColor: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    progress: 30,
    completedLessons: 4,
    totalLessons: 12,
    lastStudyAt: '2024-01-14T19:00:00'
  },
  {
    id: 3,
    courseId: 4,
    title: '内容营销策略与执行',
    provider: '内容营销实验室',
    coverColor: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    progress: 10,
    completedLessons: 3,
    totalLessons: 32,
    lastStudyAt: '2024-01-10T21:15:00'
  }
];

// Group Buys
export const mockGroupBuys = [
  {
    id: 1,
    title: '小红书运营实战特训',
    category: '社交媒体运营',
    description: '系统学习小红书账号运营、内容策划、数据分析，从0到1打造爆款笔记',
    leader: { id: 1, nickname: '张三', avatar: '' },
    targetMembers: 10,
    currentMembers: 8,
    priceTiers: [{ count: 10, price: 199 }, { count: 20, price: 149 }],
    currentPrice: 199,
    originalPrice: 399,
    status: 'recruiting',
    deadline: '2026-04-10',
    skillsRequired: ['小红书', '内容运营', '数据分析'],
    createdAt: '2026-04-01'
  },
  {
    id: 2,
    title: 'Google Ads高级投放策略',
    category: 'SEM竞价广告',
    description: '深入学习Google Ads投放技巧、智能出价、再营销策略',
    leader: { id: 2, nickname: '李明', avatar: '' },
    targetMembers: 20,
    currentMembers: 20,
    priceTiers: [{ count: 10, price: 299 }, { count: 20, price: 249 }],
    currentPrice: 249,
    originalPrice: 499,
    status: 'pending_vote',
    deadline: '2026-04-08',
    skillsRequired: ['Google Ads', 'SEM', '数据分析'],
    createdAt: '2026-03-28'
  },
  {
    id: 3,
    title: 'AI品牌策划方法论',
    category: '品牌策划',
    description: '结合AI工具学习品牌定位、视觉设计、传播策略的全流程',
    leader: { id: 3, nickname: '王芳', avatar: '' },
    targetMembers: 15,
    currentMembers: 5,
    priceTiers: [{ count: 10, price: 349 }, { count: 15, price: 279 }],
    currentPrice: 349,
    originalPrice: 599,
    status: 'recruiting',
    deadline: '2026-04-15',
    skillsRequired: ['品牌策划', 'AI工具', '视觉设计'],
    createdAt: '2026-04-02'
  },
  {
    id: 4,
    title: 'SEO全栈实战营',
    category: 'SEO优化',
    description: '从关键词研究到技术SEO，全面掌握搜索引擎优化',
    leader: { id: 1, nickname: '张三', avatar: '' },
    targetMembers: 10,
    currentMembers: 10,
    priceTiers: [{ count: 10, price: 259 }],
    currentPrice: 259,
    originalPrice: 399,
    status: 'in_progress',
    deadline: '2026-03-25',
    skillsRequired: ['SEO', '关键词研究', '内容优化'],
    createdAt: '2026-03-15'
  }
];

// Group Buy Members
export const mockGroupBuyMembers = {
  1: [
    { id: 1, nickname: '张三', role: 'leader', joinedAt: '2026-04-01' },
    { id: 4, nickname: '赵六', role: 'member', joinedAt: '2026-04-02' },
    { id: 5, nickname: '孙七', role: 'member', joinedAt: '2026-04-02' },
    { id: 6, nickname: '周八', role: 'member', joinedAt: '2026-04-03' },
    { id: 7, nickname: '吴九', role: 'member', joinedAt: '2026-04-03' },
    { id: 8, nickname: '郑十', role: 'member', joinedAt: '2026-04-04' },
    { id: 9, nickname: '陈一一', role: 'member', joinedAt: '2026-04-04' },
    { id: 10, nickname: '林二二', role: 'member', joinedAt: '2026-04-04' }
  ]
};

// Instructor Applications
export const mockInstructorApplications = [
  {
    id: 101,
    name: '刘教授',
    title: 'Google认证讲师 | 10年投放经验',
    rating: 4.9,
    students: 5200,
    proposal: '将从实际案例出发，教授最新Google Ads投放策略...',
    price: 249,
    timeline: '4周 (每周2次直播)',
    voteApprove: 12,
    voteReject: 3
  },
  {
    id: 102,
    name: '张导师',
    title: '前百度高级优化师 | SEM专家',
    rating: 4.7,
    students: 3800,
    proposal: '结合百度+Google双平台经验，提供跨平台投放方法论...',
    price: 269,
    timeline: '3周 (密集训练营)',
    voteApprove: 5,
    voteReject: 8
  },
  {
    id: 103,
    name: '陈老师',
    title: '独立数字营销顾问',
    rating: 4.8,
    students: 4100,
    proposal: '从0到1系统化教学，含1对1答疑和实操演练...',
    price: 239,
    timeline: '5周 (含实操周)',
    voteApprove: 8,
    voteReject: 4
  }
];

// Group Buy Script for creation flow
export const mockGroupBuyScript = {
  turns: [
    { agent: '想学什么方向呢？选择一个感兴趣的领域：', quickReplies: ['SEO优化', '社交媒体运营', '内容营销', '数据分析', '品牌策划', 'SEM竞价广告'] },
    { agent: '好的！请详细描述一下你想学什么，越具体越好：', input: true },
    { agent: '希望多少人一起学呢？人越多价格越优惠哦：', quickReplies: ['10人小班', '20人标准班', '50人大班'] },
    { agent: '期望的价格区间是多少？', quickReplies: ['100-200元/人', '200-300元/人', '300-500元/人', '500元以上/人'] },
    { agent: '希望老师具备哪些技能？可多选：', quickReplies: ['实战经验丰富', '大厂背景', '认证讲师', '1对1辅导', '提供录播回放'] },
    { agent: '拼团截止日期设为多久后？', quickReplies: ['3天后', '1周后', '2周后', '1个月后'] }
  ]
};

// Messages for AI chat
export const mockMessages = [
  {
    id: 1,
    sender: 'agent',
    content: '你好！我是OPC Hub智能助手，有什么可以帮助你的吗？',
    time: '10:00'
  },
  {
    id: 2,
    sender: 'user',
    content: '我想学习SEO，有什么推荐的课程吗？',
    time: '10:05'
  },
  {
    id: 3,
    sender: 'agent',
    content: '根据你的需求，我推荐《SEO实战：从入门到精通》这门课程。它涵盖了关键词研究、页面优化、外链建设等核心内容，已经有2300+学员学习。',
    time: '10:06'
  }
];

// Check-ins
export const mockCheckIns = {
  1: [ // group_buy_id: 1
    { id: 1, user_id: 1, check_in_date: '2026-04-01', type: 'daily_study', notes: '学习了小红书账号定位策略', status: 'verified', proof_url: '' },
    { id: 2, user_id: 1, check_in_date: '2026-04-02', type: 'daily_study', notes: '研究了爆款笔记的标题技巧', status: 'verified', proof_url: '' },
    { id: 3, user_id: 1, check_in_date: '2026-04-03', type: 'daily_study', notes: '完成了数据分析模块的作业', status: 'pending', proof_url: '' },
    { id: 4, user_id: 2, check_in_date: '2026-04-01', type: 'daily_study', notes: '学习了内容创作基础', status: 'verified', proof_url: '' },
    { id: 5, user_id: 2, check_in_date: '2026-04-02', type: 'daily_study', notes: '完成了课后练习', status: 'verified', proof_url: '' },
    { id: 6, user_id: 2, check_in_date: '2026-04-03', type: 'daily_study', notes: '观看了直播回放', status: 'verified', proof_url: '' },
    { id: 7, user_id: 3, check_in_date: '2026-04-01', type: 'daily_study', notes: '学习了小红书基础', status: 'verified', proof_url: '' },
    { id: 8, user_id: 3, check_in_date: '2026-04-02', type: 'daily_study', notes: '研究了案例分享', status: 'pending', proof_url: '' },
    { id: 9, user_id: 4, check_in_date: '2026-04-01', type: 'daily_study', notes: '开始学习第一课', status: 'verified', proof_url: '' },
    { id: 10, user_id: 4, check_in_date: '2026-04-02', type: 'daily_study', notes: '学习了第二课', status: 'verified', proof_url: '' },
    { id: 11, user_id: 5, check_in_date: '2026-04-01', type: 'daily_study', notes: '开始了课程学习', status: 'verified', proof_url: '' },
    { id: 12, user_id: 5, check_in_date: '2026-04-02', type: 'daily_study', notes: '完成了作业', status: 'verified', proof_url: '' },
    { id: 13, user_id: 5, check_in_date: '2026-04-03', type: 'daily_study', notes: '学习了进阶内容', status: 'verified', proof_url: '' },
    { id: 14, user_id: 6, check_in_date: '2026-04-01', type: 'daily_study', notes: '开始学习', status: 'verified', proof_url: '' },
    { id: 15, user_id: 6, check_in_date: '2026-04-02', type: 'daily_study', notes: '继续学习', status: 'pending', proof_url: '' }
  ]
};

// Check-in Rules
export const mockCheckInRules = {
  1: { id: 1, group_buy_id: 1, frequency: 'weekly', required_count: 3, penalty_type: 'warning', is_active: true },
  2: { id: 2, group_buy_id: 2, frequency: 'daily', required_count: 1, penalty_type: 'fee_deduction', is_active: true },
  4: { id: 3, group_buy_id: 4, frequency: 'weekly', required_count: 3, penalty_type: 'warning', is_active: true }
};

// Attendance Stats
export const mockAttendanceStats = {
  1: { // group_buy_id: 1
    overall_rate: 87,
    members: [
      { user_id: 1, nickname: '张三', avatar: '', role: 'leader', check_ins: 12, missed: 2, rate: 86, status: 'normal' },
      { user_id: 2, nickname: '李四', avatar: '', role: 'member', check_ins: 14, missed: 0, rate: 100, status: 'normal' },
      { user_id: 3, nickname: '王五', avatar: '', role: 'member', check_ins: 10, missed: 4, rate: 71, status: 'warning' },
      { user_id: 4, nickname: '赵六', avatar: '', role: 'member', check_ins: 8, missed: 6, rate: 57, status: 'danger' },
      { user_id: 5, nickname: '孙七', avatar: '', role: 'member', check_ins: 13, missed: 1, rate: 93, status: 'normal' },
      { user_id: 6, nickname: '周八', avatar: '', role: 'member', check_ins: 11, missed: 3, rate: 79, status: 'warning' }
    ]
  }
};

// Transactions
export const mockTransactions = [
  { id: 1, group_buy_id: 1, title: '小红书运营实战特训', payer: '张三', amount: 199, fee: 10, total: 209, method: 'wechat_pay', status: 'escrow_held', paid_at: '2026-04-02', escrow: { held: 199, released: 50, conditions: { milestones_total: 5, milestones_done: 2, attendance_threshold: 80, attendance_current: 86 } } },
  { id: 2, group_buy_id: 2, title: 'Google Ads高级投放策略', payer: '张三', amount: 249, fee: 12, total: 261, method: 'alipay', status: 'paid', paid_at: '2026-04-03', escrow: null },
  { id: 3, group_buy_id: null, title: 'SEO基础课程', payer: '张三', amount: 99, fee: 5, total: 104, method: 'wechat_pay', status: 'released', paid_at: '2026-03-15', escrow: { held: 99, released: 99, conditions: { milestones_total: 3, milestones_done: 3, attendance_threshold: 80, attendance_current: 92 } } },
  { id: 4, group_buy_id: null, title: '内容营销入门', payer: '张三', amount: 149, fee: 7, total: 156, method: 'wechat_pay', status: 'refunded', paid_at: '2026-03-01', escrow: null }
];

// Pending Verifications (for leader to approve)
export const mockPendingVerifications = [
  { id: 10, user_id: 3, nickname: '王五', check_in_date: '2026-04-03', notes: '完成了第三章的课后练习', proof_url: '', status: 'pending' },
  { id: 11, user_id: 6, nickname: '周八', check_in_date: '2026-04-03', notes: '观看了直播回放并做了笔记', proof_url: '', status: 'pending' }
];

// Payment status for group buys
export const mockPaymentStatus = {
  1: { status: 'escrow_held', amount: 199, released: 50 },
  2: { status: 'unpaid', amount: 249, released: 0 },
  4: { status: 'released', amount: 259, released: 259 }
};

// Escrow milestone mapping
export const mockEscrowMilestones = {
  1: [
    { id: 1, title: '课程开班与介绍', release_amount: 40, status: 'approved' },
    { id: 2, title: '第一章学习完成', release_amount: 40, status: 'approved' },
    { id: 3, title: '第二章学习完成', release_amount: 40, status: 'submitted' },
    { id: 4, title: '第三章学习完成', release_amount: 40, status: 'pending' },
    { id: 5, title: '结业考核通过', release_amount: 39, status: 'pending' }
  ]
};

// Friend Activity - social proof for feed cards
export const mockFriendActivity = {
  // group_buy_id -> friends participating
  1: [{ nickname: '李四', avatar: '' }, { nickname: '王五', avatar: '' }],
  2: [{ nickname: '孙七', avatar: '' }],
  // course_id -> friends learning
  101: [{ nickname: '赵六', avatar: '' }, { nickname: '周八', avatar: '' }],
  // order_id -> friends applied
  201: [{ nickname: '李四', avatar: '' }],
};

// Share statistics
export const mockShareStats = {
  totalShares: 23,
  totalInvited: 8,
  totalJoined: 5,
  recentInvites: [
    { name: '李明', avatar: '李', joinedAt: '2天前', status: 'joined' },
    { name: '王芳', avatar: '王', joinedAt: '3天前', status: 'pending' },
    { name: '赵强', avatar: '赵', joinedAt: '5天前', status: 'joined' }
  ]
};

// Learning Progress - for profile progress cards
export const mockLearningProgress = [
  { id: 1, type: 'course', title: 'SEO基础到精通', progress: 68, cover: 'chart-up', provider: '王芳老师' },
  { id: 2, type: 'course', title: '社交媒体运营实战', progress: 35, cover: 'chart-up', provider: '刘教授' },
  { id: 3, type: 'group_buy', title: '小红书运营实战特训', progress: 40, cover: 'chart-up', provider: '拼团学习' },
];
