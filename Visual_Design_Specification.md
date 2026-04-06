# OPC Hub v4 Visual Design Specification

**Document Version:** 1.0  
**Platform:** WeChat Mini-Program (微信小程序)  
**Design Width:** 375pt  
**Last Updated:** April 4, 2026

---

## 1. Design Philosophy

### 1.1 Core Principles

| Principle | Description |
|-----------|-------------|
| **Content-First** | Information hierarchy drives the layout. Every element serves the content, not the other way around. |
| **Warm Professionalism** | A welcoming, human touch balanced with the credibility needed for professional services. |
| **AI-Native Interactions** | Conversational interfaces feel natural; AI assistance is seamlessly integrated, not bolted on. |
| **Mobile-First** | Optimized for single-hand use, thumb-friendly tap targets, and vertical scrolling patterns. |

### 1.2 Xiaohongshu Design Language Adaptation

Xiaohongshu (小红书 / Little Red Book) has established a design language that feels approachable, content-rich, and visually warm. OPC Hub v4 adapts this language for a professional services context:

| Xiaohongshu Element | OPC Hub Adaptation |
|---------------------|-------------------|
| Lifestyle discovery feed | Professional opportunity discovery (orders + courses) |
| User-generated content cards | OPC profile cards + project showcases |
| Warm coral brand color | Slightly desaturated coral for professionalism |
| Social engagement features | Professional networking + skill validation |
| Shopping/e-commerce flows | Service marketplace + learning platform |

### 1.3 Design Pillars

```
┌─────────────────────────────────────────────────────────────┐
│                    DESIGN PILLARS                           │
├──────────────┬──────────────┬──────────────┬────────────────┤
│   CLARITY    │   WARMTH     │   TRUST      │   EFFICIENCY   │
├──────────────┼──────────────┼──────────────┼────────────────┤
• Clear visual  • Warm color   • Professional • Fast task
  hierarchy       palette        blue accents   completion
• Readable      • Friendly     • Verified     • AI-assisted
  typography      imagery        badges         workflows
• Intuitive     • Human        • Transparent  • Smart
  navigation      avatars        ratings        defaults
└──────────────┴──────────────┴──────────────┴────────────────┘
```

---

## 2. Color System

### 2.1 Primary Palette

The primary color is a warm coral-red inspired by Xiaohongshu, adjusted for professional services context.

```css
/* Primary Coral */
--color-primary-50:  #FFF0F2;   /* Lightest tint - backgrounds */
--color-primary-100: #FFD9DE;   /* Very light - hover states */
--color-primary-200: #FFB3BD;   /* Light - disabled primary */
--color-primary-300: #FF8D9C;   /* Medium light */
--color-primary-400: #FF667A;   /* Medium */
--color-primary-500: #FF4059;   /* Base primary - CTAs */
--color-primary-600: #E6364D;   /* Dark - hover/active */
--color-primary-700: #CC2D42;   /* Darker - pressed */
--color-primary-800: #992235;   /* Darkest - text on light */
--color-primary-900: #661624;   /* Deepest - emphasis text */
```

**Usage Guidelines:**
- **Primary-500 (#FF4059):** Main CTAs, active states, brand highlights
- **Primary-600 (#E6364D):** Hover/active states for buttons
- **Primary-50 (#FFF0F2):** Subtle backgrounds, tags, badges

### 2.2 Secondary Palette (Professional Blue)

```css
/* Secondary Blue - Trust & Reliability */
--color-secondary-50:  #F0F7FF;   /* Light backgrounds */
--color-secondary-100: #D6EBFF;   /* Light borders */
--color-secondary-200: #ADD6FF;   /* Disabled secondary */
--color-secondary-300: #84C1FF;   /* Light accents */
--color-secondary-400: #5BACFF;   /* Medium */
--color-secondary-500: #3397FF;   /* Base secondary */
--color-secondary-600: #287ACC;   /* Hover/active */
--color-secondary-700: #1E5E99;   /* Dark text */
--color-secondary-800: #143F66;   /* Emphasis */
--color-secondary-900: #0A1F33;   /* Deepest */
```

**Usage Guidelines:**
- **Secondary-500 (#3397FF):** Secondary CTAs, links, info states
- **Secondary-50 (#F0F7FF):** AI agent backgrounds, info banners

### 2.3 Accent Palette (Warm Orange)

```css
/* Accent Orange - Highlights & Urgency */
--color-accent-50:  #FFF8F0;   /* Light backgrounds */
--color-accent-100: #FFEAD6;   /* Light borders */
--color-accent-200: #FFD5AD;   /* Highlights */
--color-accent-300: #FFC085;   /* Medium light */
--color-accent-400: #FFAB5C;   /* Medium */
--color-accent-500: #FF9633;   /* Base accent */
--color-accent-600: #E6872D;   /* Hover/active */
--color-accent-700: #CC7828;   /* Dark */
--color-accent-800: #995A1E;   /* Emphasis */
--color-accent-900: #663C14;   /* Deepest */
```

**Usage Guidelines:**
- **Accent-500 (#FF9633):** Urgent CTAs, promotional badges, price highlights
- **Accent-50 (#FFF8F0):** Warning backgrounds, highlight cards

### 2.4 Semantic Colors

| Color Name | Hex Value | Usage |
|------------|-----------|-------|
| **Success** | | |
| success-50 | #F0FFF4 | Success backgrounds |
| success-500 | #22C55E | Success states, confirmations |
| success-600 | #16A34A | Success hover |
| **Warning** | | |
| warning-50 | #FFFBEB | Warning backgrounds |
| warning-500 | #F59E0B | Warning states, pending |
| warning-600 | #D97706 | Warning hover |
| **Error** | | |
| error-50 | #FEF2F2 | Error backgrounds |
| error-500 | #EF4444 | Error states, validation |
| error-600 | #DC2626 | Error hover |
| **Info** | | |
| info-50 | #EFF6FF | Info backgrounds |
| info-500 | #3B82F6 | Info states, tips |
| info-600 | #2563EB | Info hover |

### 2.5 Neutral Grayscale

```css
/* Neutral Scale */
--color-white:       #FFFFFF;  /* Pure white */
--color-gray-50:     #FAFAFA;  /* Page backgrounds */
--color-gray-100:    #F5F5F5;  /* Card backgrounds, dividers */
--color-gray-200:    #EEEEEE;  /* Borders, separators */
--color-gray-300:    #E0E0E0;  /* Disabled borders */
--color-gray-400:    #BDBDBD;  /* Placeholder text */
--color-gray-500:    #9E9E9E;  /* Secondary text, icons */
--color-gray-600:    #757575;  /* Body text secondary */
--color-gray-700:    #616161;  /* Body text primary */
--color-gray-800:    #424242;  /* Headings, emphasis */
--color-gray-900:    #212121;  /* Primary text, titles */
--color-black:       #000000;  /* Pure black (rarely used) */
```

### 2.6 Background Colors

| Token | Hex Value | Usage |
|-------|-----------|-------|
| --bg-page | #FAFAFA | Main page background |
| --bg-card | #FFFFFF | Card backgrounds |
| --bg-elevated | #FFFFFF | Elevated cards, modals |
| --bg-overlay | rgba(0,0,0,0.5) | Modal overlays |
| --bg-ai-agent | #F0F7FF | AI agent message bubble |
| --bg-user-message | #FF4059 | User message bubble |

### 2.7 Gradient Definitions

```css
/* Primary Gradient - Hero CTAs */
--gradient-primary: linear-gradient(135deg, #FF4059 0%, #FF667A 100%);

/* Secondary Gradient - AI Features */
--gradient-secondary: linear-gradient(135deg, #3397FF 0%, #5BACFF 100%);

/* Accent Gradient - Promotions */
--gradient-accent: linear-gradient(135deg, #FF9633 0%, #FFAB5C 100%);

/* Subtle Gradient - Backgrounds */
--gradient-subtle: linear-gradient(180deg, #FFFFFF 0%, #FAFAFA 100%);

/* Shimmer Gradient - Skeleton Loading */
--gradient-shimmer: linear-gradient(90deg, #F5F5F5 25%, #EEEEEE 50%, #F5F5F5 75%);
```

---

## 3. Typography Scale

### 3.1 Font Families

| Language | Font Family | Fallback |
|----------|-------------|----------|
| Chinese (Simplified) | PingFang SC | "Hiragino Sans GB", "Microsoft YaHei", sans-serif |
| English / Numbers | SF Pro Display | -apple-system, BlinkMacSystemFont, sans-serif |
| Monospace | SF Mono | "Courier New", monospace |

### 3.2 Type Scale

| Level | Size | Line Height | Letter Spacing | Weight | Usage |
|-------|------|-------------|----------------|--------|-------|
| **Display** | 28px | 36px | -0.5px | 700 (Bold) | Hero titles, welcome screens |
| **H1** | 24px | 32px | -0.5px | 700 (Bold) | Page titles, major sections |
| **H2** | 20px | 28px | -0.3px | 600 (Semibold) | Section headers, card titles |
| **H3** | 18px | 26px | -0.2px | 600 (Semibold) | Sub-sections, list headers |
| **Body Large** | 16px | 24px | 0 | 400 (Regular) | Primary body text, descriptions |
| **Body** | 14px | 22px | 0 | 400 (Regular) | Standard body text |
| **Body Medium** | 14px | 22px | 0 | 500 (Medium) | Emphasized body text |
| **Caption** | 12px | 18px | 0.2px | 400 (Regular) | Metadata, timestamps, hints |
| **Caption Medium** | 12px | 18px | 0.2px | 500 (Medium) | Labels, tags |
| **Overline** | 10px | 14px | 0.5px | 500 (Medium) | Badges, status indicators |

### 3.3 Typography Tokens

```css
/* Display */
--font-display: 700 28px/36px "PingFang SC", -apple-system, sans-serif;
--font-display-letter-spacing: -0.5px;

/* Headings */
--font-h1: 700 24px/32px "PingFang SC", -apple-system, sans-serif;
--font-h1-letter-spacing: -0.5px;

--font-h2: 600 20px/28px "PingFang SC", -apple-system, sans-serif;
--font-h2-letter-spacing: -0.3px;

--font-h3: 600 18px/26px "PingFang SC", -apple-system, sans-serif;
--font-h3-letter-spacing: -0.2px;

/* Body */
--font-body-large: 400 16px/24px "PingFang SC", -apple-system, sans-serif;
--font-body: 400 14px/22px "PingFang SC", -apple-system, sans-serif;
--font-body-medium: 500 14px/22px "PingFang SC", -apple-system, sans-serif;

/* Caption & Overline */
--font-caption: 400 12px/18px "PingFang SC", -apple-system, sans-serif;
--font-caption-letter-spacing: 0.2px;

--font-caption-medium: 500 12px/18px "PingFang SC", -apple-system, sans-serif;
--font-caption-letter-spacing: 0.2px;

--font-overline: 500 10px/14px "PingFang SC", -apple-system, sans-serif;
--font-overline-letter-spacing: 0.5px;
```

### 3.4 Text Colors

| Token | Value | Usage |
|-------|-------|-------|
| --text-primary | #212121 | Main body text, headings |
| --text-secondary | #757575 | Secondary text, descriptions |
| --text-tertiary | #9E9E9E | Placeholder, hints, disabled |
| --text-inverse | #FFFFFF | Text on dark/colored backgrounds |
| --text-link | #3397FF | Clickable links |
| --text-success | #16A34A | Success messages |
| --text-warning | #D97706 | Warning messages |
| --text-error | #DC2626 | Error messages |

---

## 4. Spacing and Grid System

### 4.1 Base Grid

**Base Unit:** 8px

All spacing values are multiples of 8px for visual consistency and rhythm.

### 4.2 Spacing Tokens

| Token | Value | Usage |
|-------|-------|-------|
| --space-1 | 4px | Tight spacing, icon gaps |
| --space-2 | 8px | Small gaps, inline spacing |
| --space-3 | 12px | Compact padding, small margins |
| --space-4 | 16px | Standard padding, card margins |
| --space-5 | 20px | Medium spacing, section gaps |
| --space-6 | 24px | Large padding, form sections |
| --space-8 | 32px | Section separators |
| --space-10 | 40px | Major section spacing |
| --space-12 | 48px | Page-level spacing |

### 4.3 Screen Specifications

| Property | Value | Notes |
|----------|-------|-------|
| Design Width | 375px | iPhone standard |
| Min Width | 320px | Smallest supported |
| Max Width | 428px | iPhone Max series |
| Page Margin | 16px | Left/right safe area |
| Content Width | 343px | 375 - 16*2 |

### 4.4 Waterfall Grid (Dual-Column)

```
┌─────────────────────────────────────────┐
│              375px Screen               │
│  ┌─────────────────────────────────┐    │
│  │           16px Margin           │    │
│  │  ┌─────────┐   ┌─────────┐      │    │
│  │  │ 167.5px │8px│ 167.5px │      │    │
│  │  │ Column  │gap│ Column  │      │    │
│  │  │   1     │   │   2     │      │    │
│  │  └─────────┘   └─────────┘      │    │
│  │           16px Margin           │    │
│  └─────────────────────────────────┘    │
└─────────────────────────────────────────┘
```

**Waterfall Specifications:**
- Column Width: ~167.5px (calculated: (375 - 32 - 8) / 2)
- Gutter: 8px
- Margins: 16px each side
- Cards have variable heights based on content

### 4.5 Card Internal Spacing

| Element | Spacing |
|---------|---------|
| Card padding | 12px or 16px |
| Image to content | 12px |
| Title to metadata | 8px |
| Metadata to tags | 8px |
| Tag spacing | 8px |
| Tag internal padding | 4px 8px |

### 4.6 Section Spacing

| Context | Spacing |
|---------|---------|
| Between page sections | 24px |
| Between cards in list | 12px |
| Between form fields | 16px |
| Between related items | 8px |
| Header to content | 16px |
| Content to footer | 24px |

---

## 5. Corner Radius and Elevation

### 5.1 Border Radius Tokens

| Token | Value | Usage |
|-------|-------|-------|
| --radius-none | 0 | Sharp corners, dividers |
| --radius-sm | 4px | Small elements, tags, badges |
| --radius-md | 8px | Buttons, input fields, small cards |
| --radius-lg | 12px | Medium cards, modals |
| --radius-xl | 16px | Large cards, bottom sheets |
| --radius-full | 9999px | Pills, avatars, circular elements |

### 5.2 Radius Usage by Component

| Component | Radius Token | Value |
|-----------|--------------|-------|
| Buttons (standard) | --radius-md | 8px |
| Buttons (pill) | --radius-full | 9999px |
| Cards (small) | --radius-lg | 12px |
| Cards (large) | --radius-xl | 16px |
| Input fields | --radius-md | 8px |
| Tags / Badges | --radius-sm | 4px |
| Avatars | --radius-full | 9999px |
| Modals | --radius-xl | 16px |
| Bottom sheets | --radius-xl (top only) | 16px |

### 5.3 Elevation System

Elevation creates depth through shadows. Three levels are defined:

#### Level 0 - Flat
```css
--shadow-none: none;
```
Usage: Base layers, dividers, flat buttons

#### Level 1 - Subtle Card
```css
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08),
             0 1px 2px rgba(0, 0, 0, 0.04);
```
Usage: Static cards, input fields at rest, tags

#### Level 2 - Elevated Card
```css
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.06),
             0 2px 4px rgba(0, 0, 0, 0.04);
```
Usage: Hover states, floating elements, dropdowns

#### Level 3 - Modal/Overlay
```css
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.08),
             0 4px 6px rgba(0, 0, 0, 0.04);
```
Usage: Modals, bottom sheets, floating action buttons

#### Level 4 - Maximum Elevation
```css
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1),
             0 10px 10px rgba(0, 0, 0, 0.04);
```
Usage: Full-screen overlays, critical alerts

### 5.4 Shadow Usage Guidelines

| Component | Default Shadow | Hover Shadow |
|-----------|----------------|--------------|
| Static cards | --shadow-sm | --shadow-md |
| Interactive cards | --shadow-sm | --shadow-md |
| Buttons | none | --shadow-sm |
| FAB | --shadow-md | --shadow-lg |
| Modals | --shadow-lg | - |
| Dropdowns | --shadow-md | - |

---

## 6. Iconography

### 6.1 Icon Style

- **Style:** Rounded line icons with 2px stroke weight
- **Corner radius:** 1-2px for line caps and joins
- **Grid:** 24x24px base grid
- **Variants:** Outline (default) and Filled (active states)

### 6.2 Icon Sizes

| Size | Dimensions | Usage |
|------|------------|-------|
| XS | 16px | Inline with text, compact UI |
| SM | 20px | Small buttons, inline icons |
| MD | 24px | Standard icons, tab bar, navigation |
| LG | 28px | Prominent actions, feature icons |
| XL | 32px | Feature highlights, empty states |
| XXL | 48px | Hero sections, onboarding |

### 6.3 Tab Bar Icons

| State | Style | Size | Color |
|-------|-------|------|-------|
| Inactive | Outline | 24px | --text-tertiary (#9E9E9E) |
| Active | Filled | 24px | --color-primary-500 (#FF4059) |

### 6.4 Icon Color Guidelines

| Context | Color Token | Value |
|---------|-------------|-------|
| Default | --text-secondary | #757575 |
| Active/Selected | --color-primary-500 | #FF4059 |
| Disabled | --text-tertiary | #9E9E9E |
| Error | --color-error-500 | #EF4444 |
| Success | --color-success-500 | #22C55E |
| Warning | --color-warning-500 | #F59E0B |
| Info | --color-secondary-500 | #3397FF |
| On Dark | --text-inverse | #FFFFFF |

### 6.5 Recommended Icon Set

Icons should follow the outline style similar to Xiaohongshu and WeChat's native iconography:

| Category | Icons Needed |
|----------|--------------|
| **Navigation** | Home, Learn, Orders, AI Assistant, Profile |
| **Actions** | Search, Filter, Share, More, Close, Back |
| **Content** | Heart/Like, Comment, Bookmark, Share |
| **Commerce** | Cart, Price, Payment, Invoice, Refund |
| **Status** | Check, Alert, Info, Loading, Error |
| **Communication** | Message, Phone, Video, Mail |
| **Files** | Document, Image, PDF, Download, Upload |
| **Settings** | Gear, Bell, Lock, Shield, Help |

---

## 7. Component Library

### 7.1 Bottom Tab Bar (底部导航栏)

**Structure:**
- Height: 50px + safe area inset bottom
- Background: #FFFFFF with top border (0.5px, #E0E0E0)
- 5 tabs evenly distributed

**Tab Specifications:**

| Property | Value |
|----------|-------|
| Tab width | 20% of screen width |
| Icon size | 24px |
| Label size | 10px (--font-overline) |
| Icon-label gap | 4px |
| Active color | #FF4059 (--color-primary-500) |
| Inactive color | #9E9E9E (--text-tertiary) |

**Tab Items:**

| Tab | Icon | Label (CN) | Label (EN) |
|-----|------|------------|------------|
| 1 | Home/Discovery | 发现 | Discover |
| 2 | Book/Learn | 学习 | Learn |
| 3 | Clipboard/Orders | 订单 | Orders |
| 4 | Robot/AI | 智能助手 | AI Assistant |
| 5 | User/Profile | 我的 | Me |

**States:**
- Default: Outline icon, gray text
- Active: Filled icon, coral text
- Pressed: Scale 0.95, opacity 0.8

---

### 7.2 Navigation Bar (导航栏)

**Structure:**
- Height: 44px (custom) or native WeChat navigation
- Background: #FFFFFF or transparent
- Position: Fixed at top

**Elements:**

| Element | Specifications |
|---------|----------------|
| Back button | 24px icon, left aligned, 16px from edge |
| Title | --font-h3 (18px, semibold), centered |
| Right actions | Up to 2 icons/text, 16px from edge |
| Border | 0.5px solid #E0E0E0 (optional) |

**Variants:**
- Standard: White background, dark text
- Transparent: Transparent bg, white text (over images)
- Blur: backdrop-filter: blur(10px), semi-transparent bg

---

### 7.3 Cards

#### 7.3.1 Order Card (Waterfall) - 需求卡片

**Dimensions:**
- Width: ~167.5px (flexible)
- Border radius: --radius-lg (12px)
- Background: #FFFFFF
- Shadow: --shadow-sm

**Structure:**
```
┌─────────────────────────────┐
│     [Cover Image]           │  120-160px height
│     167.5 x variable        │
├─────────────────────────────┤
│ Title (2 lines max)         │  --font-body-medium
│                             │
│ 💰 ¥1,000-5,000            │  --font-caption, --color-accent-600
│ 📅 7天交付                  │  --font-caption, --text-secondary
│                             │
│ [Tag1] [Tag2]               │  Skill tags
│                             │
│ 👤 Client Name    • 2h      │  --font-caption, --text-tertiary
└─────────────────────────────┘
```

**Spacing:**
- Image to content: 12px
- Content padding: 12px
- Element gaps: 8px
- Tag gaps: 8px

#### 7.3.2 Course Card (Waterfall) - 课程卡片

**Dimensions:**
- Width: ~167.5px
- Border radius: --radius-lg (12px)
- Background: #FFFFFF
- Shadow: --shadow-sm

**Structure:**
```
┌─────────────────────────────┐
│     [Cover Image]           │  120-140px height
│     Play button overlay     │
├─────────────────────────────┤
│ Course Title (2 lines)      │  --font-body-medium
│                             │
│ 👤 Instructor Name          │  --font-caption, --text-secondary
│                             │
│ ████████░░ 80%              │  Progress bar
│                             │
│ ¥299  or  已购买 ✓          │  Price or status
└─────────────────────────────┘
```

**Progress Bar:**
- Height: 4px
- Background: #EEEEEE
- Fill: --gradient-primary
- Border radius: --radius-full

#### 7.3.3 OPC Profile Card - OPC档案卡片

**Dimensions:**
- Width: Full width minus margins (343px)
- Border radius: --radius-xl (16px)
- Background: #FFFFFF
- Shadow: --shadow-sm

**Structure:**
```
┌─────────────────────────────────────────────┐
│ ┌──────┐                                    │
│ │Avatar│  OPC Name                    [Lvl] │  Avatar: 56px
│ │ 56px │  ⭐⭐⭐⭐⭐ 4.9 (128单)              │  Level badge: coral pill
│ └──────┘                                    │
│                                             │
│ "Professional bio text..."                  │  --text-secondary
│                                             │
│ [React] [TypeScript] [UI Design]            │  Skill tags
│                                             │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│ │ 完成订单 │ │ 客户评分 │ │ 响应时间 │     │  Stats row
│ │   128    │ │   4.9    │ │  < 2h    │     │
│ └──────────┘ └──────────┘ └──────────┘     │
└─────────────────────────────────────────────┘
```

---

### 7.4 Buttons

#### 7.4.1 Button Variants

| Variant | Background | Border | Text Color | Usage |
|---------|------------|--------|------------|-------|
| **Primary** | #FF4059 | none | #FFFFFF | Main CTAs |
| **Secondary** | transparent | 1px #FF4059 | #FF4059 | Secondary actions |
| **Ghost** | transparent | 1px #E0E0E0 | #212121 | Tertiary actions |
| **Text** | transparent | none | #3397FF | Links, text actions |
| **Danger** | #EF4444 | none | #FFFFFF | Destructive actions |

#### 7.4.2 Button Sizes

| Size | Height | Padding | Font | Radius |
|------|--------|---------|------|--------|
| Small (S) | 32px | 12px 16px | --font-caption-medium | 8px |
| Medium (M) | 40px | 16px 24px | --font-body-medium | 8px |
| Large (L) | 48px | 20px 32px | --font-body-medium | 8px |
| Full Width | 48px | 20px | --font-body-medium | 8px |

#### 7.4.3 Button States

| State | Style |
|-------|-------|
| Default | As per variant |
| Hover | Brightness 1.1, shadow-sm |
| Active/Pressed | Scale 0.98, brightness 0.95 |
| Disabled | Opacity 0.4, cursor not-allowed |
| Loading | Spinner replaces text, disabled |

#### 7.4.4 Special Buttons

**Floating Action Button (FAB):**
- Size: 56px x 56px
- Background: --gradient-primary
- Icon: 24px, white
- Shadow: --shadow-md
- Position: Fixed, bottom-right (16px from edges)

**Icon Button:**
- Size: 40px x 40px
- Background: transparent or #F5F5F5
- Icon: 24px
- Border radius: --radius-full

---

### 7.5 Tags & Badges

#### 7.5.1 Skill Tags (技能标签)

| Property | Value |
|----------|-------|
| Height | 24px |
| Padding | 4px 10px |
| Background | #FFF0F2 (--color-primary-50) |
| Text color | #CC2D42 (--color-primary-700) |
| Font | --font-caption-medium |
| Border radius | --radius-sm (4px) |

#### 7.5.2 Status Badges (状态标签)

| Status | Background | Text Color | Icon |
|--------|------------|------------|------|
| Open | #F0FFF4 | #16A34A | ● |
| In Progress | #F0F7FF | #287ACC | ● |
| Completed | #F5F5F5 | #757575 | ✓ |
| Urgent | #FFF0F2 | #E6364D | ! |
| Pending | #FFFBEB | #D97706 | ● |

#### 7.5.3 Level Indicators (等级标识)

| Level | Badge Style |
|-------|-------------|
| Lv.1 新手 | Gray pill, "Lv.1" text |
| Lv.2 进阶 | Blue pill, "Lv.2" text |
| Lv.3 专业 | Coral pill, "Lv.3" text |
| Lv.4 专家 | Gold gradient pill, "Lv.4" text |

Badge specs:
- Height: 18px
- Padding: 2px 8px
- Font: --font-overline
- Border radius: --radius-sm

#### 7.5.4 Category Tags

| Property | Value |
|----------|-------|
| Height | 32px |
| Padding | 8px 16px |
| Background | #F5F5F5 (inactive), #FF4059 (active) |
| Text color | #757575 (inactive), #FFFFFF (active) |
| Font | --font-body-medium |
| Border radius | --radius-full |

---

### 7.6 Input Fields

#### 7.6.1 Standard Text Input

| Property | Value |
|----------|-------|
| Height | 48px |
| Padding | 12px 16px |
| Background | #FFFFFF |
| Border | 1px solid #E0E0E0 |
| Border radius | --radius-md (8px) |
| Font | --font-body |
| Placeholder color | #9E9E9E |
| Text color | #212121 |

**States:**
| State | Style |
|-------|-------|
| Default | Border #E0E0E0 |
| Focus | Border #FF4059, shadow-sm |
| Error | Border #EF4444, error message below |
| Disabled | Background #F5F5F5, text #9E9E9E |
| Success | Border #22C55E, check icon |

#### 7.6.2 Search Bar (搜索栏)

| Property | Value |
|----------|-------|
| Height | 40px |
| Background | #F5F5F5 |
| Border radius | --radius-full |
| Icon | Search icon, 20px, #9E9E9E |
| Icon position | Left, 12px from edge |
| Text padding | Left 40px, right 16px |
| Font | --font-body |
| Placeholder | "搜索课程、需求、专家..." |

**Variants:**
- Compact: Height 32px, for inline use
- With cancel: Right-aligned cancel button (16px gap)
- With filter: Filter icon on right

#### 7.6.3 Text Area (多行输入)

| Property | Value |
|----------|-------|
| Min height | 100px |
| Padding | 12px 16px |
| Background | #FFFFFF |
| Border | 1px solid #E0E0E0 |
| Border radius | --radius-md (8px) |
| Font | --font-body |
| Resize | Vertical only |
| Character count | Bottom-right, --font-caption, #9E9E9E |

---

### 7.7 AI Chat Bubbles (AI对话气泡)

#### 7.7.1 Message Container

| Property | Value |
|----------|-------|
| Max width | 75% of screen |
| Margin between messages | 16px |
| Avatar size | 36px |
| Avatar border radius | --radius-full |

#### 7.7.2 User Message Bubble

| Property | Value |
|----------|-------|
| Background | #FF4059 (--color-primary-500) |
| Text color | #FFFFFF |
| Border radius | 16px 16px 4px 16px |
| Padding | 12px 16px |
| Font | --font-body |
| Position | Right-aligned |

#### 7.7.3 Agent Message Bubble

| Property | Value |
|----------|-------|
| Background | #F5F5F5 (--color-gray-100) |
| Text color | #212121 |
| Border radius | 4px 16px 16px 16px |
| Padding | 12px 16px |
| Font | --font-body |
| Position | Left-aligned (after avatar) |

#### 7.7.4 Typing Indicator

```
┌──────────────────┐
│ ●   ●   ●        │  Three animated dots
│                  │  Size: 8px each
└──────────────────┘  Animation: wave 1s infinite
```

#### 7.7.5 Quick Reply Chips (快捷回复)

| Property | Value |
|----------|-------|
| Height | 36px |
| Padding | 8px 16px |
| Background | #FFFFFF |
| Border | 1px solid #E0E0E0 |
| Text color | #3397FF (--color-secondary-500) |
| Font | --font-body-medium |
| Border radius | --radius-full |
| Gap between chips | 8px |

---

### 7.8 List Items

#### 7.8.1 Order List Item (订单列表项)

| Property | Value |
|----------|-------|
| Height | Min 72px |
| Padding | 16px |
| Background | #FFFFFF |
| Border bottom | 0.5px solid #EEEEEE |

**Structure:**
```
┌─────────────────────────────────────────────┐
│ ┌────┐  Order Title (1 line)        [Status]│
│ │Icon│  ¥5,000  •  3天剩余                  │
│ └────┘  [Tag1] [Tag2]                       │
└─────────────────────────────────────────────┘
```

| Element | Specifications |
|---------|----------------|
| Left icon | 40px container, #F0F7FF bg, colored icon |
| Title | --font-body-medium, #212121 |
| Meta | --font-caption, #757575 |
| Status | Pill badge, right-aligned |

#### 7.8.2 Notification Item (通知项)

| Property | Value |
|----------|-------|
| Height | Min 64px |
| Padding | 12px 16px |
| Background | #FFFFFF |

**Structure:**
```
┌─────────────────────────────────────────────┐
│ ┌────┐  Notification Title          10:30   │
│ │ 🔴 │  Description text...                 │
│ └────┘                                      │
└─────────────────────────────────────────────┘
```

| Element | Specifications |
|---------|----------------|
| Icon | 48px, with notification dot |
| Title | --font-body-medium |
| Description | --font-caption, #757575 |
| Time | --font-caption, #9E9E9E, right-aligned |
| Unread dot | 8px, #FF4059, top-right of icon |

#### 7.8.3 Message Item (消息项)

| Property | Value |
|----------|-------|
| Height | Min 72px |
| Padding | 12px 16px |
| Background | #FFFFFF |

**Structure:**
```
┌─────────────────────────────────────────────┐
│ ┌────┐  Sender Name                 昨天    │
│ │Avatar│  Last message preview...    [2]   │
│ └────┘                                      │
└─────────────────────────────────────────────┘
```

| Element | Specifications |
|---------|----------------|
| Avatar | 48px, circular |
| Name | --font-body-medium |
| Preview | --font-caption, #757575, 1 line |
| Time | --font-caption, #9E9E9E |
| Unread count | 18px pill, #FF4059 bg, white text |

---

### 7.9 Progress Indicators

#### 7.9.1 Linear Progress Bar (线性进度条)

| Property | Value |
|----------|-------|
| Height | 4px (thin), 8px (standard) |
| Background | #EEEEEE |
| Fill | --gradient-primary |
| Border radius | --radius-full |
| Animation | 300ms ease-out |

#### 7.9.2 Circular Progress (环形进度)

| Property | Value |
|----------|-------|
| Size | 40px (small), 64px (medium), 120px (large) |
| Stroke width | 4px |
| Track color | #EEEEEE |
| Fill color | --gradient-primary |
| Center text | --font-caption-medium, #212121 |

#### 7.9.3 Step Indicator (步骤指示器)

```
    Step 1        Step 2        Step 3        Step 4
   ┌─────┐       ┌─────┐       ┌─────┐       ┌─────┐
───│  ✓  │───────│  2  │───────│  3  │───────│  4  │───
   └─────┘       └─────┘       └─────┘       └─────┘
   Completed     Current       Pending       Pending
```

| State | Style |
|-------|-------|
| Completed | #FF4059 bg, white checkmark |
| Current | #FFFFFF bg, #FF4059 border, coral number |
| Pending | #F5F5F5 bg, #9E9E9E number |
| Connector | 2px line, #E0E0E0 (pending), #FF4059 (completed) |

---

### 7.10 Modals & Action Sheets

#### 7.10.1 Bottom Sheet (底部弹窗)

| Property | Value |
|----------|-------|
| Position | Fixed bottom |
| Max height | 80% of screen |
| Min height | Auto (content-based) |
| Background | #FFFFFF |
| Border radius | 16px 16px 0 0 |
| Shadow | --shadow-lg |

**Structure:**
```
┌─────────────────────────────────────────────┐
│         ┌────────┐                          │  Drag handle
│         │ Handle │                          │  36px x 4px
├─────────────────────────────────────────────┤
│ Title                              [Close]  │
├─────────────────────────────────────────────┤
│                                             │
│              Content Area                   │
│                                             │
├─────────────────────────────────────────────┤
│          [   Primary Action   ]             │  Full-width button
└─────────────────────────────────────────────┘
```

#### 7.10.2 Center Modal (居中弹窗)

| Property | Value |
|----------|-------|
| Width | 280px |
| Background | #FFFFFF |
| Border radius | --radius-xl (16px) |
| Shadow | --shadow-xl |
| Overlay | rgba(0,0,0,0.5) |

**Structure:**
```
┌─────────────────────────────────┐
│                                 │
│         [Icon/Image]            │
│                                 │
│         Modal Title             │
│                                 │
│   Description text goes here    │
│   and can wrap to multiple      │
│   lines if needed.              │
│                                 │
│  ┌──────────┐  ┌──────────┐     │
│  │ Cancel   │  │ Confirm  │     │
│  └──────────┘  └──────────┘     │
└─────────────────────────────────┘
```

#### 7.10.3 Action Sheet (操作菜单)

| Property | Value |
|----------|-------|
| Position | Fixed bottom |
| Width | 100% |
| Background | #F5F5F5 (outer), #FFFFFF (options) |
| Border radius | 12px 12px 0 0 (options), 12px (cancel) |

**Structure:**
```
┌─────────────────────────────────────────────┐
│ ┌─────────────────────────────────────────┐ │
│ │ Option 1                                │ │
│ ├─────────────────────────────────────────┤ │
│ │ Option 2                                │ │
│ ├─────────────────────────────────────────┤ │
│ │ Option 3 (Destructive)          #FF4059 │ │
│ └─────────────────────────────────────────┘ │
│                                             │
│ ┌─────────────────────────────────────────┐ │
│ │ Cancel                                  │ │
│ └─────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

---

### 7.11 Empty States (空状态)

| Property | Value |
|----------|-------|
| Padding | 48px 32px |
| Text align | Center |

**Structure:**
```
┌─────────────────────────────────────────────┐
│                                             │
│          [Illustration/Image]               │
│              120px x 120px                  │
│                                             │
│           Empty State Title                 │  --font-h3
│                                             │
│     Description of what the user can        │  --font-body, #757575
│     do to populate this section.            │
│                                             │
│          [   Primary CTA   ]                │  Optional button
│                                             │
└─────────────────────────────────────────────┘
```

**Illustration Style:**
- Flat design with subtle gradients
- Brand colors (coral accents)
- Friendly, approachable characters or objects
- Size: 120px x 120px (standard), 200px x 200px (hero)

---

### 7.12 Loading States (加载状态)

#### 7.12.1 Skeleton Screen (骨架屏)

**Structure:**
```
┌─────────────────────────────────────────────┐
│ ┌────┐  ┌─────────────────────┐             │
│ │    │  │                     │             │
│ │    │  └─────────────────────┘             │
│ │    │  ┌──────────┐ ┌──────────┐           │
│ └────┘  └──────────┘ └──────────┘           │
├─────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────┐ │
│ │                                         │ │
│ │                                         │ │
│ └─────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────┐ │
│ │                                         │ │
│ └─────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

| Element | Style |
|---------|-------|
| Base color | #F5F5F5 |
| Shimmer | Linear gradient animation |
| Border radius | Match content (8-12px) |
| Animation | 1.5s infinite |

**Animation:**
```css
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
```

#### 7.12.2 Spinner (加载圈)

| Property | Value |
|----------|-------|
| Size | 24px (small), 32px (medium), 48px (large) |
| Color | #FF4059 (primary), #9E9E9E (secondary) |
| Stroke width | 3px |
| Animation | 1s linear infinite rotate |

#### 7.12.3 Pull to Refresh (下拉刷新)

| Property | Value |
|----------|-------|
| Trigger distance | 64px |
| Max distance | 80px |
| Indicator | Spinner + "释放刷新" text |
| Success state | Checkmark + "刷新成功" |

---

## 8. Layout Patterns

### 8.1 Waterfall Feed (瀑布流)

**Pattern:** Dual-column masonry layout with variable card heights

**Specifications:**
- Columns: 2
- Gutter: 8px
- Margins: 16px
- Card width: ~167.5px
- Card heights: Variable based on content

**Behavior:**
- Infinite scroll with pagination
- Pull-to-refresh at top
- Load more indicator at bottom
- Smooth scroll with momentum

**Content Types:**
- Order cards (需求卡片)
- Course cards (课程卡片)
- OPC profile cards (专家卡片)
- Mixed content feed

### 8.2 List View (列表视图)

**Pattern:** Single-column scrollable list

**Specifications:**
- Full width minus margins
- Dividers between items (0.5px, #EEEEEE)
- Section headers (sticky optional)
- Swipe actions (optional)

**Use Cases:**
- Order history
- Notifications
- Messages
- Settings

### 8.3 Detail Page (详情页)

**Structure:**
```
┌─────────────────────────────────────────────┐
│ [Navigation Bar]                            │
├─────────────────────────────────────────────┤
│                                             │
│         [Hero Image/Header]                 │
│              Full width                     │
│              200-250px height               │
│                                             │
├─────────────────────────────────────────────┤
│ Title                                       │
│ Metadata row                                │
│                                             │
├─────────────────────────────────────────────┤
│ Section Header                              │
│ Content...                                  │
│                                             │
│ Section Header                              │
│ Content...                                  │
│                                             │
│ (Scrollable content area)                   │
│                                             │
├─────────────────────────────────────────────┤
│ [Sticky Bottom CTA Bar]                     │
└─────────────────────────────────────────────┘
```

**Bottom CTA Bar:**
- Height: 64px + safe area
- Background: #FFFFFF with top border
- Shadow: --shadow-md
- Content: Price/info on left, action buttons on right

### 8.4 Conversational Page (对话页)

**Structure:**
```
┌─────────────────────────────────────────────┐
│ [Navigation Bar - Title: Agent Name]        │
├─────────────────────────────────────────────┤
│                                             │
│  ┌────┐                                     │
│  │ AI │  Hello! How can I help?            │
│  └────┘                                     │
│                                             │
│                         ┌─────────────┐     │
│                         │ User message│     │
│                         └─────────────┘     │
│                                             │
│  ┌────┐                                     │
│  │ AI │  Here's what I found...            │
│  └────┘                                     │
│                                             │
│         [Quick reply] [Quick reply]         │
│                                             │
│ (Scrollable message area)                   │
│                                             │
├─────────────────────────────────────────────┤
│ [Input Bar]                                 │
│ ┌─────────────────────────────────────┐     │
│ │ 🎤  Type a message...          [Send]│    │
│ └─────────────────────────────────────┘     │
└─────────────────────────────────────────────┘
```

**Input Bar:**
- Height: 56px + safe area
- Background: #FFFFFF with top border
- Text input: Flex grow
- Voice button: Left
- Send button: Right

### 8.5 Dashboard Page (仪表盘页)

**Structure:**
```
┌─────────────────────────────────────────────┐
│ [Navigation Bar]                            │
├─────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────┐ │
│ │  Stats Overview Cards (horizontal)      │ │
│ │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐       │ │
│ │  │Stat1│ │Stat2│ │Stat3│ │Stat4│       │ │
│ │  └─────┘ └─────┘ └─────┘ └─────┘       │ │
│ └─────────────────────────────────────────┘ │
├─────────────────────────────────────────────┤
│ Section Header                    [See All] │
│ ┌─────────────────────────────────────────┐ │
│ │                                         │ │
│ │         Chart/Graph Area                │ │
│ │                                         │ │
│ └─────────────────────────────────────────┘ │
├─────────────────────────────────────────────┤
│ Section Header                    [See All] │
│ ┌─────────────────────────────────────────┐ │
│ │ List Item 1                             │ │
│ ├─────────────────────────────────────────┤ │
│ │ List Item 2                             │ │
│ ├─────────────────────────────────────────┤ │
│ │ List Item 3                             │ │
│ └─────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

### 8.6 Tab Page (标签页)

**Structure:**
```
┌─────────────────────────────────────────────┐
│ [Navigation Bar]                            │
├─────────────────────────────────────────────┤
│ ┌─────────┬─────────┬─────────┐             │
│ │  Tab 1  │  Tab 2  │  Tab 3  │             │  Top tab bar
│ └─────────┴─────────┴─────────┘             │  Active: coral underline
├─────────────────────────────────────────────┤
│                                             │
│              Tab Content                    │
│           (Swappable views)                 │
│                                             │
└─────────────────────────────────────────────┘
```

**Tab Bar Specifications:**
- Height: 44px
- Background: #FFFFFF
- Active indicator: 2px height, #FF4059, animated
- Text: --font-body-medium
- Active text: #212121
- Inactive text: #757575

---

## 9. Motion and Animation

### 9.1 Duration Tokens

| Token | Value | Usage |
|-------|-------|-------|
| --duration-fast | 150ms | Micro-interactions, hover states |
| --duration-normal | 250ms | Standard transitions, page changes |
| --duration-slow | 350ms | Complex animations, modals |
| --duration-slower | 500ms | Page transitions, emphasis |

### 9.2 Easing Functions

| Token | Value | Usage |
|-------|-------|-------|
| --ease-default | ease-in-out | General transitions |
| --ease-in | ease-in | Exit animations |
| --ease-out | ease-out | Entry animations |
| --ease-spring | cubic-bezier(0.34, 1.56, 0.64, 1) | Bouncy effects |
| --ease-smooth | cubic-bezier(0.4, 0, 0.2, 1) | Smooth transitions |

### 9.3 Page Transitions

| Transition | Animation | Duration | Easing |
|------------|-----------|----------|--------|
| **Push (Navigate)** | Slide in from right | 300ms | ease-out |
| **Pop (Back)** | Slide out to right | 300ms | ease-in |
| **Modal Present** | Slide up from bottom | 350ms | ease-out |
| **Modal Dismiss** | Slide down to bottom | 250ms | ease-in |
| **Fade** | Opacity 0 → 1 | 200ms | ease-in-out |

### 9.4 Micro-interactions

| Interaction | Animation | Duration | Easing |
|-------------|-----------|----------|--------|
| **Button Press** | Scale to 0.98 | 100ms | ease-out |
| **Button Release** | Scale to 1.0 | 150ms | ease-spring |
| **Card Tap** | Scale to 0.98, shadow reduce | 100ms | ease-out |
| **Tab Switch** | Indicator slide + fade | 250ms | ease-spring |
| **Toggle Switch** | Thumb slide + color fade | 200ms | ease-in-out |
| **Checkbox Check** | Scale bounce + fill | 200ms | ease-spring |
| **Heart/Like** | Scale 1.3 → 1.0 + color fill | 400ms | ease-spring |

### 9.5 Loading Animations

| Animation | Description | Duration |
|-----------|-------------|----------|
| **Skeleton Shimmer** | Gradient sweep left to right | 1.5s infinite |
| **Spinner Rotate** | 360° continuous rotation | 1s infinite linear |
| **Dots Pulse** | Three dots scaling in sequence | 1.4s infinite |
| **Pull Refresh** | Spinner + text fade | 300ms |
| **Content Fade In** | Opacity 0 → 1 + translateY | 300ms ease-out |

### 9.6 Scroll Behaviors

| Behavior | Description |
|----------|-------------|
| **Momentum Scroll** | Native iOS/Android momentum |
| **Pull to Refresh** | Resistance + snap back |
| **Infinite Scroll** | Spinner at bottom, smooth append |
| **Sticky Headers** | Position sticky with shadow on scroll |
| **Parallax** | Subtle image parallax on hero sections |

---

## 10. Dark Mode Considerations

**Status:** Future Implementation (Phase 2+)

### 10.1 Surface Color Mapping

| Light Mode | Dark Mode | Usage |
|------------|-----------|-------|
| #FAFAFA | #121212 | Page background |
| #FFFFFF | #1E1E1E | Card background |
| #F5F5F5 | #2D2D2D | Elevated surface |
| #EEEEEE | #3D3D3D | Borders, dividers |

### 10.2 Text Color Inversion

| Light Mode | Dark Mode | Usage |
|------------|-----------|-------|
| #212121 | #FFFFFF | Primary text |
| #757575 | #B0B0B0 | Secondary text |
| #9E9E9E | #808080 | Tertiary text |

### 10.3 Primary Color Adjustment

| Light Mode | Dark Mode | Usage |
|------------|-----------|-------|
| #FF4059 | #FF667A | Primary (brighter for dark) |
| #3397FF | #5BACFF | Secondary (brighter for dark) |

### 10.4 Shadow to Border Conversion

In dark mode, shadows become less visible. Use subtle borders instead:

```css
/* Dark mode card elevation */
--shadow-dark-1: 0 0 0 1px rgba(255,255,255,0.05);
--shadow-dark-2: 0 0 0 1px rgba(255,255,255,0.1);
--shadow-dark-3: 0 4px 12px rgba(0,0,0,0.5);
```

### 10.5 Implementation Notes

- Use CSS custom properties for easy theming
- Consider system preference (prefers-color-scheme)
- Test image contrast in dark mode
- Adjust opacity for disabled states
- Ensure accessibility compliance (WCAG AA)

---

## 11. WeChat Mini-Program Constraints

### 11.1 Safe Areas

| Area | Height | Notes |
|------|--------|-------|
| Status Bar | 44px (iPhone), 24px (Android) | Dynamic, use safe-area-inset-top |
| Navigation Bar | 44px | Can be native or custom |
| Tab Bar | 50px + safe-area-inset-bottom | Native WeChat tab bar |
| Home Indicator | 34px (iPhone X+), 0 (others) | safe-area-inset-bottom |

**CSS Safe Area Usage:**
```css
.page {
  padding-top: constant(safe-area-inset-top);
  padding-top: env(safe-area-inset-top);
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
```

### 11.2 Navigation Bar Options

| Type | Pros | Cons |
|------|------|------|
| **Native** | Consistent with WeChat, automatic back button | Limited customization |
| **Custom** | Full design control, animations | Must handle back button manually |

**Recommendation:** Use native navigation for standard pages, custom for immersive experiences.

### 11.3 Tab Bar Constraints

- Maximum 5 tabs (WeChat limit)
- Must use native WeChat tab bar
- Icons: 81px x 81px recommended (@2x)
- Selected/unselected states required
- No dynamic badge numbers on tab icons (use red dot only)

### 11.4 Font Rendering

| Platform | Font | Notes |
|----------|------|-------|
| iOS | PingFang SC | Best rendering |
| Android | Noto Sans CJK | Fallback needed |
| WeChat | System fonts | No custom font loading |

**Font Loading Limitation:** WeChat mini-programs cannot load custom fonts. Use system fonts only.

### 11.5 Image Format Recommendations

| Format | Use Case | Notes |
|--------|----------|-------|
| **WebP** | Photos, complex images | Best compression, supported in modern WeChat |
| **PNG** | Icons, transparent images | Lossless, larger file size |
| **JPG** | Photos (fallback) | Universal support |
| **SVG** | Icons (limited support) | Check WeChat version compatibility |

**Optimization:**
- Use CDN for images
- Implement lazy loading
- Provide @2x and @3x versions
- Compress images before upload

### 11.6 Performance Guidelines

| Aspect | Recommendation |
|--------|----------------|
| **Animation** | Use transform/opacity only, avoid layout properties |
| **List Rendering** | Use virtual list for long feeds |
| **Image Loading** | Lazy load, placeholder while loading |
| **SetData** | Batch updates, avoid frequent small updates |
| **Package Size** | Keep under 2MB per package |
| **Network** | Cache API responses appropriately |

### 11.7 Screen Size Support

| Width Range | Design Approach |
|-------------|-----------------|
| 320px - 359px | Compact layout, smaller spacing |
| 360px - 399px | Standard layout (375px baseline) |
| 400px - 428px | Expanded layout, larger touch targets |

**Responsive Strategy:**
- Use flexbox and percentage-based widths
- Avoid fixed widths where possible
- Test on multiple device sizes
- Consider aspect ratio for images

### 11.8 WeChat-Specific Components

| Component | WeChat Equivalent | Notes |
|-----------|-------------------|-------|
| Button | `<button>` | Must use for form submission |
| Input | `<input>` | Native keyboard handling |
| Scroll View | `<scroll-view>` | For custom scroll areas |
| Swiper | `<swiper>` | Carousel/slider |
| Map | `<map>` | Tencent Map integration |
| Video | `<video>` | Native video player |
| Canvas | `<canvas>` | For charts and graphics |

---

## Appendix A: Design Token Summary

### A.1 Color Tokens

```css
/* Primary */
--color-primary-500: #FF4059;
--color-primary-600: #E6364D;
--color-primary-50: #FFF0F2;

/* Secondary */
--color-secondary-500: #3397FF;
--color-secondary-600: #287ACC;
--color-secondary-50: #F0F7FF;

/* Accent */
--color-accent-500: #FF9633;

/* Semantic */
--color-success-500: #22C55E;
--color-warning-500: #F59E0B;
--color-error-500: #EF4444;
--color-info-500: #3B82F6;

/* Neutral */
--color-white: #FFFFFF;
--color-gray-50: #FAFAFA;
--color-gray-100: #F5F5F5;
--color-gray-200: #EEEEEE;
--color-gray-300: #E0E0E0;
--color-gray-400: #BDBDBD;
--color-gray-500: #9E9E9E;
--color-gray-600: #757575;
--color-gray-700: #616161;
--color-gray-800: #424242;
--color-gray-900: #212121;

/* Text */
--text-primary: #212121;
--text-secondary: #757575;
--text-tertiary: #9E9E9E;
--text-inverse: #FFFFFF;
```

### A.2 Spacing Tokens

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
```

### A.3 Radius Tokens

```css
--radius-none: 0;
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;
--radius-xl: 16px;
--radius-full: 9999px;
```

### A.4 Shadow Tokens

```css
--shadow-none: none;
--shadow-sm: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);
--shadow-md: 0 4px 6px rgba(0,0,0,0.06), 0 2px 4px rgba(0,0,0,0.04);
--shadow-lg: 0 10px 15px rgba(0,0,0,0.08), 0 4px 6px rgba(0,0,0,0.04);
--shadow-xl: 0 20px 25px rgba(0,0,0,0.1), 0 10px 10px rgba(0,0,0,0.04);
```

### A.5 Animation Tokens

```css
--duration-fast: 150ms;
--duration-normal: 250ms;
--duration-slow: 350ms;
--ease-default: ease-in-out;
--ease-in: ease-in;
--ease-out: ease-out;
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
```

---

## Appendix B: Component Quick Reference

| Component | Background | Text | Border | Radius | Shadow |
|-----------|------------|------|--------|--------|--------|
| Primary Button | #FF4059 | #FFFFFF | none | 8px | none |
| Secondary Button | transparent | #FF4059 | 1px #FF4059 | 8px | none |
| Card | #FFFFFF | #212121 | none | 12px | shadow-sm |
| Input | #FFFFFF | #212121 | 1px #E0E0E0 | 8px | none |
| Tag | #FFF0F2 | #CC2D42 | none | 4px | none |
| User Bubble | #FF4059 | #FFFFFF | none | 16px/4px | none |
| Agent Bubble | #F5F5F5 | #212121 | none | 4px/16px | none |

---

*End of Visual Design Specification*
