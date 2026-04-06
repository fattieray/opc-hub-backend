# OPC Hub v4 - Low-Fidelity Wireframes

> WeChat Mini-Program | Mobile-First Design (375px width) | Xiaohongshu-inspired UI

---

## Table of Contents

1. [Login / Registration Flow](#a-login--registration-flow)
   - [A1. Welcome / Login Page](#a1-welcome--login-page)
   - [A2. Role Selection](#a2-role-selection)
2. [Tab 1 — Home / Discovery](#b-tab-1--home--discovery)
   - [B1. Home Feed](#b1-home-feed)
   - [B2. Search Page](#b2-search-page)
3. [Tab 2 — Learn](#c-tab-2--learn)
   - [C1. Learning Hub](#c1-learning-hub)
   - [C2. AI Assessment Entry](#c2-ai-assessment-entry)
   - [C3. Assessment Conversation Flow](#c3-assessment-conversation-flow)
   - [C4. Career Report Page](#c4-career-report-page)
   - [C5. Learning Center](#c5-learning-center)
   - [C6. Course Detail Page](#c6-course-detail-page)
   - [C7. Video Player Page](#c7-video-player-page)
4. [Tab 3 — Orders](#d-tab-3--orders)
   - [D1. Order Hall](#d1-order-hall)
   - [D2. Order Detail Page](#d2-order-detail-page)
   - [D3. My Orders Page](#d3-my-orders-page)
   - [D4. Order Progress Page](#d4-order-progress-page)
5. [Tab 4 — AI Assistant](#e-tab-4--ai-assistant)
   - [E1. AI Assistant Hub](#e1-ai-assistant-hub)
   - [E2. AI Chat Interface](#e2-ai-chat-interface)
   - [E3. Message Center](#e3-message-center)
6. [Tab 5 — Me](#f-tab-5--me)
   - [F1. My Profile / Dashboard](#f1-my-profile--dashboard)
   - [F2. Settings Page](#f2-settings-page)
7. [Enterprise-Specific Flows](#g-enterprise-specific-flows)
   - [G1. Enterprise Demand Submission](#g1-enterprise-demand-submission)
   - [G2. Enterprise Order Management](#g2-enterprise-order-management)
8. [Key Flow: Order Application](#h-key-flow-order-application)
   - [H1. Apply for Order](#h1-apply-for-order)

---

## A. Login / Registration Flow

---

### A1. Welcome / Login Page

**Purpose:** First screen for new and returning users. Primary entry point via WeChat login.

```
┌────────────────────────────────────────┐
│                                        │
│                                        │
│           ┌──────────┐                 │
│           │   LOGO   │                 │
│           │  (icon)  │                 │
│           └──────────┘                 │
│                                        │
│         ━━━━━━━━━━━━━━━━               │
│          OPC Hub v4                    │
│         ━━━━━━━━━━━━━━━━               │
│                                        │
│     "Connect. Learn. Earn."            │
│                                        │
│                                        │
│                                        │
│                                        │
│     ┌────────────────────────┐         │
│     │  [WeChat Icon]         │         │
│     │  微信一键登录           │         │
│     │  (WeChat One-Tap Login)│         │
│     └────────────────────────┘         │
│                                        │
│     ┌────────────────────────┐         │
│     │  手机号登录             │         │
│     │  (Phone Number Login)  │         │
│     └────────────────────────┘         │
│                                        │
│                                        │
│     [✓] I agree to Terms of Service    │
│         and Privacy Policy             │
│                                        │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** WeChat login button → Triggers WeChat auth → Role Selection (first time) or Home (returning)
- **Tap** Phone login → Phone number input screen
- **Tap** Terms checkbox → Toggle agreement state (required for login)
- **Tap** Terms/Privacy links → Opens webview with legal docs

**Navigation:**
- **From:** Mini-program launch
- **To:** Role Selection (A2) or Home Feed (B1)

---

### A2. Role Selection

**Purpose:** Post-registration role selection that determines default user experience and home screen content.

```
┌────────────────────────────────────────┐
│                                        │
│         选择你的身份                   │
│     Choose Your Identity               │
│                                        │
│                                        │
│     ┌────────────────────────┐         │
│     │                        │         │
│     │      ┌──────┐          │         │
│     │      │  📚  │          │         │
│     │      └──────┘          │         │
│     │                        │         │
│     │   我想学习技能          │         │
│     │   I Want to Learn      │         │
│     │                        │         │
│     │   Access courses,      │         │
│     │   assessments, and     │         │
│     │   career guidance      │         │
│     │                        │         │
│     └────────────────────────┘         │
│                                        │
│     ┌────────────────────────┐         │
│     │                        │         │
│     │      ┌──────┐          │         │
│     │      │  💼  │          │         │
│     │      └──────┘          │         │
│     │                        │         │
│     │   我需要专业服务        │         │
│     │   I Need Services      │         │
│     │                        │         │
│     │   Post requirements,   │         │
│     │   find OPC talent      │         │
│     │                        │         │
│     └────────────────────────┘         │
│                                        │
│                                        │
│     [You can switch roles anytime      │
│      in Settings]                      │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** "Learn" card → Sets role to Learner → Home Feed (B1) with learning focus
- **Tap** "Services" card → Sets role to Enterprise → Home Feed (B1) with service focus
- **Note:** Role can be changed later in Settings

**Navigation:**
- **From:** Welcome/Login (A1) after successful auth
- **To:** Home Feed (B1)

---

## B. Tab 1 — Home / Discovery

---

### B1. Home Feed

**Purpose:** Main discovery screen with Xiaohongshu-style dual-column waterfall feed mixing orders, courses, and OPC showcases.

```
┌────────────────────────────────────────┐
│  🔍 Search orders, courses...    🔔   │
├────────────────────────────────────────┤
│  [All] [Marketing] [Design] [Dev] ▶   │
│   ◄  [Data] [Product] [More...]       │
├────────────────────────────────────────┤
│                                        │
│  ┌──────────┐  ┌──────────┐           │
│  │  [IMG]   │  │  [IMG]   │           │
│  │  Cover   │  │  Cover   │           │
│  └──────────┘  └──────────┘           │
│  Logo Brand A  Logo Brand B           │
│  Marketing     Website Redesign       │
│  Campaign      $5,000-$8,000          │
│  $2k-3k • 5d   7 days left            │
│  [Order Card]  [Order Card]           │
│                                        │
│  ┌──────────┐  ┌──────────┐           │
│  │  [IMG]   │  │  [IMG]   │           │
│  │  Course  │  │  Avatar  │           │
│  │  Cover   │  │  Photo   │           │
│  └──────────┘  └──────────┘           │
│  UX Design     👤 Sarah Chen          │
│  Fundamentals  Marketing • SEO        │
│  ¥299 • 1.2k   ⭐ 4.9 (128 reviews)   │
│  [Course Card] [OPC Card]             │
│                                        │
│  ┌──────────┐  ┌──────────┐           │
│  │  [IMG]   │  │  [IMG]   │           │
│  │  Cover   │  │  Cover   │           │
│  └──────────┘  └──────────┘           │
│  Logo Brand C  Python for Data        │
│  App Dev       Analysis               │
│  $8k-12k       ¥199 • 890 students    │
│  [Order Card]  [Course Card]          │
│                                        │
│              ↓ Pull to refresh        │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
│ Home  Learn Orders  AI    Me          │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Pull down** → Refresh feed content
- **Scroll down** → Infinite scroll loads more cards
- **Tap** Search bar → Opens Search Page (B2)
- **Tap** Category pill → Filter feed by category
- **Tap** Order card → Order Detail (D2)
- **Tap** Course card → Course Detail (C6)
- **Tap** OPC card → OPC Profile (not in scope)
- **Tap** Notification bell → Message Center (E3)
- **Tap** Bottom tabs → Navigate to respective sections

**Navigation:**
- **From:** Login flow, any other tab
- **To:** Search (B2), Order Detail (D2), Course Detail (C6), Message Center (E3)

---

### B2. Search Page

**Purpose:** Search interface with recent searches, trending topics, and results in waterfall layout.

```
┌────────────────────────────────────────┐
│  ←  ┌──────────────────┐  [Search]    │
│     │ marketing...     │  [Cancel]    │
│     └──────────────────┘              │
├────────────────────────────────────────┤
│  Recent Searches              [Clear] │
│  ┌────────┐ ┌────────┐ ┌────────┐    │
│  │UI设计  │ │品牌策划│ │Python  │    │
│  └────────┘ └────────┘ └────────┘    │
│                                        │
│  Trending Now                          │
│  🔥 1. 短视频运营                      │
│  🔥 2. 跨境电商                        │
│  🔥 3. AI绘图                          │
│  🔥 4. 私域流量                        │
│  🔥 5. 小程序开发                      │
│                                        │
│  ─────── Search Results ───────       │
│                                        │
│  ┌──────────┐  ┌──────────┐           │
│  │  [IMG]   │  │  [IMG]   │           │
│  └──────────┘  └──────────┘           │
│  Social Media  Brand Strategy         │
│  Marketing     Course                 │
│  $3k-5k        ¥399                   │
│                                        │
│  ┌──────────┐  ┌──────────┐           │
│  │  [IMG]   │  │  [IMG]   │           │
│  └──────────┘  └──────────┘           │
│  Marketing     Content                │
│  Masterclass   Marketing 101          │
│  ¥199          ¥149                   │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Type** in search field → Real-time suggestions (if implemented)
- **Tap** Search button → Execute search
- **Tap** Recent search chip → Execute that search
- **Tap** Trending item → Execute that search
- **Tap** Result card → Navigate to detail page
- **Tap** Cancel/Back → Return to Home Feed (B1)

**Navigation:**
- **From:** Home Feed (B1) via search bar tap
- **To:** Home Feed (B1) on cancel, or detail pages from results

---

## C. Tab 2 — Learn

---

### C1. Learning Hub

**Purpose:** Main learning dashboard showing assessment status, learning path progress, and course recommendations.

```
┌────────────────────────────────────────┐
│  学习                                 │
│  Learn                        ⚙️      │
├────────────────────────────────────────┤
│                                        │
│  ┌────────────────────────────────┐   │
│  │  ┌──────┐                      │   │
│  │  │ 🤖   │  Start Your Career   │   │
│  │  │Agent │  Assessment          │   │
│  │  └──────┘                      │   │
│  │                                │   │
│  │  Discover your strengths and   │   │
│  │  get a personalized learning   │   │
│  │  path in just 10 minutes       │   │
│  │                                │   │
│  │     [Start Assessment →]       │   │
│  └────────────────────────────────┘   │
│                                        │
│  ────── OR (if assessed) ──────       │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Your Career Position          │   │
│  │  ┌────────┐  Digital Marketing │   │
│  │  │   75%  │  Specialist        │   │
│  │  │  [Ring]│  Level: Intermediate│  │
│  │  └────────┘  [View Report →]   │   │
│  └────────────────────────────────┘   │
│                                        │
├────────────────────────────────────────┤
│  My Learning Path              [See All]│
│  ◄ ┌────────┐ ┌────────┐ ┌────────┐ ▶ │
│    │ [IMG]  │ │ [IMG]  │ │ [IMG]  │   │
│    │Course 1│ │Course 2│ │Course 3│   │
│    │██░░░░░░│ │██████░░│ │░░░░░░░░│   │
│    │ 25%    │ │ 75%    │ │ 0%     │   │
│    └────────┘ └────────┘ └────────┘   │
├────────────────────────────────────────┤
│  Recommended Courses           [More] │
│  ┌────────────────────────────────┐   │
│  │ [IMG]  Course Title            │   │
│  │        Instructor Name    ¥xxx │   │
│  ├────────────────────────────────┤   │
│  │ [IMG]  Course Title            │   │
│  │        Instructor Name    ¥xxx │   │
│  └────────────────────────────────┘   │
├────────────────────────────────────────┤
│  Popular Courses                       │
│  ┌──────────┐  ┌──────────┐           │
│  │  [IMG]   │  │  [IMG]   │           │
│  │  Course  │  │  Course  │           │
│  │  Title   │  │  Title   │           │
│  │  ¥199    │  │  Free    │           │
│  └──────────┘  └──────────┘           │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Assessment banner → AI Assessment Entry (C2)
- **Tap** Career report card → Career Report (C4)
- **Swipe** Learning Path horizontally → View more courses in path
- **Tap** Course card in path → Course Detail (C6)
- **Tap** Recommended course → Course Detail (C6)
- **Tap** Popular course → Course Detail (C6)
- **Tap** Settings icon → Learning preferences/settings

**Navigation:**
- **From:** Bottom tab navigation
- **To:** Assessment Entry (C2), Career Report (C4), Course Detail (C6)

---

### C2. AI Assessment Entry

**Purpose:** Introduction screen explaining the career assessment process and setting expectations.

```
┌────────────────────────────────────────┐
│  ←  Career Assessment                  │
├────────────────────────────────────────┤
│                                        │
│           ┌──────────┐                 │
│           │   🤖     │                 │
│           │  Agent   │                 │
│           └──────────┘                 │
│                                        │
│      "Hi, I'm your Career              │
│       Planning Agent!"                 │
│                                        │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  What You'll Get:              │   │
│  │                                │   │
│  │  📊 Skill Analysis Report      │   │
│  │  🎯 Career Positioning         │   │
│  │  📚 Personalized Learning Path │   │
│  │  💼 OPC Opportunity Matching   │   │
│  │                                │   │
│  └────────────────────────────────┘   │
│                                        │
│  Duration: ~10 minutes                 │
│  Questions: 15-20 adaptive questions   │
│                                        │
│                                        │
│     ┌────────────────────────┐         │
│     │    Start Assessment    │         │
│     └────────────────────────┘         │
│                                        │
│     [Skip for now]                     │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Start Assessment → Assessment Conversation (C3)
- **Tap** Skip → Return to Learning Hub (C1)
- **Tap** Back → Return to Learning Hub (C1)

**Navigation:**
- **From:** Learning Hub (C1) via assessment banner
- **To:** Assessment Conversation (C3) or back to Learning Hub (C1)

---

### C3. Assessment Conversation Flow

**Purpose:** Chat-style assessment interface where Career Agent asks questions and user responds via quick replies or text input.

```
┌────────────────────────────────────────┐
│  ←  Career Assessment        [•••]    │
├────────────────────────────────────────┤
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━       │
│  ●────○────○────○────○  1/5          │
│  Background                            │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━       │
├────────────────────────────────────────┤
│                                        │
│  ┌────┐                               │
│  │ 🤖 │  Hello! Let's start with      │
│  └────┘  your background.              │
│          What's your current role?     │
│           10:30 AM                     │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Student / Fresh Graduate      │   │
│  ├────────────────────────────────┤   │
│  │  Working Professional          │   │
│  ├────────────────────────────────┤   │
│  │  Career Switcher               │   │
│  ├────────────────────────────────┤   │
│  │  Freelancer / Self-employed    │   │
│  └────────────────────────────────┘   │
│                                        │
│                                        │
│  ┌────────────────────────┐            │
│  │  Working Professional  │            │
│  └────────────────────────┘            │
│           10:31 AM    You              │
│                                        │
│  ┌────┐                               │
│  │ 🤖 │  Great! Which industry         │
│  └────┘  are you currently in?         │
│           10:31 AM                     │
│                                        │
│  ┌────────────────────────────────┐   │
│  │ Tech │ Finance │ Marketing │ ▶  │   │
│  │ Retail│ Healthcare │ Other...   │   │
│  └────────────────────────────────┘   │
│                                        │
│  [Or type your answer...]      [Send] │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Quick reply option → Submit answer, advance to next question
- **Type** in text field → Enable send button
- **Tap** Send → Submit free-text answer
- **Progress indicator** shows current stage: Background → Skills → Interests → Goals → Summary
- **Tap** ••• menu → Assessment options (save progress, exit)

**Navigation:**
- **From:** Assessment Entry (C2)
- **To:** Career Report (C4) upon completion

---

### C4. Career Report Page

**Purpose:** Comprehensive career assessment results with skill radar chart, positioning recommendation, and learning path.

```
┌────────────────────────────────────────┐
│  ←  Your Career Report       [Share]  │
├────────────────────────────────────────┤
│                                        │
│      Your Career Report                │
│      Generated: Apr 4, 2026            │
│                                        │
│  ┌────────────────────────────────┐   │
│  │                                │   │
│  │           Technical            │   │
│  │              ▲                 │   │
│  │         Creativity ◄   ► Logic │   │
│  │              ▼                 │   │
│  │        Communication           │   │
│  │                                │   │
│  │    [ASCII Radar Chart]         │   │
│  │                                │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  🎯 Recommended Position       │   │
│  │                                │   │
│  │  Digital Marketing Specialist  │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━   │   │
│  │                                │   │
│  │  Match Score: 87%              │   │
│  │                                │   │
│  │  Your strengths in content     │   │
│  │  creation and analytics make   │   │
│  │  you ideal for this role...    │   │
│  │                                │   │
│  └────────────────────────────────┘   │
│                                        │
│  Recommended Learning Path             │
│  ┌────────────────────────────────┐   │
│  │  1. Marketing Fundamentals     │   │
│  │     [Start]                    │   │
│  ├────────────────────────────────┤   │
│  │  2. Social Media Strategy      │   │
│  │     [Locked]                   │   │
│  ├────────────────────────────────┤   │
│  │  3. Data Analytics Basics      │   │
│  │     [Locked]                   │   │
│  └────────────────────────────────┘   │
│                                        │
│     ┌────────────────────────┐         │
│     │    Start Learning      │         │
│     └────────────────────────┘         │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Share button → Share report (WeChat, save image)
- **Tap** Start on learning path item → Course Detail (C6)
- **Tap** Start Learning CTA → First course in path
- **Tap** Back → Learning Hub (C1)

**Navigation:**
- **From:** Assessment Conversation (C3) upon completion
- **To:** Course Detail (C6), Learning Hub (C1)

---

### C5. Learning Center (My Courses)

**Purpose:** User's enrolled courses with progress tracking and learning statistics.

```
┌────────────────────────────────────────┐
│  我的课程                             │
│  My Courses                   ⚙️      │
├────────────────────────────────────────┤
│  ┌────────────────────────────────┐   │
│  │  📊 Learning Stats             │   │
│  │                                │   │
│  │  12      48h     3             │   │
│  │  Courses Hours Certificates    │   │
│  │  Done   Learned   Earned       │   │
│  └────────────────────────────────┘   │
├────────────────────────────────────────┤
│  [In Progress] [Completed] [All]      │
├────────────────────────────────────────┤
│                                        │
│  ┌────────────────────────────────┐   │
│  │ ┌────┐ UX Design Fundamentals  │   │
│  │ │IMG │ Instructor: Jane Doe    │   │
│  │ └────┘ ████████████░░░░ 65%    │   │
│  │        Last: 2 hours ago       │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │ ┌────┐ Marketing Analytics     │   │
│  │ │IMG │ Instructor: John Smith  │   │
│  │ └────┘ ██████░░░░░░░░░░ 30%    │   │
│  │        Last: Yesterday         │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │ ┌────┐ Python for Beginners    │   │
│  │ │IMG │ Instructor: Alex Chen   │   │
│  │ └────┘ ██████████████░░ 80%    │   │
│  │        Last: 3 days ago        │   │
│  └────────────────────────────────┘   │
│                                        │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Tab (In Progress/Completed/All) → Filter course list
- **Tap** Course card → Course Detail (C6) or Video Player (C7)
- **Tap** Settings icon → Learning preferences
- **Pull down** → Refresh course list

**Navigation:**
- **From:** Learning Hub (C1) or bottom tab
- **To:** Course Detail (C6), Video Player (C7)

---

### C6. Course Detail Page

**Purpose:** Course information page with curriculum, reviews, and enrollment CTA.

```
┌────────────────────────────────────────┐
│  ←  Course Detail            [Share]  │
├────────────────────────────────────────┤
│  ┌────────────────────────────────┐   │
│  │                                │   │
│  │      [Hero Course Image]       │   │
│  │                                │   │
│  └────────────────────────────────┘   │
│                                        │
│  UX Design Fundamentals                │
│  ⭐ 4.8 (1,234 reviews)                │
│                                        │
│  👤 Jane Doe    👥 5,678 students      │
│  Verified Instructor                   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  ¥299  or  Free with Premium   │   │
│  └────────────────────────────────┘   │
│                                        │
│  [Overview] [Curriculum] [Reviews]    │
│  ━━━━━━━━━━                            │
│                                        │
│  About This Course                     │
│  xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx   │
│  xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx   │
│  xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx   │
│                                        │
│  What You'll Learn                     │
│  ✓ Design thinking methodology         │
│  ✓ Wireframing and prototyping         │
│  ✓ User research techniques            │
│  ✓ Figma mastery                       │
│                                        │
│  ─────────────────────────────────    │
│  Curriculum (24 lessons)               │
│  ┌────────────────────────────────┐   │
│  │  ▼ Module 1: Introduction      │   │
│  │    ○ Lesson 1: Course Overview │   │
│  │    ○ Lesson 2: What is UX?     │   │
│  │    ○ Lesson 3: Design Process  │   │
│  ├────────────────────────────────┤   │
│  │  ▶ Module 2: User Research     │   │
│  ├────────────────────────────────┤   │
│  │  ▶ Module 3: Wireframing       │   │
│  └────────────────────────────────┘   │
│                                        │
│  ─────────────────────────────────    │
│  Reviews                               │
│  ⭐⭐⭐⭐⭐ Great course!              │
│  Very comprehensive and practical...   │
│  - User Name, 2 days ago               │
│                                        │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│  ¥299                         [Enroll] │
│  or Free with Premium                  │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Tab (Overview/Curriculum/Reviews) → Switch content section
- **Tap** Expand arrow on module → Show/hide lessons
- **Tap** Lesson → Video Player (C7) if enrolled
- **Tap** Enroll button → Payment flow or immediate enrollment
- **Swipe** hero image → View more course preview images
- **Tap** Share → Share course

**Navigation:**
- **From:** Learning Hub (C1), Learning Center (C5), Home Feed (B1)
- **To:** Video Player (C7), Payment flow

---

### C7. Video Player Page

**Purpose:** Video lesson player with chapter navigation and notes functionality.

```
┌────────────────────────────────────────┐
│  ←  2.1 User Interviews                │
├────────────────────────────────────────┤
│  ┌────────────────────────────────┐   │
│  │                                │   │
│  │                                │   │
│  │      [Video Player Area]       │   │
│  │                                │   │
│  │         ▶                      │   │
│  │                                │   │
│  │  ━━━━━━●━━━━━━━━━━━━ 12:34     │   │
│  │                                │   │
│  └────────────────────────────────┘   │
├────────────────────────────────────────┤
│  2.1 Conducting User Interviews        │
│  Module 2 • 15:00 total                │
│                                        │
│  [Chapters] [Notes] [Resources]        │
│  ━━━━━━━━━━                            │
│                                        │
│  Chapter List                          │
│  ┌────────────────────────────────┐   │
│  │  ✓ 1.1 Course Overview    5:23│   │
│  │  ✓ 1.2 What is UX?        8:15│   │
│  │  ✓ 1.3 Design Process    10:00│   │
│  │  ▶ 2.1 User Interviews   15:00│   │
│  │  ○ 2.2 Interview Tips    12:30│   │
│  │  ○ 2.3 Practice Exercise  8:00│   │
│  │  ─────────────────────────────│   │
│  │  ▶ 3.1 Research Methods       │   │
│  └────────────────────────────────┘   │
│                                        │
│  ────── OR (Notes Tab) ──────         │
│                                        │
│  My Notes                              │
│  ┌────────────────────────────────┐   │
│  │  05:23 Ask open-ended questions│   │
│  │  ─────────────────────────────│   │
│  │  08:15 Don't lead the user     │   │
│  │  ─────────────────────────────│   │
│  │  [+ Add note at 12:34]         │   │
│  └────────────────────────────────┘   │
│                                        │
│     ┌────────────────────────┐         │
│     │   Complete Lesson ✓    │         │
│     └────────────────────────┘         │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Play/Pause → Control video playback
- **Drag** progress bar → Seek to position
- **Tap** Chapter → Jump to that lesson
- **Tap** Complete Lesson → Mark as done, advance progress
- **Tap** Add note → Create timestamped note
- **Swipe** video area → Show/hide controls

**Navigation:**
- **From:** Course Detail (C6), Learning Center (C5)
- **To:** Next lesson (auto-advance), Course Detail (C6)

---

## D. Tab 3 — Orders

---

### D1. Order Hall

**Purpose:** Browse available OPC orders with filtering and sorting options.

```
┌────────────────────────────────────────┐
│  订单大厅                             │
│  Order Hall                   🔍      │
├────────────────────────────────────────┤
│  [Category ▼] [Budget ▼] [Sort ▼]     │
├────────────────────────────────────────┤
│                                        │
│  ┌────────────────────────────────┐   │
│  │ ┌────┐ Brand A Inc.          ✓│   │
│  │ │Logo│ Verified Enterprise     │   │
│  │ └────┘                         │   │
│  │  Social Media Marketing        │   │
│  │  Campaign                      │   │
│  │                                │   │
│  │  Need someone to manage our    │   │
│  │  WeChat and Douyin accounts... │   │
│  │                                │   │
│  │  [Marketing][Social][Content]  │   │
│  │                                │   │
│  │  💰 $3,000-5,000  📅 14 days   │   │
│  │                    [View →]    │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │ ┌────┓ Tech Startup Co.        │   │
│  │ │Logo│                         │   │
│  │ └────┘ Website Redesign        │   │
│  │                                │   │
│  │  Looking for a UI/UX designer  │   │
│  │  to redesign our company...    │   │
│  │                                │   │
│  │  [Design][UI/UX][Figma]        │   │
│  │                                │   │
│  │  💰 $8,000-12,000 📅 30 days   │   │
│  │                    [View →]    │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │ ┌────┐ E-commerce Plus         │   │
│  │ │Logo│                         │   │
│  │ └────┘ Product Photography     │   │
│  │         for 50 SKUs            │   │
│  │  ...                           │   │
│  └────────────────────────────────┘   │
│                                        │
│         ┌──────────┐                   │
│         │+ Post    │                   │
│         │ Demand   │                   │
│         └──────────┘                   │
│                                        │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Filter dropdowns → Show filter options
- **Tap** Order card → Order Detail (D2)
- **Pull down** → Refresh order list
- **Scroll down** → Load more orders
- **Tap** + Post Demand → Enterprise Demand Submission (G1) [Enterprise only]
- **Tap** Search icon → Search orders

**Navigation:**
- **From:** Bottom tab navigation
- **To:** Order Detail (D2), Enterprise Demand (G1)

---

### D2. Order Detail Page

**Purpose:** Full order information with enterprise details and application CTA.

```
┌────────────────────────────────────────┐
│  ←  Order Detail             [Share]  │
├────────────────────────────────────────┤
│  ┌────────────────────────────────┐   │
│  │ ┌────┐ Brand A Inc.          ✓│   │
│  │ │Logo│ Verified Enterprise     │   │
│  │ └────┘ Shanghai, China         │   │
│  │      Member since 2023         │   │
│  │      ⭐ 4.9 (23 reviews)       │   │
│  └────────────────────────────────┘   │
│                                        │
│  Social Media Marketing Campaign       │
│  Posted 2 days ago • 12 views          │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  💰 Budget: $3,000 - $5,000    │   │
│  │  📅 Timeline: 14 days          │   │
│  │  🎯 Skills: Marketing, Social  │   │
│  │  📍 Location: Remote OK        │   │
│  └────────────────────────────────┘   │
│                                        │
│  Requirements                          │
│  ━━━━━━━━━━━━━━                        │
│  We are looking for an experienced     │
│  social media marketer to manage       │
│  our brand presence on WeChat and      │
│  Douyin platforms.                     │
│                                        │
│  Responsibilities:                     │
│  • Create 3 posts per week per         │
│    platform                            │
│  • Engage with community comments      │
│  • Monthly performance reports         │
│                                        │
│  Deliverables:                         │
│  ✓ Content calendar (monthly)          │
│  ✓ 24 posts total (12 per platform)    │
│  ✓ Engagement report                   │
│  ✓ Strategy recommendations            │
│                                        │
│  ─────────────────────────────────    │
│  Similar Orders                        │
│  ┌──────────┐  ┌──────────┐           │
│  │ Order 1  │  │ Order 2  │           │
│  │ $4k-6k   │  │ $2k-3k   │           │
│  └──────────┘  └──────────┘           │
│                                        │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│           [Apply for This Order]       │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Enterprise info → Enterprise profile
- **Tap** Apply button → Order Application (H1)
- **Tap** Similar order → That order's detail
- **Tap** Share → Share order
- **Tap** Back → Order Hall (D1)

**Navigation:**
- **From:** Order Hall (D1), Home Feed (B1)
- **To:** Order Application (H1)

---

### D3. My Orders Page

**Purpose:** List of user's active, pending, and completed orders with status tracking.

```
┌────────────────────────────────────────┐
│  我的订单                             │
│  My Orders                            │
├────────────────────────────────────────┤
│  [Active] [Pending] [Completed] [All] │
├────────────────────────────────────────┤
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Social Media Marketing        │   │
│  │  Brand A Inc.                  │   │
│  │                                │   │
│  │  [In Progress]                 │   │
│  │                                │   │
│  │  Started: Mar 28, 2026         │   │
│  │  Deadline: Apr 15, 2026        │   │
│  │  ████████████░░░░░░ 60%        │   │
│  │                                │   │
│  │           [View Progress →]    │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Website Redesign              │   │
│  │  Tech Startup Co.              │   │
│  │                                │   │
│  │  [Pending Review]              │   │
│  │                                │   │
│  │  Submitted: Apr 2, 2026        │   │
│  │  Awaiting client feedback      │   │
│  │                                │   │
│  │           [View Details →]     │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Logo Design                   │   │
│  │  Creative Studio               │   │
│  │                                │   │
│  │  [Completed] ⭐⭐⭐⭐⭐          │   │
│  │                                │   │
│  │  Completed: Mar 15, 2026       │   │
│  │  Earned: $1,500                │   │
│  │                                │   │
│  │           [View Summary →]     │   │
│  └────────────────────────────────┘   │
│                                        │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Tab → Filter orders by status
- **Tap** Order card → Order Progress (D4) for active, or detail for others
- **Pull down** → Refresh order list

**Navigation:**
- **From:** Bottom tab navigation
- **To:** Order Progress (D4), Order Detail (D2)

---

### D4. Order Progress Page (Active Order)

**Purpose:** Detailed view of active order with milestone tracking and delivery submission.

```
┌────────────────────────────────────────┐
│  ←  Order Progress           [•••]    │
├────────────────────────────────────────┤
│  Social Media Marketing                │
│  Brand A Inc.                    ✓    │
│                                        │
│  Budget: $3,000-5,000                  │
│  Deadline: Apr 15, 2026 (8 days left)  │
├────────────────────────────────────────┤
│  Milestone Timeline                    │
│  ━━━━━━━━━━━━━━━━━                     │
│                                        │
│  ●─── Order Accepted                   │
│  │    Mar 28, 2026 ✓                  │
│  │                                     │
│  ◐─── Initial Delivery  [CURRENT]      │
│  │    Due: Apr 5, 2026                 │
│  │    Status: Working on draft...      │
│  │                                     │
│  ○─── Review                           │
│  │    Awaiting submission              │
│  │                                     │
│  ○─── Final Delivery                   │
│       Awaiting review completion        │
│                                         │
│  ○─── Completion & Payment             │
│       Pending all milestones            │
│                                        │
│  ─────────────────────────────────    │
│  Current Milestone Details             │
│  ┌────────────────────────────────┐   │
│  │  Initial Content Delivery      │   │
│  │                                │   │
│  │  Requirements:                 │   │
│  │  • 6 WeChat posts (drafts)     │   │
│  │  • 6 Douyin scripts            │   │
│  │  • Content calendar            │   │
│  │                                │   │
│  │  [Submit Delivery]             │   │
│  └────────────────────────────────┘   │
│                                        │
│  ─────────────────────────────────    │
│  Communication                         │
│  ┌────────────────────────────────┐   │
│  │  Brand A: Please make sure...  │   │
│  │  You: Understood, I'll...      │   │
│  │           [View All Messages]  │   │
│  └────────────────────────────────┘   │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Milestone → View milestone details
- **Tap** Submit Delivery → Upload deliverables
- **Tap** View All Messages → Full chat with client
- **Tap** ••• menu → Order options (dispute, extend deadline)

**Navigation:**
- **From:** My Orders (D3)
- **To:** Delivery submission, Chat interface

---

## E. Tab 4 — AI Assistant

---

### E1. AI Assistant Hub

**Purpose:** Central hub for accessing all AI agents with recent conversation history.

```
┌────────────────────────────────────────┐
│  AI 智能助手                          │
│  AI Assistant                         │
├────────────────────────────────────────┤
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Welcome to AI Assistant!      │   │
│  │                                │   │
│  │  Choose an agent to help you   │   │
│  │  with your needs:              │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌──────────────┐ ┌──────────────┐    │
│  │    ┌────┐    │ │    ┌────┐    │    │
│  │    │ 🤖 │    │ │    │ 💼 │    │    │
│  │    └────┘    │ │    └────┘    │    │
│  │  Career      │ │  Sales       │    │
│  │  Agent       │ │  Assistant   │    │
│  │              │ │              │    │
│  │  Career      │ │  Order       │    │
│  │  planning &  │ │  matching &  │    │
│  │  assessment  │ │  proposals   │    │
│  │              │ │              │    │
│  │  [Chat →]    │ │  [Chat →]    │    │
│  └──────────────┘ └──────────────┘    │
│                                        │
│  ┌──────────────┐ ┌──────────────┐    │
│  │    ┌────┐    │ │    ┌────┐    │    │
│  │    │ 📋 │    │ │    │ 📊 │    │    │
│  │    └────┘    │ │    └────┘    │    │
│  │  Demand      │ │  PM Agent    │    │
│  │  Guidance    │ │              │    │
│  │              │ │              │    │
│  │  Post your   │ │  Project     │    │
│  │  requirements│ │  tracking &  │    │
│  │              │ │  management  │    │
│  │  [Chat →]    │ │  [Chat →]    │    │
│  └──────────────┘ └──────────────┘    │
│                                        │
│  ─────────────────────────────────    │
│  Recent Conversations                  │
│  ┌────────────────────────────────┐   │
│  │ 🤖 Career Assessment (Today)   │   │
│  │    "Let's continue with your...│   │
│  ├────────────────────────────────┤   │
│  │ 💼 Order Recommendation (Yesterday)│ │
│  │    "I found 3 orders matching...│   │
│  ├────────────────────────────────┤   │
│  │ 📋 Website Project Brief (Mar 28)│  │
│  │    "Your requirements have..." │   │
│  └────────────────────────────────┘   │
│                                        │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Agent card → Start chat with that agent (E2)
- **Tap** Recent conversation → Continue that chat (E2)
- **Long press** conversation → Delete/archive option

**Navigation:**
- **From:** Bottom tab navigation
- **To:** AI Chat Interface (E2)

---

### E2. AI Chat Interface

**Purpose:** Chat interface for interacting with AI agents with rich message support.

```
┌────────────────────────────────────────┐
│  ←  🤖 Career Agent            [•••]  │
│     Online now                         │
├────────────────────────────────────────┤
│                                        │
│  ┌────┐                               │
│  │ 🤖 │  Hi! I'm your Career Agent.   │
│  └────┘  I can help you with:         │
│          • Career assessment          │
│          • Learning path planning     │
│          • Skill gap analysis         │
│           10:30 AM                    │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  [Start Assessment]            │   │
│  │  [View Career Report]          │   │
│  │  [Browse Learning Paths]       │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────┐            │
│  │  Start Assessment      │            │
│  └────────────────────────┘            │
│           10:31 AM    You              │
│                                        │
│  ┌────┐                               │
│  │ 🤖 │  Great! Let's begin your     │
│  └────┘  career assessment. First...  │
│           10:31 AM                    │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  ┌────┐  Recommended Order    │   │
│  │  │IMG │  Social Media Mktg    │   │
│  │  └────┘  $3k-5k • 87% match   │   │
│  │          [View Details]        │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  ┌────┐  Recommended Course   │   │
│  │  │IMG │  Marketing Analytics  │   │
│  │  └────┘  ¥299 • 4.8★          │   │
│  │          [Enroll Now]          │   │
│  └────────────────────────────────┘   │
│                                        │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Type a message...      [📎] [Send]│ │
│  └────────────────────────────────┘   │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Type** message → Send to agent
- **Tap** Send → Submit message
- **Tap** Attachment → Upload file/image
- **Tap** Quick reply button → Send that response
- **Tap** Rich card → Navigate to order/course detail
- **Tap** ••• menu → Chat options (clear history, feedback)

**Navigation:**
- **From:** AI Assistant Hub (E1), various CTAs throughout app
- **To:** Order Detail (D2), Course Detail (C6), Career Report (C4)

---

### E3. Message Center

**Purpose:** Centralized notification inbox for system alerts, order updates, and platform messages.

```
┌────────────────────────────────────────┐
│  消息中心                             │
│  Messages                     [Read All]│
├────────────────────────────────────────┤
│  [Notifications] [System] [Orders]    │
├────────────────────────────────────────┤
│                                        │
│  ● ┌──────────────────────────────┐   │
│    │ 🔔 New Order Match!          │   │
│    │ A new order matching your    │   │
│    │ skills is available...       │   │
│    │                    2 min ago │   │
│    └──────────────────────────────┘   │
│                                        │
│  ● ┌──────────────────────────────┐   │
│    │ 💬 Message from Brand A      │   │
│    │ "Can you adjust the..."      │   │
│    │                    1 hour ago│   │
│    └──────────────────────────────┘   │
│                                        │
│  ┌──────────────────────────────┐     │
│    │ 📊 Weekly Learning Report    │   │
│    │ You've completed 3 lessons   │   │
│    │ this week. Keep it up!       │   │
│    │                    Yesterday │   │
│    └──────────────────────────────┘   │
│                                        │
│  ┌──────────────────────────────┐     │
│    │ ✅ Order Milestone Complete  │   │
│    │ Initial delivery approved    │   │
│    │ for Website Redesign project │   │
│    │                    Mar 30    │   │
│    └──────────────────────────────┘   │
│                                        │
│  ┌──────────────────────────────┐     │
│    │ 🎉 New Achievement Unlocked! │   │
│    │ "First Course Completed"     │   │
│    │ badge earned                 │   │
│    │                    Mar 28    │   │
│    └──────────────────────────────┘   │
│                                        │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Tab → Filter by notification type
- **Tap** Notification → Navigate to relevant screen
- **Swipe left** on notification → Delete option
- **Tap** Read All → Mark all as read
- **Pull down** → Refresh messages

**Navigation:**
- **From:** Bottom tab, notification bell on Home (B1)
- **To:** Order Detail (D2), Chat (E2), Course Detail (C6), etc.

---

## F. Tab 5 — Me

---

### F1. My Profile / Dashboard

**Purpose:** User profile dashboard with stats, quick actions, and activity history.

```
┌────────────────────────────────────────┐
│  我的                                 │
│  Me                           ⚙️      │
├────────────────────────────────────────┤
│  ┌────────────────────────────────┐   │
│  │  ┌────┐                        │   │
│  │  │ 📷 │  Alex Chen             │   │
│  │  └────┘  Level 5 Learner    🏅│   │
│  │          ⭐⭐⭐⭐⭐              │   │
│  │          Member since Mar 2024 │   │
│  │                                │   │
│  │  ┌────┐ ┌────┐ ┌────┐ ┌────┐ │   │
│  │  │ 12 │ │48h │ │ 3  │ │ 8  │ │   │
│  │  │Orders│Hours│Certs│Courses│ │   │
│  │  └────┘ └────┘ └────┘ └────┘ │   │
│  │  Done Learned Earned Active   │   │
│  └────────────────────────────────┘   │
│                                        │
│  Quick Actions                         │
│  ┌──────────────┐ ┌──────────────┐    │
│  │    🎯        │ │    📜        │    │
│  │  My Skills   │ │ Certificates │    │
│  └──────────────┘ └──────────────┘    │
│  ┌──────────────┐ ┌──────────────┐    │
│  │    💰        │ │    ⚙️        │    │
│  │    Wallet    │ │   Settings   │    │
│  └──────────────┘ └──────────────┘    │
│                                        │
│  ─────────────────────────────────    │
│  Recent Activity                       │
│  ┌────────────────────────────────┐   │
│  │  ✅ Completed "UX Design"      │   │
│  │     lesson 4.2                 │   │
│  │     2 hours ago                │   │
│  ├────────────────────────────────┤   │
│  │  💼 Applied to "Social Media"  │   │
│  │     order                      │   │
│  │     5 hours ago                │   │
│  ├────────────────────────────────┤   │
│  │  🏆 Earned "Fast Learner"      │   │
│  │     achievement                │   │
│  │     Yesterday                  │   │
│  └────────────────────────────────┘   │
│                                        │
│  ─────────────────────────────────    │
│  Achievements                          │
│  ┌────────────────────────────────┐   │
│  │  🥇 🥈 🥉 🏅 ⭐ [View All →]   │   │
│  │  First Order   Course Master   │   │
│  │  5-Star Rated  Quick Learner   │   │
│  └────────────────────────────────┘   │
│                                        │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Profile header → Edit profile
- **Tap** Stats item → Detailed stats view
- **Tap** Quick action → Navigate to respective section
- **Tap** Activity item → Navigate to relevant screen
- **Tap** Achievement → Achievement details
- **Tap** Settings icon → Settings (F2)

**Navigation:**
- **From:** Bottom tab navigation
- **To:** Settings (F2), Skills, Certificates, Wallet, etc.

---

### F2. Settings Page

**Purpose:** User settings and preferences management.

```
┌────────────────────────────────────────┐
│  ←  Settings                           │
├────────────────────────────────────────┤
│                                        │
│  Profile Settings                      │
│  ┌────────────────────────────────┐   │
│  │  👤 Edit Profile           >   │   │
│  │  🖼️ Change Avatar          >   │   │
│  │  📝 Bio / Description      >   │   │
│  └────────────────────────────────┘   │
│                                        │
│  Preferences                           │
│  ┌────────────────────────────────┐   │
│  │  🔔 Notifications          >   │   │
│  │     Order alerts, messages...  │   │
│  ├────────────────────────────────┤   │
│  │  🔒 Privacy                >   │   │
│  │     Profile visibility...      │   │
│  ├────────────────────────────────┤   │
│  │  🌐 Language               >   │   │
│  │     简体中文 (Simplified)      │   │
│  └────────────────────────────────┘   │
│                                        │
│  Account                               │
│  ┌────────────────────────────────┐   │
│  │  💳 Payment Methods        >   │   │
│  │  🔄 Switch Role            >   │   │
│  │     Current: Learner           │   │
│  ├────────────────────────────────┤   │
│  │  ❓ Help & Support         >   │   │
│  │  ℹ️ About OPC Hub          >   │   │
│  │     Version 4.0.1              │   │
│  └────────────────────────────────┘   │
│                                        │
│                                        │
│     ┌────────────────────────┐         │
│     │     Log Out            │         │
│     └────────────────────────┘         │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Setting item → Navigate to detail/settings screen
- **Tap** Log Out → Confirm logout → Login screen (A1)
- **Tap** Back → Return to Profile (F1)

**Navigation:**
- **From:** Profile (F1) via settings icon
- **To:** Various setting detail screens, Login (A1) on logout

---

## G. Enterprise-Specific Flows

---

### G1. Enterprise Demand Submission (Conversational)

**Purpose:** Guided conversation flow for enterprises to submit service requirements via Demand Guidance Agent.

```
┌────────────────────────────────────────┐
│  ←  📋 Demand Guidance        [•••]   │
├────────────────────────────────────────┤
│                                        │
│  ┌────┐                               │
│  │ 📋 │  Hello! I'm your Demand      │
│  └────┘  Guidance Agent. I'll help    │
│          you create a clear and       │
│          effective project brief.     │
│           2:30 PM                     │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  What service do you need?     │   │
│  ├────────────────────────────────┤   │
│  │  🎨 Design & Creative          │   │
│  ├────────────────────────────────┤   │
│  │  💻 Development & Tech         │   │
│  ├────────────────────────────────┤   │
│  │  📢 Marketing & Growth         │   │
│  ├────────────────────────────────┤   │
│  │  📊 Data & Analytics           │   │
│  ├────────────────────────────────┤   │
│  │  ✍️ Content & Copywriting      │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────┐            │
│  │  Marketing & Growth    │            │
│  └────────────────────────┘            │
│           2:31 PM    You               │
│                                        │
│  ┌────┐                               │
│  │ 📋 │  Great! Please describe      │
│  └────┘  your project in detail.      │
│          What are you trying to       │
│          achieve?                     │
│           2:31 PM                     │
│                                        │
│  ┌────────────────────────┐            │
│  │  We need to launch a   │            │
│  │  social media campaign │            │
│  │  for our new product...│            │
│  └────────────────────────┘            │
│           2:32 PM    You               │
│                                        │
│  ┌────┐                               │
│  │ 📋 │  What's your budget range?   │
│  └────┘                               │
│           2:32 PM                     │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  [ ] Under $1,000              │   │
│  │  [●] $1,000 - $5,000           │   │
│  │  [ ] $5,000 - $10,000          │   │
│  │  [ ] $10,000+                  │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  📅 Timeline: [Select Date]    │   │
│  │     Target completion: Apr 30  │   │
│  └────────────────────────────────┘   │
│                                        │
│  ────── Review Summary ──────         │
│  ┌────────────────────────────────┐   │
│  │  📋 Your Requirement Summary   │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   │
│  │  Category: Marketing & Growth  │   │
│  │  Budget: $1,000 - $5,000       │   │
│  │  Timeline: 30 days             │   │
│  │  Skills: Social Media, Content │   │
│  │                                │   │
│  │  [Edit]     [Confirm & Publish]│   │
│  └────────────────────────────────┘   │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Category option → Select service type
- **Type** description → Free-text project details
- **Tap** Budget option → Set budget range
- **Tap** Date picker → Select timeline
- **Tap** Confirm & Publish → Publish order → Order Management (G2)
- **Tap** Edit → Modify any field

**Navigation:**
- **From:** Order Hall (D1) via + Post Demand, or AI Assistant (E1)
- **To:** Enterprise Order Management (G2)

---

### G2. Enterprise Order Management

**Purpose:** Dashboard for enterprises to manage posted orders and review OPC candidates.

```
┌────────────────────────────────────────┐
│  我的需求                             │
│  My Demands                   [+New]  │
├────────────────────────────────────────┤
│  [Active] [Reviewing] [Completed]     │
├────────────────────────────────────────┤
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Social Media Marketing        │   │
│  │  Posted: Apr 2, 2026           │   │
│  │  [Active] 12 applicants        │   │
│  │                                │   │
│  │  💰 $3,000-5,000               │   │
│  │  📅 Due: Apr 30, 2026          │   │
│  │                                │   │
│  │  ─── Top Matched OPCs ───      │   │
│  │  ┌────┐ ┌────┐ ┌────┐         │   │
│  │  │IMG │ │IMG │ │IMG │         │   │
│  │  │95% │ │88% │ │82% │         │   │
│  │  │Alex│ │Sam │ │Lee │         │   │
│  │  └────┘ └────┘ └────┘         │   │
│  │                                │   │
│  │  [View All Candidates →]       │   │
│  └────────────────────────────────┘   │
│                                        │
│  ┌────────────────────────────────┐   │
│  │  Website Redesign              │   │
│  │  Posted: Mar 28, 2026          │   │
│  │  [In Progress] with Alex Chen  │   │
│  │                                │   │
│  │  Milestone: Initial Delivery   │   │
│  │  Due: Apr 5, 2026              │   │
│  │  ████████████░░░░ 60%          │   │
│  │                                │   │
│  │  [Track Progress →]            │   │
│  └────────────────────────────────┘   │
│                                        │
│  ─────────────────────────────────    │
│  Order Tracking Dashboard              │
│  ┌────────────────────────────────┐   │
│  │  📊 This Month                 │   │
│  │  Active: 2  Completed: 3       │   │
│  │  Total Spent: $18,500          │   │
│  │  Avg. Rating: 4.8★             │   │
│  │                                │   │
│  │  [View Full Report →]          │   │
│  └────────────────────────────────┘   │
│                                        │
├────────────────────────────────────────┤
│  🏠    📚    📋    🤖    👤           │
│ 发现   学习   订单   AI    我的        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Tap** Tab → Filter orders by status
- **Tap** Order card → Order details and candidate review
- **Tap** Candidate avatar → View candidate profile
- **Tap** View All Candidates → Full candidate list with filtering
- **Tap** Track Progress → Order progress timeline
- **Tap** +New → Create new demand (G1)
- **Tap** Dashboard → Detailed analytics

**Navigation:**
- **From:** Bottom tab (enterprise role)
- **To:** Demand Submission (G1), Candidate review, Progress tracking

---

## H. Key Flow: Order Application

---

### H1. Apply for Order

**Purpose:** Application form for OPCs to submit proposals for available orders.

```
┌────────────────────────────────────────┐
│  ←  Apply for Order                    │
├────────────────────────────────────────┤
│  Order Summary                         │
│  ┌────────────────────────────────┐   │
│  │  Social Media Marketing        │   │
│  │  Brand A Inc.              ✓   │   │
│  │  💰 $3,000-5,000               │   │
│  │  📅 14 days                    │   │
│  └────────────────────────────────┘   │
│                                        │
│  Your Application                      │
│  ━━━━━━━━━━━━━━━━━━                    │
│                                        │
│  Why are you a good fit? *             │
│  ┌────────────────────────────────┐   │
│  │  I have 3 years of experience  │   │
│  │  managing social media for...  │   │
│  │                                │   │
│  │  0/500                         │   │
│  └────────────────────────────────┘   │
│                                        │
│  Relevant Experience *                 │
│  ┌────────────────────────────────┐   │
│  │  [Select from profile...]   ▼  │   │
│  │  • Douyin Campaign - Tech Co.  │   │
│  │  • WeChat Official Account...  │   │
│  └────────────────────────────────┘   │
│                                        │
│  Expected Timeline                     │
│  ┌────────────────────────────────┐   │
│  │  [●] As specified (14 days)    │   │
│  │  [ ] Faster delivery (10 days) │   │
│  │  [ ] Need more time (21 days)  │   │
│  └────────────────────────────────┘   │
│                                        │
│  Proposed Budget                       │
│  ┌────────────────────────────────┐   │
│  │  Within range: $3,000-5,000    │   │
│  │  My proposal: [$ 4,000    ]    │   │
│  └────────────────────────────────┘   │
│                                        │
│  Attachments (Optional)                │
│  ┌────────────────────────────────┐   │
│  │  [+ Add portfolio samples]     │   │
│  │  [+ Add relevant work]         │   │
│  └────────────────────────────────┘   │
│                                        │
│                                        │
│     ┌────────────────────────┐         │
│     │   Submit Application   │         │
│     └────────────────────────┘         │
│                                        │
│  By submitting, you agree to our      │
│  OPC Terms of Service                 │
│                                        │
└────────────────────────────────────────┘
```

**Key Interactions:**
- **Type** in text areas → Fill application fields
- **Select** experience items → Add to application
- **Select** timeline option → Set delivery expectation
- **Enter** budget → Propose specific amount within range
- **Tap** Add attachments → Upload portfolio files
- **Tap** Submit → Confirm → Application submitted → My Orders (D3)

**Navigation:**
- **From:** Order Detail (D2) via Apply button
- **To:** My Orders (D3) with new pending application

---

## Document Information

**Project:** OPC Hub v4  
**Platform:** WeChat Mini-Program  
**Design Width:** 375px (Mobile-First)  
**Style Reference:** Xiaohongshu (小红书)  
**Total Screens:** 20 wireframes  
**Last Updated:** April 4, 2026

---

*End of Low-Fidelity Wireframes Document*
