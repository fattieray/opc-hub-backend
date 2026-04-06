/**
 * OPC Hub H5 Prototype - Hash-based SPA Router
 */

// Route configuration
const routes = {
  // Tab pages (showTabBar: true)
  'home': {
    module: 'home',
    title: '发现',
    showTabBar: true,
    showNavBar: false,
    navTitle: ''
  },
  'learning-hub': {
    module: 'learning-hub',
    title: '学习',
    showTabBar: true,
    showNavBar: false,
    navTitle: ''
  },
  'order-hall': {
    module: 'order-hall',
    title: '订单',
    showTabBar: true,
    showNavBar: false,
    navTitle: ''
  },
  'ai-hub': {
    module: 'ai-hub',
    title: '智能助手',
    showTabBar: true,
    showNavBar: false,
    navTitle: ''
  },
  'profile': {
    module: 'profile',
    title: '我的',
    showTabBar: true,
    showNavBar: false,
    navTitle: ''
  },
  
  // Auth pages (no tabBar, no navBar)
  'login': {
    module: 'login',
    title: '登录',
    showTabBar: false,
    showNavBar: false,
    navTitle: ''
  },
  'role-select': {
    module: 'role-select',
    title: '选择角色',
    showTabBar: false,
    showNavBar: false,
    navTitle: ''
  },
  
  // Sub pages (navBar with back, no tabBar)
  'assessment-entry': {
    module: 'assessment-entry',
    title: '职业测评',
    showTabBar: false,
    showNavBar: true,
    navTitle: '职业测评'
  },
  'assessment-chat': {
    module: 'assessment-chat',
    title: '职业测评',
    showTabBar: false,
    showNavBar: true,
    navTitle: '职业测评'
  },
  'career-report': {
    module: 'career-report',
    title: '职业报告',
    showTabBar: false,
    showNavBar: true,
    navTitle: '我的职业报告'
  },
  'my-courses': {
    module: 'my-courses',
    title: '我的课程',
    showTabBar: false,
    showNavBar: true,
    navTitle: '我的课程'
  },
  'course-detail': {
    module: 'course-detail',
    title: '课程详情',
    showTabBar: false,
    showNavBar: true,
    navTitle: '课程详情'
  },
  'video-player': {
    module: 'video-player',
    title: '视频播放',
    showTabBar: false,
    showNavBar: true,
    navTitle: '视频播放'
  },
  'order-detail': {
    module: 'order-detail',
    title: '订单详情',
    showTabBar: false,
    showNavBar: true,
    navTitle: '订单详情'
  },
  'my-orders': {
    module: 'my-orders',
    title: '我的订单',
    showTabBar: false,
    showNavBar: true,
    navTitle: '我的订单'
  },
  'order-progress': {
    module: 'order-progress',
    title: '订单进度',
    showTabBar: false,
    showNavBar: true,
    navTitle: '订单进度'
  },
  'demand-submit': {
    module: 'demand-submit',
    title: '发布需求',
    showTabBar: false,
    showNavBar: true,
    navTitle: '发布需求'
  },
  'enterprise-mgmt': {
    module: 'enterprise-mgmt',
    title: '企业管理',
    showTabBar: false,
    showNavBar: true,
    navTitle: '企业管理'
  },
  'order-apply': {
    module: 'order-apply',
    title: '申请订单',
    showTabBar: false,
    showNavBar: true,
    navTitle: '申请订单'
  },
  'ai-chat': {
    module: 'ai-chat',
    title: '智能助手',
    showTabBar: false,
    showNavBar: true,
    navTitle: '智能助手'
  },
  'message-center': {
    module: 'message-center',
    title: '消息中心',
    showTabBar: false,
    showNavBar: true,
    navTitle: '消息中心'
  },
  'search': {
    module: 'search',
    title: '搜索',
    showTabBar: false,
    showNavBar: true,
    navTitle: '搜索'
  },
  'settings': {
    module: 'settings',
    title: '设置',
    showTabBar: false,
    showNavBar: true,
    navTitle: '设置'
  },
  'group-buy-create': {
    module: 'group-buy-create',
    title: '发起拼团',
    showTabBar: false,
    showNavBar: true,
    navTitle: '发起学习拼团'
  },
  'group-buy-detail': {
    module: 'group-buy-detail',
    title: '拼团详情',
    showTabBar: false,
    showNavBar: true,
    navTitle: '拼团详情'
  },
  'group-buy-vote': {
    module: 'group-buy-vote',
    title: '选择老师',
    showTabBar: false,
    showNavBar: true,
    navTitle: '投票选老师'
  },
  'checkin-submit': {
    module: 'checkin-submit',
    title: '学习打卡',
    showTabBar: false,
    showNavBar: true,
    navTitle: '学习打卡'
  },
  'attendance-report': {
    module: 'attendance-report',
    title: '出勤报告',
    showTabBar: false,
    showNavBar: true,
    navTitle: '出勤报告'
  },
  'payment-checkout': {
    module: 'payment-checkout',
    title: '确认支付',
    showTabBar: false,
    showNavBar: true,
    navTitle: '确认支付'
  },
  'payment-history': {
    module: 'payment-history',
    title: '交易记录',
    showTabBar: false,
    showNavBar: true,
    navTitle: '交易记录'
  },
  'share-poster': {
    module: 'share-poster',
    title: '分享海报',
    showTabBar: false,
    showNavBar: true,
    navTitle: '分享海报'
  },
  'invite-landing': {
    module: 'invite-landing',
    title: '邀请加入',
    showTabBar: false,
    showNavBar: false,
    navTitle: ''
  }
};

// Page modules cache
const pageModules = {};

// Current route state
let currentRoute = null;
let currentParams = {};

/**
 * Initialize the router
 */
export function initRouter() {
  // Listen for hash changes
  window.addEventListener('hashchange', handleRouteChange);
  
  // Handle initial route
  handleRouteChange();
}

/**
 * Handle route change
 */
async function handleRouteChange() {
  const hash = window.location.hash.slice(1) || '/home';
  const { path, params } = parseHash(hash);
  
  currentParams = params;
  
  const routeConfig = routes[path];
  
  if (!routeConfig) {
    console.error(`Route not found: ${path}`);
    navigate('home');
    return;
  }
  
  currentRoute = path;
  
  // Update UI
  updateTabBar(routeConfig.showTabBar, path);
  updateNavBar(routeConfig.showNavBar, routeConfig.navTitle);
  
  // Load and render page
  await loadPage(routeConfig.module, params);
}

/**
 * Parse hash into path and params
 */
function parseHash(hash) {
  // Remove leading slash
  hash = hash.replace(/^\//, '');
  
  // Split path and query string
  const [pathPart, queryString] = hash.split('?');
  const path = pathPart || 'home';
  
  // Parse query params
  const params = {};
  if (queryString) {
    const searchParams = new URLSearchParams(queryString);
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
  }
  
  return { path, params };
}

/**
 * Load page module
 */
async function loadPage(moduleName, params) {
  const appContainer = document.getElementById('app');
  
  if (!appContainer) {
    console.error('App container not found');
    return;
  }
  
  // Show loading state
  appContainer.innerHTML = '<div class="flex-center" style="height: 100%;"><div class="loading-spinner"></div></div>';
  
  try {
    // Check if module is already loaded
    if (!pageModules[moduleName]) {
      // Dynamically import page module
      const module = await import(`../pages/${moduleName}.js`);
      pageModules[moduleName] = module;
    }
    
    const pageModule = pageModules[moduleName];
    
    // Render page
    appContainer.innerHTML = '';
    if (pageModule.render) {
      pageModule.render(appContainer, params);
    } else {
      appContainer.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📄</div><div class="empty-state-title">页面建设中</div><div class="empty-state-desc">${moduleName} 页面即将上线</div></div>`;
    }
    
    // Initialize page
    if (pageModule.init) {
      pageModule.init(params);
    }
    
    // Add page enter animation
    appContainer.classList.add('page-enter');
    setTimeout(() => {
      appContainer.classList.remove('page-enter');
    }, 300);
    
  } catch (error) {
    console.error(`Failed to load page: ${moduleName}`, error);
    appContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <div class="empty-state-title">页面加载失败</div>
        <div class="empty-state-desc">请稍后重试</div>
        <button class="btn btn-primary" onclick="window.location.reload()">刷新页面</button>
      </div>
    `;
  }
}

/**
 * Update tab bar visibility and active state
 */
function updateTabBar(show, activePath) {
  const tabBar = document.getElementById('tab-bar');
  
  if (!tabBar) return;
  
  if (show) {
    tabBar.classList.remove('hidden');
    
    // Update active tab
    const tabs = tabBar.querySelectorAll('.tab-item');
    tabs.forEach(tab => {
      const tabPath = tab.dataset.path;
      if (tabPath === activePath) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });
  } else {
    tabBar.classList.add('hidden');
  }
}

/**
 * Update navigation bar visibility and title
 */
function updateNavBar(show, title) {
  const navBar = document.getElementById('nav-bar');
  
  if (!navBar) return;
  
  if (show) {
    navBar.classList.remove('hidden');
    
    // Update title
    const titleEl = navBar.querySelector('.nav-title');
    if (titleEl && title) {
      titleEl.textContent = title;
    }
  } else {
    navBar.classList.add('hidden');
  }
}

/**
 * Navigate to a path
 */
export function navigate(path, params = {}) {
  const queryString = Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  
  const hash = queryString ? `#/${path}?${queryString}` : `#/${path}`;
  window.location.hash = hash;
}

/**
 * Go back
 */
export function goBack() {
  window.history.back();
}

/**
 * Get current route params
 */
export function getParams() {
  return { ...currentParams };
}

/**
 * Get current route path
 */
export function getCurrentRoute() {
  return currentRoute;
}

/**
 * Register a page module (for pre-loading)
 */
export function registerPage(name, module) {
  pageModules[name] = module;
}

/**
 * Check if a route exists
 */
export function hasRoute(path) {
  return !!routes[path];
}

/**
 * Get route config
 */
export function getRouteConfig(path) {
  return routes[path];
}
