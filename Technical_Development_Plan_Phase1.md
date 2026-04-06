# Technical Development Plan — Phase 1 (MVP)

## OPC Hub v4 — AI-Native Learning + Service Marketplace

---

## Table of Contents

1. [Document Overview](#1-document-overview)
2. [Project Summary](#2-project-summary)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Database Schema Design](#5-database-schema-design)
6. [API Design](#6-api-design)
7. [AI Agent Implementation Plan](#7-ai-agent-implementation-plan)
8. [Frontend Page Breakdown](#8-frontend-page-breakdown)
9. [Sprint Plan (8-Week Breakdown)](#9-sprint-plan-8-week-breakdown)
10. [Component Development Priority](#10-component-development-priority)
11. [Testing Strategy](#11-testing-strategy)
12. [Deployment Plan](#12-deployment-plan)
13. [Risk Mitigation](#13-risk-mitigation)
14. [Success Metrics & Acceptance Criteria](#14-success-metrics--acceptance-criteria)
15. [Appendix](#15-appendix)

---

## 1. Document Overview

### 1.1 Purpose

This document provides the comprehensive technical development plan for OPC Hub v4 Phase 1 (MVP). It serves as the primary engineering reference, detailing architecture decisions, implementation specifications, sprint schedules, and operational procedures required to deliver the minimum viable product.

### 1.2 Scope

This plan covers:
- Technology stack selection and rationale
- System architecture and data flow
- Database schema design
- API specification
- AI agent implementation details
- Frontend development breakdown
- 8-week sprint schedule
- Testing and deployment procedures
- Risk management and success criteria

### 1.3 Audience

- Engineering team (Frontend, Backend, AI)
- Product Manager
- QA Engineers
- DevOps/Ops team
- Technical stakeholders

### 1.4 Reference Documents

| Document | Description | Location |
|----------|-------------|----------|
| PRD_Phase1_MVP.md | Product requirements for Phase 1 MVP | `/PRD_Phase1_MVP.md` |
| Visual_Design_Specification.md | UI/UX design system and specifications | `/Visual_Design_Specification.md` |
| Low_Fidelity_Wireframes.md | Wireframe specifications for all 20 screens | `/Low_Fidelity_Wireframes.md` |
| OPC_Hub_Strategy_Map.md | Strategic roadmap and product vision | `/OPC_Hub_Strategy_Map.md` |

### 1.5 Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-04-04 | Engineering Team | Initial version — complete Phase 1 technical plan |

---

## 2. Project Summary

### 2.1 Product Definition

**OPC Hub v4** is an AI-native learning platform combined with a service marketplace, delivered as a WeChat mini-program. The platform connects:
- **Learners** — seeking career advancement through structured courses
- **OPCs (One-Person Companies)** — independent professionals offering services
- **Enterprises** — posting project demands and hiring talent

### 2.2 MVP Scope

| Attribute | Specification |
|-----------|---------------|
| **Platform** | WeChat Mini-Program (微信小程序) |
| **Vertical Focus** | Digital Marketing |
| **Duration** | 8 weeks (6 weeks development + 2 weeks QA) |
| **Team Size** | 4 people |
| **Screens** | 20 wireframes |
| **AI Agents** | 4 (Career, Demand, Sales, PM) |
| **API Endpoints** | ~30 |

### 2.3 Team Structure

| Role | Responsibility | Headcount |
|------|----------------|-----------|
| Product/Design | Product management, UI/UX design, wireframes | 1 |
| Frontend Engineer | WeChat mini-program development | 1 |
| Backend + AI Engineer | FastAPI backend, LangChain agents, database | 1 |
| AI Trainer / Ops | Agent training, content ops, QA | 1 |

### 2.4 Key Deliverables

1. **Assessment & Career Planning** — AI-driven career assessment with personalized learning paths
2. **Course Learning System** — Video-based courses with progress tracking
3. **Service Marketplace** — Order posting, matching, and project management
4. **AI Agent Hub** — 4 specialized agents for different user journeys

---

## 3. Technology Stack

### 3.1 Frontend Layer

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| WeChat Mini-Program Framework | Latest stable | Core runtime | Native platform for target users |
| WXML | Native | Markup language | WeChat's XML-like syntax |
| WXSS | Native | Styling | CSS subset with WeChat extensions |
| JavaScript (ES6+) | ES6+ | Logic layer | Modern JS with Promise/async-await |
| Vant Weapp | v1.10+ | Component library | Mature, well-documented UI components |
| Mini-program Native State | Native | State management | Sufficient for MVP complexity |

**Design Specifications:**
- Design width: 375px (iPhone standard)
- Safe area support for notched devices
- Dark mode preparation (Phase 2)

### 3.2 Backend Layer

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| Python | 3.10+ | Programming language | Rich AI/ML ecosystem |
| FastAPI | 0.100+ | Web framework | High performance, automatic API docs |
| Pydantic | v2+ | Data validation | Type hints, validation, serialization |
| Uvicorn | Latest | ASGI server | Fast, production-ready |
| Alembic | Latest | Database migrations | SQLAlchemy-based migrations |
| SQLAlchemy | 2.0+ | ORM | Mature, flexible database abstraction |
| python-jose | Latest | JWT handling | Token-based authentication |
| httpx | Latest | HTTP client | Async HTTP for external APIs |

### 3.3 AI/LLM Layer

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| LangChain | 0.1+ | Agent orchestration | Framework for LLM applications |
| MiniMax API | Latest | LLM provider | Chinese-optimized, cost-effective |
| OpenAI API (fallback) | Latest | Backup LLM | Reliability fallback |
| ChromaDB / FAISS | Latest | Vector storage | RAG knowledge retrieval |

**Agent Maturity Level:** Level 1 (Copilot Mode)
- Agents generate suggestions
- Human confirmation required for actions
- Full audit trail in agent_logs table

### 3.4 Database & Storage

| Technology | Version | Purpose | Rationale |
|------------|---------|---------|-----------|
| MySQL | 5.7+ / 8.0 | Primary database | Proven, managed RDS available |
| Redis (optional) | 6+ | Session/cache | Rate limiting, session storage |
| Aliyun OSS | Service | File/image storage | China-optimized CDN |
| Qiniu Cloud | Service | Video delivery | Specialized video CDN |
| Aliyun VOD | Service | Video processing | Transcoding, DRM (Phase 2) |

### 3.5 Infrastructure

| Technology | Specification | Purpose |
|------------|-------------|---------|
| Cloud Server | 2-4 vCPU, 4-8GB RAM | Application hosting |
| Nginx | Latest stable | Reverse proxy, SSL termination |
| Docker | 24+ | Containerization (optional for MVP) |
| Git | - | Version control |
| WeChat DevTools | Latest | Mini-program development |

### 3.6 Third-Party Services

| Service | Purpose | Integration Point |
|---------|---------|-------------------|
| WeChat Open Platform | OAuth, login, payments | Auth module |
| MiniMax | LLM API | Agent module |
| Aliyun OSS | Static file storage | File upload/download |
| Qiniu CDN | Video delivery | Course content |
| SendCloud / Aliyun SMS | SMS notifications | Notification module |

---

## 4. System Architecture

### 4.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                    WeChat Mini-Program                               │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │    │
│  │  │   A1-A2  │ │   B1-B2  │ │ C1-C7    │ │ D1-D4    │ │ E1-E3    │  │    │
│  │  │  Auth    │ │  Home    │ │ Learning │ │  Orders  │ │  AI Hub  │  │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │    │
│  │  ┌──────────┐ ┌──────────┐                                          │    │
│  │  │   F1-F2  │ │ G1-G2    │                                          │    │
│  │  │ Profile  │ │Enterprise│                                          │    │
│  │  └──────────┘ └──────────┘                                          │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │ HTTPS (TLS 1.2+)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         GATEWAY LAYER                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                          Nginx (443)                                 │    │
│  │              SSL Termination │ Rate Limiting │ Static Files          │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER (FastAPI)                             │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                         FastAPI (Port 8000)                          │    │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │    │
│  │  │ Auth Module │ │ User Module │ │Assessment   │ │ Course      │    │    │
│  │  │             │ │             │ │ Module      │ │ Module      │    │    │
│  │  │ • WeChat    │ │ • Profile   │ │ • Start     │ │ • List      │    │    │
│  │  │   OAuth     │ │ • Skills    │ │ • Answer    │ │ • Detail    │    │    │
│  │  │ • JWT       │ │ • Role      │ │ • Report    │ │ • Progress  │    │    │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘    │    │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │    │
│  │  │ Order       │ │ Assignment  │ │ Milestone   │ │ Agent       │    │    │
│  │  │ Module      │ │ Module      │ │ Module      │ │ Module      │    │    │
│  │  │ • CRUD      │ │ • Create    │ │ • Submit    │ │ • Career    │    │    │
│  │  │ • Apply     │ │ • Status    │ │ • Approve   │ │ • Demand    │    │    │
│  │  │ • Match     │ │ • History   │ │ • Track     │ │ • Sales     │    │    │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ │ • PM        │    │    │
│  │  ┌─────────────┐ ┌─────────────┐                 └─────────────┘    │    │
│  │  │Notification │ │ Discovery   │                                      │    │
│  │  │ Module      │ │ Module      │                                      │    │
│  │  │ • Push      │ │ • Feed      │                                      │    │
│  │  │ • In-app    │ │ • Search    │                                      │    │
│  │  └─────────────┘ └─────────────┘                                      │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
┌───────────────────────┐ ┌───────────────┐ ┌───────────────────────┐
│    DATA LAYER         │ │  AI LAYER     │ │   EXTERNAL SERVICES   │
│  ┌─────────────────┐  │ │ ┌───────────┐ │ │  ┌─────────────────┐  │
│  │   MySQL 5.7+    │  │ │ │ LangChain │ │ │  │  MiniMax API    │  │
│  │                 │  │ │ │           │ │ │  │  (LLM Provider) │  │
│  │ • users         │  │ │ │ • Agents  │ │ │  └─────────────────┘  │
│  │ • courses       │  │ │ │ • Chains  │ │ │  ┌─────────────────┐  │
│  │ • orders        │  │ │ │ • Memory  │ │ │  │  Aliyun OSS     │  │
│  │ • assignments   │  │ │ └───────────┘ │ │  │  (File Storage) │  │
│  │ • agent_logs    │  │ │               │ │  └─────────────────┘  │
│  └─────────────────┘  │ │ ┌───────────┐ │ │  ┌─────────────────┐  │
│                       │ │ │ Career    │ │ │  │  Qiniu CDN      │  │
│  ┌─────────────────┐  │ │ │ Agent     │ │ │  │  (Video)        │  │
│  │  Redis (opt)    │  │ │ ├───────────┤ │ │  └─────────────────┘  │
│  │                 │  │ │ │ Demand    │ │ │  ┌─────────────────┐  │
│  │ • Sessions      │  │ │ │ Agent     │ │ │  │  WeChat API     │  │
│  │ • Cache         │  │ │ ├───────────┤ │ │  │  (Auth/Msg)     │  │
│  │ • Rate Limit    │  │ │ │ Sales     │ │ │  └─────────────────┘  │
│  └─────────────────┘  │ │ │ Agent     │ │ │                       │
│                       │ │ ├───────────┤ │ │                       │
│                       │ │ │ PM Agent  │ │ │                       │
│                       │ │ └───────────┘ │ │                       │
│                       │ └───────────────┘ │                       │
└───────────────────────┘                   └───────────────────────┘
```

### 4.2 Request Flow — AI Agent Interaction

```
User (Mini-Program)                          Backend (FastAPI)
       │                                            │
       │  POST /api/v1/agents/career/chat           │
       │  ─────────────────────────────────────────>│
       │  {                                         │
       │    "session_id": "sess_xxx",               │
       │    "message": "我想转行做数字营销",          │
       │    "context": {...}                        │
       │  }                                         │
       │                                            │
       │                                            │
       │                                            ▼
       │                              ┌─────────────────────┐
       │                              │  Auth Middleware    │
       │                              │  - Validate JWT     │
       │                              │  - Check rate limit │
       │                              └─────────────────────┘
       │                                            │
       │                                            ▼
       │                              ┌─────────────────────┐
       │                              │  Agent Router       │
       │                              │  - Route to Career  │
       │                              │    Agent handler    │
       │                              └─────────────────────┘
       │                                            │
       │                                            ▼
       │                              ┌─────────────────────┐
       │                              │  Context Loader     │
       │                              │  - Fetch user       │
       │                              │    profile          │
       │                              │  - Load session     │
       │                              │    history          │
       │                              └─────────────────────┘
       │                                            │
       │                                            ▼
       │                              ┌─────────────────────┐
       │                              │  LangChain Agent    │
       │                              │  - Build prompt     │
       │                              │  - Call MiniMax API │
       │                              │  - Parse response   │
       │                              └─────────────────────┘
       │                                            │
       │                                            ▼
       │                              ┌─────────────────────┐
       │                              │  Response Formatter │
       │                              │  - Structure output │
       │                              │  - Log interaction  │
       │                              └─────────────────────┘
       │                                            │
       │  {                                         │
       │    "response": "根据您的背景...",            │
       │    "suggestions": [...],                   │
       │    "session_id": "sess_xxx",               │
       │    "requires_action": false                │
       │  }                                         │
       │  <─────────────────────────────────────────│
       │                                            │
```

### 4.3 Context Bus — Agent Data Sharing

The Context Bus enables agents to share data through the database layer:

```
┌─────────────────────────────────────────────────────────────────┐
│                      CONTEXT BUS FLOW                          │
└─────────────────────────────────────────────────────────────────┘

Career Agent (职业规划助手)
         │
         │ 1. Assessment Results
         │    → user_profiles.assessment_results (JSON)
         │    → user_profiles.skills (JSON)
         │    → user_profiles.experience_level
         ▼
┌─────────────────┐
│  user_profiles  │ ◄──────────────────────────────────────┐
│  (Shared Data)  │                                        │
└─────────────────┘                                        │
         │                                                 │
         │ 2. Profile Data                                 │
         ▼                                                 │
Sales Agent (销售助手)                                      │
         │                                                 │
         │ 3. Match Recommendations                        │
         │    → agent_logs (with match scores)             │
         ▼                                                 │
┌─────────────────┐                                        │
│   agent_logs    │                                        │
└─────────────────┘                                        │
         │                                                 │
         │ 4. Order-OPC Matching                           │
         ▼                                                 │
PM Agent (项目经理助手)                                     │
         │                                                 │
         │ 5. Assignment Creation                          │
         │    → assignments table                          │
         │    → milestones table                           │
         ▼                                                 │
┌─────────────────┐                                        │
│  assignments    │──────► 6. Status Updates ──────────────┘
└─────────────────┘         (feedback to profile)

Demand Agent (需求引导助手)
         │
         │ 7. Structured Demand
         │    → orders table
         ▼
┌─────────────────┐
│     orders      │
└─────────────────┘
```

### 4.4 Error Handling & Fallback Strategy

```
┌─────────────────────────────────────────────────────────────────┐
│                    ERROR HANDLING HIERARCHY                    │
└─────────────────────────────────────────────────────────────────┘

Level 1: Request Validation
  ├── Invalid input → 400 Bad Request + field errors
  ├── Unauthorized → 401 + re-login prompt
  └── Rate limited → 429 + retry-after header

Level 2: LLM API Failures
  ├── Timeout (>10s) → Queue for async processing
  ├── Rate limit → Switch to fallback model
  ├── Service error → Retry (3x exponential backoff)
  └── Persistent failure → Human intervention queue

Level 3: Agent Quality Issues
  ├── Invalid JSON output → Schema validation retry
  ├── Hallucination → Context grounding check
  └── Low confidence → Flag for human review

Level 4: System Failures
  ├── Database error → 500 + error tracking
  ├── External service down → Degraded mode
  └── Critical failure → Maintenance page

Human Intervention Queue:
┌─────────────────────────────────────────────────────────────────┐
│  agent_logs.human_override IS NOT NULL                         │
│  ├── Status: pending_review                                     │
│  ├── Assigned to: AI Trainer                                    │
│  ├── SLA: 4 hours (business hours)                              │
│  └── Escalation: Auto-notify on queue > 10 items                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Database Schema Design

### 5.1 Schema Overview

The database follows a normalized relational design with JSON columns for flexible schema evolution. All tables use InnoDB engine with UTF8MB4 charset for full Unicode support.

### 5.2 Core Tables

#### 5.2.1 users — User Accounts

```sql
CREATE TABLE users (
    user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    role ENUM('learner', 'enterprise', 'admin') NOT NULL DEFAULT 'learner',
    name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(500),
    phone VARCHAR(20),
    wechat_openid VARCHAR(128) UNIQUE,
    wechat_unionid VARCHAR(128),
    email VARCHAR(255),
    status ENUM('active', 'suspended', 'deleted') DEFAULT 'active',
    last_login_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_role (role),
    INDEX idx_status (status),
    INDEX idx_wechat_openid (wechat_openid),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.2 user_profiles — Extended User Profiles

```sql
CREATE TABLE user_profiles (
    profile_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    bio TEXT,
    skills JSON,
    experience_level ENUM('beginner', 'intermediate', 'advanced', 'expert'),
    verified BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3,2) DEFAULT 5.00,
    total_orders INT UNSIGNED DEFAULT 0,
    completed_orders INT UNSIGNED DEFAULT 0,
    location VARCHAR(100),
    company_name VARCHAR(200),
    position VARCHAR(100),
    website_url VARCHAR(500),
    assessment_results JSON,
    recommended_path JSON,
    hourly_rate DECIMAL(10,2),
    availability ENUM('full_time', 'part_time', 'weekends', 'unavailable') DEFAULT 'full_time',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_experience_level (experience_level),
    INDEX idx_verified (verified),
    INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.3 courses — Course Catalog

```sql
CREATE TABLE courses (
    course_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    instructor_id BIGINT UNSIGNED,
    price DECIMAL(10,2) DEFAULT 0.00,
    original_price DECIMAL(10,2),
    duration_hours DECIMAL(5,1),
    level ENUM('beginner', 'intermediate', 'advanced', 'expert') DEFAULT 'beginner',
    category_tags JSON,
    cover_image_url VARCHAR(500),
    promo_video_url VARCHAR(500),
    status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
    enrollment_count INT UNSIGNED DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 5.00,
    rating_count INT UNSIGNED DEFAULT 0,
    prerequisites JSON,
    learning_outcomes JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (instructor_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_instructor_id (instructor_id),
    INDEX idx_level (level),
    INDEX idx_status (status),
    INDEX idx_price (price),
    FULLTEXT INDEX ft_title_description (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.4 enrollments — Course Enrollments

```sql
CREATE TABLE enrollments (
    enrollment_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    course_id BIGINT UNSIGNED NOT NULL,
    progress_percent DECIMAL(5,2) DEFAULT 0.00,
    enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    certificate_url VARCHAR(500),
    certificate_issued_at DATETIME,
    status ENUM('active', 'completed', 'dropped') DEFAULT 'active',
    last_accessed_at DATETIME,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_course (user_id, course_id),
    INDEX idx_user_id (user_id),
    INDEX idx_course_id (course_id),
    INDEX idx_status (status),
    INDEX idx_enrolled_at (enrolled_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.5 lessons — Course Lessons

```sql
CREATE TABLE lessons (
    lesson_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    course_id BIGINT UNSIGNED NOT NULL,
    module_number INT UNSIGNED NOT NULL DEFAULT 1,
    lesson_number INT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    duration_seconds INT UNSIGNED,
    video_url VARCHAR(500),
    video_provider ENUM('qiniu', 'aliyun', 'youtube') DEFAULT 'qiniu',
    thumbnail_url VARCHAR(500),
    attachments JSON,
    is_preview BOOLEAN DEFAULT FALSE,
    sort_order INT UNSIGNED DEFAULT 0,
    status ENUM('draft', 'published') DEFAULT 'published',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
    INDEX idx_course_id (course_id),
    INDEX idx_module_lesson (course_id, module_number, lesson_number),
    INDEX idx_sort_order (sort_order),
    INDEX idx_is_preview (is_preview)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.6 lesson_progress — User Lesson Progress

```sql
CREATE TABLE lesson_progress (
    progress_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    lesson_id BIGINT UNSIGNED NOT NULL,
    enrollment_id BIGINT UNSIGNED NOT NULL,
    watched_seconds INT UNSIGNED DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    completed_at DATETIME,
    notes JSON,
    bookmarks JSON,
    last_accessed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(lesson_id) ON DELETE CASCADE,
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(enrollment_id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_lesson (user_id, lesson_id),
    INDEX idx_user_id (user_id),
    INDEX idx_lesson_id (lesson_id),
    INDEX idx_enrollment_id (enrollment_id),
    INDEX idx_completed (completed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.7 orders — Project Orders (Demands)

```sql
CREATE TABLE orders (
    order_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    enterprise_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    subcategory VARCHAR(50),
    budget_min DECIMAL(12,2),
    budget_max DECIMAL(12,2),
    budget_type ENUM('fixed', 'hourly', 'range') DEFAULT 'range',
    timeline_days INT UNSIGNED,
    skills_required JSON,
    deliverables JSON,
    attachments JSON,
    status ENUM('draft', 'open', 'matching', 'in_progress', 'delivered', 'completed', 'cancelled', 'expired') DEFAULT 'draft',
    visibility ENUM('public', 'invite_only') DEFAULT 'public',
    posted_at DATETIME,
    deadline DATE,
    views_count INT UNSIGNED DEFAULT 0,
    applications_count INT UNSIGNED DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (enterprise_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_enterprise_id (enterprise_id),
    INDEX idx_status (status),
    INDEX idx_category (category),
    INDEX idx_budget_range (budget_min, budget_max),
    INDEX idx_posted_at (posted_at),
    INDEX idx_deadline (deadline),
    FULLTEXT INDEX ft_title_description (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.8 applications — Order Applications

```sql
CREATE TABLE applications (
    application_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    opc_user_id BIGINT UNSIGNED NOT NULL,
    proposal_text TEXT,
    timeline_proposed INT UNSIGNED,
    budget_proposed DECIMAL(12,2),
    experience_refs JSON,
    portfolio_links JSON,
    status ENUM('pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn') DEFAULT 'pending',
    rejection_reason TEXT,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    reviewed_at DATETIME,
    reviewed_by BIGINT UNSIGNED,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (opc_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES users(user_id) ON DELETE SET NULL,
    UNIQUE KEY uk_order_opc (order_id, opc_user_id),
    INDEX idx_order_id (order_id),
    INDEX idx_opc_user_id (opc_user_id),
    INDEX idx_status (status),
    INDEX idx_applied_at (applied_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.9 assignments — Project Assignments

```sql
CREATE TABLE assignments (
    assignment_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    opc_user_id BIGINT UNSIGNED NOT NULL,
    enterprise_id BIGINT UNSIGNED NOT NULL,
    application_id BIGINT UNSIGNED,
    status ENUM('pending_start', 'active', 'on_hold', 'completed', 'cancelled', 'disputed') DEFAULT 'pending_start',
    agreed_budget DECIMAL(12,2),
    agreed_timeline_days INT UNSIGNED,
    start_date DATE,
    deadline_date DATE,
    completed_at DATETIME,
    total_milestones INT UNSIGNED DEFAULT 0,
    completed_milestones INT UNSIGNED DEFAULT 0,
    rating_by_enterprise DECIMAL(3,2),
    rating_by_opc DECIMAL(3,2),
    review_by_enterprise TEXT,
    review_by_opc TEXT,
    accepted_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (opc_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (enterprise_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (application_id) REFERENCES applications(application_id) ON DELETE SET NULL,
    INDEX idx_order_id (order_id),
    INDEX idx_opc_user_id (opc_user_id),
    INDEX idx_enterprise_id (enterprise_id),
    INDEX idx_status (status),
    INDEX idx_deadline_date (deadline_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.10 milestones — Project Milestones

```sql
CREATE TABLE milestones (
    milestone_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    assignment_id BIGINT UNSIGNED NOT NULL,
    sequence_number INT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    requirements TEXT,
    deliverables_expected JSON,
    due_date DATE,
    status ENUM('pending', 'in_progress', 'submitted', 'approved', 'rejected', 'revision_requested') DEFAULT 'pending',
    submitted_at DATETIME,
    submission_notes TEXT,
    submission_attachments JSON,
    approved_at DATETIME,
    approved_by BIGINT UNSIGNED,
    rejection_reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (assignment_id) REFERENCES assignments(assignment_id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_assignment_id (assignment_id),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date),
    INDEX idx_sequence (assignment_id, sequence_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.11 agent_logs — AI Agent Interaction Logs

```sql
CREATE TABLE agent_logs (
    log_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    agent_type ENUM('career', 'demand', 'sales', 'pm', 'support') NOT NULL,
    user_id BIGINT UNSIGNED,
    session_id VARCHAR(64) NOT NULL,
    conversation_id VARCHAR(64),
    turn_number INT UNSIGNED DEFAULT 1,
    input_text TEXT,
    input_json JSON,
    output_text TEXT,
    output_json JSON,
    context_snapshot JSON,
    model_used VARCHAR(50),
    tokens_input INT UNSIGNED,
    tokens_output INT UNSIGNED,
    latency_ms INT UNSIGNED,
    cost_usd DECIMAL(10,6),
    human_override JSON,
    override_reason TEXT,
    override_by BIGINT UNSIGNED,
    status ENUM('success', 'error', 'timeout', 'fallback', 'human_required') DEFAULT 'success',
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (override_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_agent_type (agent_type),
    INDEX idx_user_id (user_id),
    INDEX idx_session_id (session_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_conversation_turn (conversation_id, turn_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.12 assessments — Career Assessments

```sql
CREATE TABLE assessments (
    assessment_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    session_id VARCHAR(64) NOT NULL UNIQUE,
    status ENUM('in_progress', 'completed', 'abandoned') DEFAULT 'in_progress',
    current_stage INT UNSIGNED DEFAULT 1,
    total_stages INT UNSIGNED DEFAULT 5,
    answers JSON,
    results JSON,
    skill_radar JSON,
    positioning VARCHAR(100),
    match_score DECIMAL(5,2),
    recommended_path JSON,
    recommended_courses JSON,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    duration_seconds INT UNSIGNED,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_session_id (session_id),
    INDEX idx_status (status),
    INDEX idx_started_at (started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.13 notifications — User Notifications

```sql
CREATE TABLE notifications (
    notification_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    type ENUM('order_match', 'milestone', 'system', 'achievement', 'message', 'assignment', 'application') NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT,
    related_entity_type VARCHAR(50),
    related_entity_id BIGINT UNSIGNED,
    action_url VARCHAR(500),
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    read_at DATETIME,
    clicked_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    INDEX idx_read_at (read_at),
    INDEX idx_created_at (created_at),
    INDEX idx_related_entity (related_entity_type, related_entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 5.2.14 search_history — Search History

```sql
CREATE TABLE search_history (
    history_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    query VARCHAR(200) NOT NULL,
    search_type ENUM('course', 'order', 'opc', 'general') DEFAULT 'general',
    filters_applied JSON,
    results_count INT UNSIGNED,
    clicked_results JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_search_type (search_type),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 5.3 Index Summary

| Table | Index Name | Columns | Purpose |
|-------|------------|---------|---------|
| users | idx_role | role | Filter by user role |
| users | idx_wechat_openid | wechat_openid | OAuth lookup |
| user_profiles | idx_experience_level | experience_level | OPC filtering |
| courses | idx_level | level | Course filtering |
| courses | ft_title_description | title, description | Full-text search |
| enrollments | uk_user_course | user_id, course_id | Prevent duplicate enrollments |
| orders | idx_status | status | Order status filtering |
| orders | ft_title_description | title, description | Full-text search |
| applications | uk_order_opc | order_id, opc_user_id | Prevent duplicate applications |
| agent_logs | idx_session_id | session_id | Conversation lookup |
| notifications | idx_read_at | read_at | Unread count query |

### 5.4 Data Retention Policy

| Table | Retention Period | Action |
|-------|------------------|--------|
| agent_logs | 90 days | Archive to cold storage |
| search_history | 30 days | Delete |
| notifications | 180 days | Soft delete |
| lesson_progress | Permanent | Keep for analytics |

---

## 6. API Design

### 6.1 API Standards

- **Base URL**: `https://api.opchub.com/api/v1`
- **Authentication**: JWT Bearer token in `Authorization` header
- **Content-Type**: `application/json`
- **Pagination**: `?page=1&limit=20` (default limit: 20, max: 100)
- **Error Format**:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input parameters",
    "details": [{"field": "email", "message": "Invalid email format"}]
  }
}
```

### 6.2 Auth Module (4 endpoints)

#### POST /auth/wechat-login
WeChat OAuth login using wx.login code.

**Request:**
```json
{
  "code": "wechat_oauth_code_from_wx_login",
  "user_info": {
    "nickName": "User Name",
    "avatarUrl": "https://...",
    "gender": 1
  }
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "expires_in": 3600,
  "user": {
    "user_id": 12345,
    "role": "learner",
    "name": "User Name",
    "avatar_url": "https://...",
    "is_new_user": true
  }
}
```

#### POST /auth/phone-login
Phone number login (for China users).

**Request:**
```json
{
  "phone": "13800138000",
  "verification_code": "123456"
}
```

**Response:** Same as wechat-login

#### POST /auth/logout
Invalidate current session.

**Response:** `204 No Content`

#### GET /auth/me
Get current user info.

**Response:**
```json
{
  "user_id": 12345,
  "role": "learner",
  "name": "User Name",
  "avatar_url": "https://...",
  "phone": "138****8000",
  "profile": {
    "experience_level": "intermediate",
    "skills": ["SEO", "Content Marketing"],
    "verified": false
  }
}
```

### 6.3 User Module (5 endpoints)

#### GET /users/{userId}/profile
Get user profile details.

**Response:**
```json
{
  "user_id": 12345,
  "name": "User Name",
  "avatar_url": "https://...",
  "bio": "Digital marketing specialist...",
  "skills": ["SEO", "SEM", "Content Strategy"],
  "experience_level": "advanced",
  "verified": true,
  "rating": 4.8,
  "total_orders": 15,
  "location": "Shanghai",
  "company_name": "Freelance",
  "hourly_rate": 150.00
}
```

#### PUT /users/{userId}/profile
Update user profile.

**Request:**
```json
{
  "bio": "Updated bio...",
  "skills": ["SEO", "SEM", "Social Media"],
  "location": "Beijing",
  "hourly_rate": 200.00
}
```

#### GET /users/{userId}/skills
Get user's skills with endorsements.

**Response:**
```json
{
  "skills": [
    {"name": "SEO", "level": "expert", "endorsed_count": 5},
    {"name": "Content Marketing", "level": "advanced", "endorsed_count": 3}
  ]
}
```

#### POST /users/{userId}/skills
Add or update skills.

**Request:**
```json
{
  "skills": [
    {"name": "SEO", "level": "expert"},
    {"name": "PPC", "level": "intermediate"}
  ]
}
```

#### PUT /users/{userId}/role
Switch user role (learner ↔ enterprise).

**Request:**
```json
{
  "role": "enterprise",
  "enterprise_info": {
    "company_name": "ABC Corp",
    "position": "Marketing Director"
  }
}
```

### 6.4 Assessment Module (6 endpoints)

#### GET /assessment/intro
Get assessment introduction and stages.

**Response:**
```json
{
  "title": "职业规划测评",
  "description": "通过5个维度评估您的职业定位...",
  "stages": [
    {"stage": 1, "title": "背景信息", "estimated_minutes": 2},
    {"stage": 2, "title": "技能评估", "estimated_minutes": 3},
    {"stage": 3, "title": "兴趣探索", "estimated_minutes": 2},
    {"stage": 4, "title": "目标设定", "estimated_minutes": 2},
    {"stage": 5, "title": "总结建议", "estimated_minutes": 1}
  ],
  "total_estimated_minutes": 10
}
```

#### POST /assessment/start
Start a new assessment session.

**Response:**
```json
{
  "session_id": "sess_abc123xyz",
  "stage": 1,
  "questions": [...]
}
```

#### POST /assessment/answer
Submit answers for current stage.

**Request:**
```json
{
  "session_id": "sess_abc123xyz",
  "stage": 1,
  "answers": {
    "current_role": "Marketing Assistant",
    "years_experience": 2,
    "education": "bachelor"
  }
}
```

**Response:**
```json
{
  "session_id": "sess_abc123xyz",
  "next_stage": 2,
  "questions": [...],
  "progress_percent": 20
}
```

#### GET /assessment/{sessionId}/progress
Get current assessment progress.

**Response:**
```json
{
  "session_id": "sess_abc123xyz",
  "current_stage": 3,
  "total_stages": 5,
  "progress_percent": 40,
  "status": "in_progress",
  "answers_so_far": {...}
}
```

#### POST /assessment/{sessionId}/complete
Complete assessment and generate report.

**Response:**
```json
{
  "assessment_id": 789,
  "status": "completed",
  "report": {
    "skill_radar": {
      "technical": 75,
      "creative": 80,
      "analytical": 70,
      "communication": 85,
      "leadership": 60
    },
    "positioning": "内容营销专家",
    "match_score": 82.5,
    "recommended_path": [...],
    "recommended_courses": [...]
  }
}
```

#### GET /assessment/{userId}/report
Get user's assessment report (latest).

**Response:** Same as complete response

### 6.5 Course Module (7 endpoints)

#### GET /courses
List courses with filtering.

**Query Parameters:**
- `page`, `limit`: Pagination
- `level`: beginner|intermediate|advanced|expert
- `category`: Category slug
- `search`: Full-text search
- `sort`: relevance|newest|price_asc|price_desc|rating

**Response:**
```json
{
  "data": [
    {
      "course_id": 101,
      "title": "SEO Fundamentals",
      "cover_image_url": "https://...",
      "price": 199.00,
      "original_price": 299.00,
      "level": "beginner",
      "duration_hours": 8.5,
      "rating": 4.7,
      "enrollment_count": 1250
    }
  ],
  "pagination": {"page": 1, "limit": 20, "total": 150}
}
```

#### GET /courses/{courseId}
Get course details.

**Response:**
```json
{
  "course_id": 101,
  "title": "SEO Fundamentals",
  "description": "Complete SEO course...",
  "instructor": {...},
  "price": 199.00,
  "level": "beginner",
  "duration_hours": 8.5,
  "modules": [
    {
      "module_number": 1,
      "title": "SEO Basics",
      "lessons": [
        {"lesson_id": 1001, "title": "What is SEO?", "duration_seconds": 480}
      ]
    }
  ],
  "is_enrolled": false
}
```

#### POST /enrollments
Enroll in a course.

**Request:**
```json
{
  "course_id": 101
}
```

**Response:**
```json
{
  "enrollment_id": 5001,
  "course_id": 101,
  "enrolled_at": "2026-04-04T10:30:00Z",
  "status": "active"
}
```

#### GET /users/{userId}/enrollments
Get user's enrolled courses.

**Response:**
```json
{
  "data": [
    {
      "enrollment_id": 5001,
      "course": {...},
      "progress_percent": 35.5,
      "status": "active",
      "last_accessed_at": "2026-04-03T15:20:00Z"
    }
  ]
}
```

#### GET /lessons/{lessonId}
Get lesson details with video URL.

**Response:**
```json
{
  "lesson_id": 1001,
  "title": "What is SEO?",
  "description": "...",
  "duration_seconds": 480,
  "video_url": "https://cdn.qiniu.com/...",
  "thumbnail_url": "https://...",
  "is_preview": true,
  "prev_lesson_id": null,
  "next_lesson_id": 1002,
  "progress": {
    "watched_seconds": 240,
    "completed": false
  }
}
```

#### POST /lesson-progress
Update lesson progress.

**Request:**
```json
{
  "lesson_id": 1001,
  "watched_seconds": 300,
  "completed": false
}
```

#### POST /lesson-notes
Save lesson notes.

**Request:**
```json
{
  "lesson_id": 1001,
  "notes": "Key points about SEO...",
  "bookmarks": [{"timestamp": 120, "note": "Important concept"}]
}
```

### 6.6 Order Module (6 endpoints)

#### GET /orders
List orders with filtering.

**Query Parameters:**
- `status`: open|matching|in_progress|...
- `category`: Category filter
- `budget_min`, `budget_max`: Budget range
- `skills`: Comma-separated skill requirements

**Response:**
```json
{
  "data": [
    {
      "order_id": 2001,
      "title": "Website SEO Optimization",
      "category": "SEO",
      "budget_range": "5000-10000",
      "timeline_days": 30,
      "skills_required": ["SEO", "Technical SEO"],
      "status": "open",
      "posted_at": "2026-04-01T10:00:00Z",
      "applications_count": 5
    }
  ],
  "pagination": {...}
}
```

#### GET /orders/{orderId}
Get order details.

**Response:**
```json
{
  "order_id": 2001,
  "title": "Website SEO Optimization",
  "description": "Detailed project description...",
  "enterprise": {...},
  "category": "SEO",
  "budget_min": 5000.00,
  "budget_max": 10000.00,
  "timeline_days": 30,
  "skills_required": ["SEO", "Technical SEO", "Content Strategy"],
  "deliverables": ["Audit report", "Implementation"],
  "status": "open",
  "posted_at": "2026-04-01T10:00:00Z",
  "deadline": "2026-05-01",
  "has_applied": false
}
```

#### POST /orders
Create new order (enterprise only).

**Request:**
```json
{
  "title": "Social Media Campaign",
  "description": "We need a comprehensive social media strategy...",
  "category": "Social Media",
  "budget_min": 8000.00,
  "budget_max": 15000.00,
  "timeline_days": 45,
  "skills_required": ["Social Media", "Content Creation", "Analytics"],
  "deliverables": ["Strategy doc", "30 posts", "Monthly reports"]
}
```

#### GET /users/{userId}/orders
Get user's orders (as enterprise or OPC).

**Response:**
```json
{
  "posted_orders": [...],
  "applied_orders": [...],
  "assigned_orders": [...]
}
```

#### PUT /orders/{orderId}
Update order (before applications).

**Request:** Partial order fields

#### POST /orders/{orderId}/apply
Apply for an order (OPC only).

**Request:**
```json
{
  "proposal_text": "I have 5 years experience in SEO...",
  "timeline_proposed": 25,
  "budget_proposed": 8000.00,
  "experience_refs": ["Project A", "Project B"],
  "portfolio_links": ["https://..."]
}
```

### 6.7 Assignment Module (5 endpoints)

#### GET /users/{userId}/applications
Get user's applications.

**Response:**
```json
{
  "data": [
    {
      "application_id": 3001,
      "order": {...},
      "proposal_text": "...",
      "status": "pending",
      "applied_at": "2026-04-02T14:00:00Z"
    }
  ]
}
```

#### GET /orders/{orderId}/applications
Get applications for an order (enterprise only).

#### POST /assignments
Create assignment from application.

**Request:**
```json
{
  "application_id": 3001,
  "agreed_budget": 8000.00,
  "agreed_timeline_days": 25,
  "milestones": [
    {"title": "Kickoff", "due_date": "2026-04-15", "sequence": 1},
    {"title": "Deliverable 1", "due_date": "2026-04-30", "sequence": 2}
  ]
}
```

#### GET /assignments/{assignmentId}
Get assignment details.

**Response:**
```json
{
  "assignment_id": 4001,
  "order": {...},
  "opc_user": {...},
  "status": "active",
  "agreed_budget": 8000.00,
  "start_date": "2026-04-10",
  "deadline_date": "2026-05-05",
  "milestones": [...],
  "progress_percent": 30
}
```

#### PUT /assignments/{assignmentId}/status
Update assignment status.

**Request:**
```json
{
  "status": "completed",
  "rating": 5,
  "review": "Excellent work!"
}
```

### 6.8 Milestone Module (4 endpoints)

#### GET /assignments/{assignmentId}/milestones
Get milestones for assignment.

**Response:**
```json
{
  "data": [
    {
      "milestone_id": 5001,
      "sequence_number": 1,
      "title": "Kickoff & Strategy",
      "due_date": "2026-04-15",
      "status": "approved",
      "approved_at": "2026-04-14T10:00:00Z"
    }
  ]
}
```

#### POST /milestones/{milestoneId}/submit
Submit milestone deliverable.

**Request:**
```json
{
  "submission_notes": "Completed the strategy document...",
  "attachments": [{"name": "strategy.pdf", "url": "https://..."}]
}
```

#### PUT /milestones/{milestoneId}/approve
Approve milestone (enterprise).

**Request:**
```json
{
  "feedback": "Great work! Moving to next phase."
}
```

#### POST /milestones/{milestoneId}/reject
Reject milestone with reason.

**Request:**
```json
{
  "rejection_reason": "Missing key sections on competitor analysis."
}
```

### 6.9 Agent Module (5 endpoints)

#### POST /agents/career/chat
Chat with Career Planning Agent.

**Request:**
```json
{
  "session_id": "sess_career_001",
  "message": "我想转行做数字营销",
  "context": {"current_stage": 1}
}
```

**Response:**
```json
{
  "session_id": "sess_career_001",
  "response": "很高兴帮您规划职业转型...",
  "suggestions": ["了解数字营销基础", "评估现有技能"],
  "next_stage": 2,
  "requires_action": false
}
```

#### POST /agents/demand/chat
Chat with Demand Guidance Agent.

**Request/Response:** Similar structure with demand-specific context

#### POST /agents/sales/chat
Chat with Sales Assistant Agent.

**Request:**
```json
{
  "session_id": "sess_sales_001",
  "message": "帮我推荐合适的订单",
  "context": {"user_skills": ["SEO", "Content"]}
}
```

**Response:**
```json
{
  "session_id": "sess_sales_001",
  "recommendations": [
    {
      "order_id": 2001,
      "match_score": 85,
      "reasoning": "您的SEO技能与该订单高度匹配..."
    }
  ]
}
```

#### POST /agents/pm/chat
Chat with PM Agent.

**Request:**
```json
{
  "session_id": "sess_pm_001",
  "order_id": 2001,
  "action": "get_candidates"
}
```

**Response:**
```json
{
  "candidates": [
    {
      "user_id": 12345,
      "rank": 1,
      "match_score": 92,
      "strengths": ["相关经验", "高评分"],
      "concerns": ["价格偏高"]
    }
  ]
}
```

#### GET /agents/logs
Get agent interaction logs (admin/ops).

**Query Parameters:**
- `agent_type`: Filter by agent
- `user_id`: Filter by user
- `status`: success|error|human_required

**Response:**
```json
{
  "data": [
    {
      "log_id": 9001,
      "agent_type": "career",
      "input_text": "...",
      "output_text": "...",
      "latency_ms": 2500,
      "status": "success",
      "created_at": "2026-04-04T10:00:00Z"
    }
  ]
}
```

### 6.10 Notification Module (3 endpoints)

#### GET /notifications
Get user notifications.

**Query Parameters:**
- `unread_only`: boolean
- `type`: Filter by type

**Response:**
```json
{
  "unread_count": 5,
  "data": [
    {
      "notification_id": 7001,
      "type": "order_match",
      "title": "新订单匹配",
      "message": "有一个SEO订单与您的技能匹配",
      "read_at": null,
      "created_at": "2026-04-04T09:00:00Z",
      "action_url": "/pages/order/detail?id=2001"
    }
  ]
}
```

#### POST /notifications/{id}/read
Mark notification as read.

#### POST /notifications/subscribe
Subscribe to push notifications.

**Request:**
```json
{
  "template_ids": ["order_match", "milestone"],
  "enabled": true
}
```

### 6.11 Discovery Module (2 endpoints)

#### GET /feed
Get mixed content feed for home page.

**Query Parameters:**
- `type`: all|courses|orders|articles
- `user_context`: personalized|trending

**Response:**
```json
{
  "data": [
    {
      "type": "course",
      "item": {...}
    },
    {
      "type": "order",
      "item": {...}
    }
  ],
  "has_more": true
}
```

#### GET /search
Global search across courses, orders, and OPCs.

**Query Parameters:**
- `q`: Search query
- `type`: course|order|opc|all

**Response:**
```json
{
  "courses": {"count": 10, "data": [...]},
  "orders": {"count": 5, "data": [...]},
  "opcs": {"count": 3, "data": [...]}
}
```

### 6.12 API Summary Table

| Module | Endpoint | Method | Description |
|--------|----------|--------|-------------|
| Auth | /auth/wechat-login | POST | WeChat OAuth login |
| Auth | /auth/phone-login | POST | Phone verification login |
| Auth | /auth/logout | POST | Logout user |
| Auth | /auth/me | GET | Get current user |
| User | /users/{id}/profile | GET/PUT | Get/update profile |
| User | /users/{id}/skills | GET/POST | Get/update skills |
| User | /users/{id}/role | PUT | Switch role |
| Assessment | /assessment/intro | GET | Assessment info |
| Assessment | /assessment/start | POST | Start assessment |
| Assessment | /assessment/answer | POST | Submit answers |
| Assessment | /assessment/{id}/progress | GET | Get progress |
| Assessment | /assessment/{id}/complete | POST | Complete assessment |
| Assessment | /assessment/{id}/report | GET | Get report |
| Course | /courses | GET | List courses |
| Course | /courses/{id} | GET | Course details |
| Course | /enrollments | POST | Enroll in course |
| Course | /users/{id}/enrollments | GET | User's courses |
| Course | /lessons/{id} | GET | Lesson details |
| Course | /lesson-progress | POST | Update progress |
| Course | /lesson-notes | POST | Save notes |
| Order | /orders | GET/POST | List/create orders |
| Order | /orders/{id} | GET/PUT | Get/update order |
| Order | /users/{id}/orders | GET | User's orders |
| Order | /orders/{id}/apply | POST | Apply for order |
| Assignment | /users/{id}/applications | GET | Get applications |
| Assignment | /orders/{id}/applications | GET | Order applications |
| Assignment | /assignments | POST | Create assignment |
| Assignment | /assignments/{id} | GET | Get assignment |
| Assignment | /assignments/{id}/status | PUT | Update status |
| Milestone | /assignments/{id}/milestones | GET | List milestones |
| Milestone | /milestones/{id}/submit | POST | Submit milestone |
| Milestone | /milestones/{id}/approve | PUT | Approve milestone |
| Milestone | /milestones/{id}/reject | POST | Reject milestone |
| Agent | /agents/career/chat | POST | Career agent chat |
| Agent | /agents/demand/chat | POST | Demand agent chat |
| Agent | /agents/sales/chat | POST | Sales agent chat |
| Agent | /agents/pm/chat | POST | PM agent chat |
| Agent | /agents/logs | GET | Agent logs |
| Notification | /notifications | GET | Get notifications |
| Notification | /notifications/{id}/read | POST | Mark as read |
| Notification | /notifications/subscribe | POST | Subscribe push |
| Discovery | /feed | GET | Home feed |
| Discovery | /search | GET | Global search |

---

## 7. AI Agent Implementation Plan

### 7.1 Agent Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                     AGENT ARCHITECTURE                               │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                         LangChain Framework                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │   Career    │  │   Demand    │  │   Sales     │  │     PM      │ │
│  │   Agent     │  │   Agent     │  │   Agent     │  │   Agent     │ │
│  │             │  │             │  │             │  │             │ │
│  │ • Assessment│  │ • Req Gather│  │ • Matching  │  │ • TOP3 Pick │ │
│  │ • Path Gen  │  │ • Spec Gen  │  │ • Recommend │  │ • Tracking  │ │
│  │ • Report    │  │ • Validation│  │ • Messaging │  │ • Review    │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘ │
│         │                │                │                │        │
│         └────────────────┴────────────────┴────────────────┘        │
│                              │                                       │
│                    ┌─────────┴─────────┐                             │
│                    │   Shared Tools    │                             │
│                    │ • MiniMax API     │                             │
│                    │ • Context Loader  │                             │
│                    │ • Memory Store    │                             │
│                    │ • Output Parser   │                             │
│                    └───────────────────┘                             │
└─────────────────────────────────────────────────────────────────────┘
```

### 7.2 Career Planning Agent (职业规划助手)

#### Purpose
Guides users through a 5-stage career assessment and generates personalized career reports with learning path recommendations.

#### Input/Output Specifications

**Input Schema:**
```json
{
  "session_id": "string",
  "user_id": "bigint",
  "current_stage": "integer (1-5)",
  "message": "string (user input)",
  "context": {
    "previous_answers": "object",
    "assessment_history": "array"
  }
}
```

**Output Schema:**
```json
{
  "session_id": "string",
  "response": "string (natural language)",
  "next_stage": "integer | null",
  "suggestions": ["array of quick reply options"],
  "requires_action": "boolean",
  "structured_data": {
    "stage_completed": "boolean",
    "extracted_answers": "object"
  }
}
```

**Final Report Output:**
```json
{
  "skill_radar": {
    "technical": 75,
    "creative": 80,
    "analytical": 70,
    "communication": 85,
    "leadership": 60
  },
  "positioning": "内容营销专家",
  "positioning_description": "您适合从事内容策划与创作...",
  "match_score": 82.5,
  "recommended_path": [
    {"stage": 1, "title": "基础技能", "courses": [...]},
    {"stage": 2, "title": "进阶实践", "courses": [...]},
    {"stage": 3, "title": "专业认证", "courses": [...]}
  ],
  "recommended_courses": [
    {"course_id": 101, "reason": "补充SEO基础"},
    {"course_id": 205, "reason": "提升内容策略能力"}
  ],
  "career_options": [
    {"role": "内容营销经理", "match": 90, "salary_range": "15-25K"},
    {"role": "SEO专家", "match": 85, "salary_range": "12-20K"}
  ]
}
```

#### Prompt Template Outline

**System Prompt:**
```
你是OPC Hub的职业规划助手，帮助用户完成职业测评并获得个性化的职业发展建议。

你的职责：
1. 引导用户完成5个阶段的评估：背景→技能→兴趣→目标→总结
2. 根据用户回答生成技能雷达图（5个维度）
3. 提供职业定位建议和学习路径推荐
4. 推荐相关课程以填补技能差距

规则：
- 每次只问1-2个问题，保持对话流畅
- 提供快速回复选项（chips）方便用户选择
- 如果用户回答模糊，请礼貌地请求澄清
- 最终报告必须包含具体可执行的建议
- 所有输出必须是有效的JSON格式

当前阶段：{current_stage}/5
用户背景：{user_context}
```

**User Prompt Structure:**
```
用户输入：{message}

历史对话：
{conversation_history}

已收集信息：
{extracted_answers}

请生成回复，包含：
1. 对用户的回应（自然语言）
2. 下一阶段问题或总结
3. 结构化数据（用于存储）
```

#### 5-Stage Assessment Flow

```
Stage 1: 背景信息 (Background)
├── Current role/job title
├── Years of experience
├── Education background
└── Industry sector

Stage 2: 技能评估 (Skills)
├── Self-rated technical skills
├── Tools proficiency
├── Soft skills inventory
└── Certification status

Stage 3: 兴趣探索 (Interests)
├── Preferred work style
├── Content vs. data preference
├── Team vs. independent work
└── Learning preferences

Stage 4: 目标设定 (Goals)
├── Short-term career goal (6-12 months)
├── Long-term aspiration (3-5 years)
├── Desired salary range
└── Willingness to learn new skills

Stage 5: 总结建议 (Summary)
├── Skill radar generation
├── Career positioning
├── Learning path recommendation
└── Course recommendations
```

#### Cost Estimate
- **Per assessment**: ~$0.05-0.15 USD (depending on conversation length)
- **Assumptions**: Average 15-20 turns, MiniMax API pricing
- **Monthly budget** (1000 assessments): ~$50-150

#### Fallback Strategy
- If LLM fails: Queue for human assessment review
- If JSON parsing fails: Retry with simplified prompt
- If assessment incomplete after 30 min: Offer to save progress

### 7.3 Demand Guidance Agent (需求引导助手)

#### Purpose
Conducts multi-turn conversational requirement gathering to transform vague enterprise needs into structured, actionable order specifications.

#### Multi-Turn Dialogue Flow

```
Turn 1: Category Selection
Bot: "您好！我来帮您发布项目需求。首先，请选择项目类型："
Options: ["SEO优化", "社交媒体", "内容营销", "广告投放", "数据分析"]

Turn 2: Project Description
Bot: "请简要描述您的项目需求，包括：
- 当前面临的挑战
- 期望达成的目标
- 目标受众"

Turn 3: Budget Discussion
Bot: "您的预算范围是？"
Options: ["5K以下", "5K-10K", "10K-20K", "20K-50K", "50K以上", "需要建议"]

Turn 4: Timeline
Bot: "期望的项目周期？"
Options: ["1周内", "2-4周", "1-2个月", "3-6个月", "灵活"]

Turn 5: Skills Required
Bot: "您认为项目需要哪些关键技能？"
Options: ["SEO技术", "内容创作", "数据分析", "社媒运营", "广告投放"]

Turn 6: Confirmation
Bot: "根据我们的对话，我为您整理了以下需求：{summary}
请确认或修改："
```

#### Output: Structured Demand JSON

```json
{
  "structured_demand": {
    "title": "Generated title based on description",
    "category": "SEO",
    "subcategory": "Technical SEO",
    "description": "Full project description...",
    "budget": {
      "type": "range",
      "min": 5000,
      "max": 10000,
      "currency": "CNY"
    },
    "timeline_days": 30,
    "skills_required": ["SEO", "Technical SEO", "Content Strategy"],
    "deliverables": [
      "SEO audit report",
      "Technical recommendations",
      "Implementation support"
    ],
    "complexity": "medium",
    "suggested_milestones": [
      {"title": "Audit & Analysis", "duration_days": 7},
      {"title": "Strategy Document", "duration_days": 14},
      {"title": "Implementation", "duration_days": 9}
    ]
  },
  "confidence_score": 0.92,
  "missing_info": [],
  "suggestions": ["Consider adding KPI targets"]
}
```

#### Cost Estimate
- **Per submission**: ~$0.03-0.10 USD
- **Average turns**: 6-8
- **Monthly budget** (500 submissions): ~$15-50

### 7.4 Sales Assistant Agent (销售助手)

#### Purpose
Recommends matching orders to OPCs based on skills, experience, and preferences; generates personalized application messaging.

#### Matching Algorithm

```python
def calculate_match_score(opc_profile, order):
    scores = {
        'skill_match': calculate_skill_overlap(
            opc_profile.skills, 
            order.skills_required
        ),  # 0-100
        'experience_alignment': compare_experience_level(
            opc_profile.experience_level,
            order.complexity
        ),  # 0-100
        'budget_fit': calculate_budget_fit(
            opc_profile.hourly_rate,
            order.budget_range
        ),  # 0-100
        'rating_bonus': min(opc_profile.rating * 10, 20),  # 0-20 bonus
        'availability': 100 if opc_profile.availability == 'full_time' else 70
    }
    
    weights = {
        'skill_match': 0.35,
        'experience_alignment': 0.25,
        'budget_fit': 0.20,
        'rating_bonus': 0.10,
        'availability': 0.10
    }
    
    return sum(scores[k] * weights[k] for k in scores)
```

#### Business Rules

| Rule | Description |
|------|-------------|
| Min Skill Match | 60% required for recommendation |
| Max Active Orders | OPC can have max 2 active assignments |
| Budget Range | OPC rate must be within order budget ±20% |
| Verified Priority | Verified OPCs get +10% match bonus |

#### Output Format

```json
{
  "recommendations": [
    {
      "order_id": 2001,
      "match_score": 87,
      "match_breakdown": {
        "skill_match": 90,
        "experience_alignment": 85,
        "budget_fit": 80,
        "rating_bonus": 15,
        "availability": 100
      },
      "reasoning": "您的SEO技能与该订单高度匹配，且您的经验水平符合项目要求。",
      "suggested_proposal": "我有3年SEO优化经验，曾帮助类似企业提升自然流量50%...",
      "priority": "high"
    }
  ],
  "total_matches": 5,
  "filters_applied": ["skill_match > 60", "budget_compatible"]
}
```

#### MVP Approach
- **Primary**: Rule-based matching with scoring algorithm
- **Enhancement**: LLM for personalized messaging generation
- **Fallback**: Simple keyword matching if LLM unavailable

#### Cost Estimate
- **Rule-based matching**: $0 (no LLM)
- **With LLM messaging**: ~$0.01-0.02 per recommendation

### 7.5 PM Agent (项目经理助手)

#### Purpose
Recommends TOP3 candidates for enterprise orders and provides milestone tracking with review recommendations.

#### Multi-Factor Scoring for Candidate Ranking

```python
def rank_candidates(order, applications):
    for app in applications:
        scores = {
            'proposal_quality': llm_score_proposal(
                app.proposal_text, 
                order.description
            ),  # 0-100, LLM-evaluated
            'skill_match': calculate_skill_match(
                app.opc.skills, 
                order.skills_required
            ),  # 0-100
            'price_alignment': calculate_price_fit(
                app.budget_proposed,
                order.budget_range
            ),  # 0-100
            'reliability': calculate_reliability_score(
                app.opc.completed_orders,
                app.opc.rating,
                app.opc.total_orders
            ),  # 0-100
            'timeline_fit': calculate_timeline_fit(
                app.timeline_proposed,
                order.timeline_days
            )  # 0-100
        }
        
        weights = {
            'proposal_quality': 0.30,
            'skill_match': 0.25,
            'price_alignment': 0.20,
            'reliability': 0.15,
            'timeline_fit': 0.10
        }
        
        app.total_score = sum(scores[k] * weights[k] for k in scores)
    
    return sorted(applications, key=lambda x: x.total_score, reverse=True)[:3]
```

#### Output: Candidate Ranking JSON

```json
{
  "candidates": [
    {
      "rank": 1,
      "application_id": 3001,
      "user_id": 12345,
      "name": "张明",
      "total_score": 91,
      "score_breakdown": {
        "proposal_quality": 95,
        "skill_match": 90,
        "price_alignment": 85,
        "reliability": 92,
        "timeline_fit": 95
      },
      "strengths": [
        "提案质量优秀，思路清晰",
        "相关技能匹配度高",
        "历史交付可靠"
      ],
      "concerns": [
        "报价略高于预算中位数"
      ],
      "suggested_interview_questions": [
        "请详细说明您的SEO方法论",
        "如何处理项目中的突发需求变更？"
      ]
    }
  ],
  "recommendation_summary": "建议优先考虑排名第1的候选人，其综合评分最高..."
}
```

#### Milestone Tracking & Review

```json
{
  "milestone_review": {
    "milestone_id": 5001,
    "status": "submitted",
    "completeness_check": {
      "score": 85,
      "missing_items": ["竞品分析部分较简略"]
    },
    "quality_assessment": {
      "clarity": 90,
      "depth": 80,
      "actionability": 85
    },
    "recommendation": "approve_with_feedback",
    "suggested_feedback": "整体质量良好，建议补充更详细的竞品分析...",
    "risk_flags": []
  }
}
```

#### Cost Estimate
- **Per candidate ranking** (3 candidates): ~$0.05-0.08
- **Per milestone review**: ~$0.02-0.04
- **Monthly budget** (200 rankings + 500 reviews): ~$20-40

### 7.6 Context Bus Implementation

The Context Bus enables agents to share data through the database layer:

#### Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CONTEXT BUS FLOW                             │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────┐     1. Assessment Results      ┌─────────────────┐
│  Career Agent   │───────────────────────────────>│  user_profiles  │
│                 │    assessment_results (JSON)   │                 │
└─────────────────┘    skills (JSON)               │  • skills       │
                                                   │  • experience   │
                                                   │  • positioning  │
                                                   └────────┬────────┘
                                                            │
                   ┌────────────────────────────────────────┘
                   │ 2. Profile Data Consumption
                   ▼
┌─────────────────┐     3. Match Recommendations     ┌─────────────────┐
│  Sales Agent    │<────────────────────────────────│  agent_logs     │
│                 │    (with match scores)           │                 │
└─────────────────┘                                    └─────────────────┘
       │
       │ 4. Order-OPC Matching Context
       ▼
┌─────────────────┐     5. Assignment Creation       ┌─────────────────┐
│    PM Agent     │───────────────────────────────>│  assignments    │
│                 │    + milestones                  │                 │
└─────────────────┘                                    └─────────────────┘
       ▲
       │ 6. Structured Demand
       │
┌─────────────────┐
│  Demand Agent   │
└─────────────────┘
```

#### Context Sharing Schema

**Career Agent → User Profile:**
```sql
UPDATE user_profiles 
SET 
  skills = '{"SEO": 85, "Content": 80, ...}',
  experience_level = 'advanced',
  assessment_results = '{"skill_radar": {...}, "positioning": "..."}',
  recommended_path = '[{"stage": 1, ...}]'
WHERE user_id = ?;
```

**Sales/PM Agent ← User Profile:**
```sql
SELECT skills, experience_level, rating, total_orders, hourly_rate
FROM user_profiles
WHERE user_id = ?;
```

**Demand Agent → Orders:**
```sql
INSERT INTO orders (
  enterprise_id, title, description, category,
  budget_min, budget_max, timeline_days, skills_required
) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
```

**PM Agent → Assignments:**
```sql
INSERT INTO assignments (
  order_id, opc_user_id, enterprise_id, 
  agreed_budget, agreed_timeline_days, status
) VALUES (?, ?, ?, ?, ?, 'pending_start');
```

### 7.7 Agent Cost Summary

| Agent | Per-Use Cost | Monthly Volume | Monthly Budget |
|-------|--------------|----------------|----------------|
| Career | $0.05-0.15 | 1000 | $50-150 |
| Demand | $0.03-0.10 | 500 | $15-50 |
| Sales | $0.00-0.02 | 2000 | $0-40 |
| PM | $0.05-0.12 | 700 | $35-85 |
| **Total** | - | - | **$100-325** |

---

## 8. Frontend Page Breakdown

### 8.1 Page Inventory

| Page ID | Page Name | Wireframe Ref | Complexity | Sprint |
|---------|-----------|---------------|------------|--------|
| A1 | Login | A1 | Simple | 1 |
| A2 | Role Selection | A2 | Simple | 1 |
| B1 | Home Feed | B1 | Complex | 2 |
| B2 | Search | B2 | Medium | 4 |
| C1 | Learning Hub | C1 | Medium | 2 |
| C2 | Assessment Entry | C2 | Simple | 1 |
| C3 | Assessment Chat | C3 | Complex | 1 |
| C4 | Career Report | C4 | Medium | 2 |
| C5 | My Courses | C5 | Medium | 2 |
| C6 | Course Detail | C6 | Medium | 2 |
| C7 | Video Player | C7 | Complex | 2 |
| D1 | Order Hall | D1 | Complex | 3 |
| D2 | Order Detail | D2 | Medium | 3 |
| D3 | My Orders | D3 | Medium | 3 |
| D4 | Order Progress | D4 | Complex | 3 |
| E1 | AI Hub | E1 | Medium | 1 |
| E2 | AI Chat | E2 | Complex | 4 |
| E3 | Message Center | E3 | Medium | 4 |
| F1 | Profile | F1 | Medium | 4 |
| F2 | Settings | F2 | Simple | 4 |
| G1 | Demand Submission | G1 | Complex | 3 |
| G2 | Enterprise Mgmt | G2 | Medium | 3 |
| H1 | Order Application | H1 | Medium | 3 |

### 8.2 Detailed Page Specifications

#### Sprint 1: Foundation + Career Agent (Week 1-2)

| Page | Complexity | Layout Pattern | Key Components | API Dependencies | Notes |
|------|-----------|----------------|----------------|------------------|-------|
| **A1 - Login** | Simple | Centered | Logo, WeChat login button, phone login option | POST /auth/wechat-login, POST /auth/phone-login | Use wx.login for code |
| **A2 - Role Selection** | Simple | Centered cards | Role cards (Learner/Enterprise), selection animation | PUT /users/{id}/role | Store role preference |
| **C2 - Assessment Entry** | Simple | Hero + CTA | Illustration, intro text, start button, stage preview | GET /assessment/intro | Pre-load stage info |
| **C3 - Assessment Chat** | Complex | Chat interface | Chat bubbles, quick-reply chips, typing indicator, progress bar | POST /agents/career/chat, POST /assessment/answer | WebSocket-like polling |
| **E1 - AI Hub** | Medium | Grid dashboard | Agent cards, recent chats, quick actions | GET /agents/logs | Entry point for all agents |

#### Sprint 2: Learning Module + Home (Week 3-4)

| Page | Complexity | Layout Pattern | Key Components | API Dependencies | Notes |
|------|-----------|----------------|----------------|------------------|-------|
| **B1 - Home Feed** | Complex | Waterfall masonry | Mixed content cards, pull-to-refresh, infinite scroll, category tabs | GET /feed, GET /courses, GET /orders | Virtual scrolling for performance |
| **C1 - Learning Hub** | Medium | Tab navigation | In-progress courses, recommended, categories | GET /users/{id}/enrollments, GET /courses | Cache course data |
| **C4 - Career Report** | Medium | Dashboard | Skill radar chart, positioning card, learning path timeline | GET /assessment/{id}/report | Use chart library |
| **C5 - My Courses** | Medium | List + grid | Course cards with progress bars, continue learning CTA | GET /users/{id}/enrollments | Sort by last accessed |
| **C6 - Course Detail** | Medium | Hero + content | Cover image, syllabus accordion, enrollment CTA, reviews | GET /courses/{id}, POST /enrollments | Preview lesson support |
| **C7 - Video Player** | Complex | Full-screen video | Custom controls, progress sync, notes overlay, next/prev navigation | GET /lessons/{id}, POST /lesson-progress | Handle background audio |

#### Sprint 3: Order System + Enterprise (Week 5-6)

| Page | Complexity | Layout Pattern | Key Components | API Dependencies | Notes |
|------|-----------|----------------|----------------|------------------|-------|
| **D1 - Order Hall** | Complex | Filter + list | Search bar, filter drawer, order cards, sort options | GET /orders | Real-time count updates |
| **D2 - Order Detail** | Medium | Header + content | Order info, skills tags, budget/timeline, apply CTA | GET /orders/{id}, POST /orders/{id}/apply | Show application status |
| **D3 - My Orders** | Medium | Tab navigation | Posted orders (enterprise), applied orders (OPC), assigned orders | GET /users/{id}/orders | Role-based views |
| **D4 - Order Progress** | Complex | Timeline + chat | Milestone tracker, deliverable upload, status updates, chat | GET /assignments/{id}, POST /milestones/{id}/submit | File upload support |
| **G1 - Demand Submission** | Complex | Multi-step form | Chat interface for demand gathering, preview, submit | POST /agents/demand/chat, POST /orders | Progressive disclosure |
| **G2 - Enterprise Mgmt** | Medium | Dashboard | Order stats, active orders, candidate reviews | GET /users/{id}/orders, GET /orders/{id}/applications | Admin-like interface |
| **H1 - Order Application** | Medium | Form | Proposal text, timeline/budget input, portfolio links | POST /orders/{id}/apply | Rich text editor |

#### Sprint 4: Polish + Integration + QA (Week 7-8)

| Page | Complexity | Layout Pattern | Key Components | API Dependencies | Notes |
|------|-----------|----------------|----------------|------------------|-------|
| **E2 - AI Chat** | Complex | Chat interface | Agent selector, conversation history, context-aware suggestions | POST /agents/{type}/chat | Unified chat interface |
| **E3 - Message Center** | Medium | Inbox list | Notification list, read/unread status, action deep-links | GET /notifications, POST /notifications/{id}/read | Badge count sync |
| **B2 - Search** | Medium | Search + results | Search bar, filter chips, results tabs (courses/orders/OPCs) | GET /search | Search history |
| **F1 - Profile** | Medium | Profile header + sections | Avatar, stats, skills tags, portfolio, edit button | GET /users/{id}/profile, PUT /users/{id}/profile | Role-specific sections |
| **F2 - Settings** | Simple | Settings list | Notifications, privacy, about, logout | POST /notifications/subscribe | WeChat settings integration |

### 8.3 Complexity Definitions

| Level | Description | Est. Days | Examples |
|-------|-------------|-----------|----------|
| **Simple** | Static content, basic interactions | 1-2 days | Login, Settings, Role Selection |
| **Medium** | Dynamic data, standard CRUD | 2-4 days | Course Detail, Profile, Order List |
| **Complex** | Real-time, custom UI, complex state | 4-6 days | Chat interfaces, Video Player, Waterfall Feed |

### 8.4 Layout Patterns

```
┌─────────────────────────────────────────────────────────────────────┐
│                        LAYOUT PATTERNS                               │
└─────────────────────────────────────────────────────────────────────┘

Centered (Simple pages)
┌─────────────────┐
│                 │
│     [Logo]      │
│                 │
│   [Content]     │
│                 │
│   [CTA Button]  │
│                 │
└─────────────────┘

Tab Navigation (Multi-section)
┌─────────────────┐
│ [Tab1] [Tab2]   │
├─────────────────┤
│                 │
│   [Content]     │
│   [Content]     │
│                 │
└─────────────────┘

Waterfall Masonry (Home Feed)
┌─────────────────┐
│ [Card] [Card]   │
│ [Card]          │
│ [Card] [Card]   │
│      [Card]     │
└─────────────────┘

Chat Interface
┌─────────────────┐
│    [Header]     │
├─────────────────┤
│  [Bot Bubble]   │
│    [User]       │
│  [Bot Bubble]   │
│                 │
│ [Quick Replies] │
├─────────────────┤
│ [Input] [Send]  │
└─────────────────┘

Hero + Content (Course/Order Detail)
┌─────────────────┐
│   [Hero Image]  │
│   [Title]       │
│   [Meta]        │
├─────────────────┤
│   [Content]     │
│   [Content]     │
│                 │
│ [Sticky CTA]    │
└─────────────────┘
```

---

## 9. Sprint Plan (8-Week Breakdown)

### 9.1 Sprint 1: Foundation + Career Agent (Week 1-2)

#### Week 1

| Role | Tasks | Deliverables |
|------|-------|--------------|
| **Backend** | Project scaffolding (FastAPI + MySQL + Alembic), auth endpoints, user model, JWT implementation | API server running locally, auth endpoints tested |
| **Frontend** | Mini-program project setup, design token WXSS, tab bar config, login page (A1), role selection (A2) | Project structure, 2 screens functional |
| **AI** | Career Agent prompt design, assessment flow implementation, MiniMax API integration | Agent responding to test inputs |
| **Ops** | Development environment setup, CI pipeline configuration, database provisioning | Dev env ready, CI passing |

#### Week 2

| Role | Tasks | Deliverables |
|------|-------|--------------|
| **Backend** | Assessment endpoints, course model + endpoints, agent chat endpoints | Assessment API complete |
| **Frontend** | Assessment entry (C2), assessment chat UI (C3), AI hub (E1), chat bubble component | 3 screens + shared components |
| **AI** | Career Agent testing, report generation, edge case handling | Agent quality validated |
| **Ops** | Test data seeding (courses, skill database), API documentation | Seed data ready, docs published |

**Sprint 1 Deliverable:** User can login → take assessment → receive career report

---

### 9.2 Sprint 2: Learning Module + Home (Week 3-4)

#### Week 3

| Role | Tasks | Deliverables |
|------|-------|--------------|
| **Backend** | Enrollment endpoints, lesson progress tracking, video URL handling | Learning APIs complete |
| **Frontend** | Learning hub (C1), career report (C4), my courses (C5), progress components | Learning screens functional |
| **AI** | Demand Guidance Agent prompt design, multi-turn dialogue flow | Demand agent prototype |
| **Ops** | Course content preparation (30-50 courses), video hosting setup | Content pipeline ready |

#### Week 4

| Role | Tasks | Deliverables |
|------|-------|--------------|
| **Backend** | Feed API (mixed content), search API, Demand Agent endpoints | Discovery APIs complete |
| **Frontend** | Course detail (C6), video player (C7), home feed waterfall (B1), card components | Complex screens done |
| **AI** | Demand Agent testing, validation rules | Agent production-ready |
| **Ops** | Content review, course video upload to CDN, performance baseline | CDN configured |

**Sprint 2 Deliverable:** User can browse feed → view courses → watch videos → track progress

---

### 9.3 Sprint 3: Order System + Enterprise (Week 5-6)

#### Week 5

| Role | Tasks | Deliverables |
|------|-------|--------------|
| **Backend** | Order CRUD, application endpoints, assignment model, file upload | Order system APIs |
| **Frontend** | Order hall (D1), order detail (D2), order application (H1), filter components | Order browsing functional |
| **AI** | Sales Agent matching logic, PM Agent matching algorithm, scoring functions | Matching algorithms ready |
| **Ops** | Enterprise test accounts, sample orders, file storage configuration | Test environment ready |

#### Week 6

| Role | Tasks | Deliverables |
|------|-------|--------------|
| **Backend** | Milestone endpoints, notification system, PM Agent matching integration | Full order lifecycle API |
| **Frontend** | My orders (D3), order progress (D4), demand submission (G1), enterprise mgmt (G2) | Enterprise flows complete |
| **AI** | PM Agent testing, Sales Agent recommendation tuning, candidate ranking | Agents integrated |
| **Ops** | End-to-end order flow testing, notification delivery testing | Integration tests passing |

**Sprint 3 Deliverable:** Full order lifecycle: post demand → match OPC → assign → deliver → complete

---

### 9.4 Sprint 4: Polish + Integration + QA (Week 7-8)

#### Week 7

| Role | Tasks | Deliverables |
|------|-------|--------------|
| **Backend** | Agent chat endpoints refinement, notification optimization, admin panel, performance tuning | Backend polish complete |
| **Frontend** | AI chat interface (E2), message center (E3), profile (F1), settings (F2), search (B2) | All screens complete |
| **AI** | All agent optimization, edge case handling, prompt refinement | Agent quality optimized |
| **Ops** | Integration testing, load testing, monitoring setup | Testing complete |

#### Week 8

| Role | Tasks | Deliverables |
|------|-------|--------------|
| **Backend** | Bug fixes, security review, final optimization | Backend stable |
| **Frontend** | Bug fixes, performance optimization, WeChat compliance | Frontend stable |
| **AI** | Final agent tuning, fallback testing | AI stable |
| **Ops** | Full regression testing, WeChat mini-program submission, documentation | Launch ready |

**Sprint 4 Deliverables:**
- Production-ready mini-program submitted for WeChat approval
- Deployment guide complete
- Ops manual ready
- Pre-launch checklist executed

---

### 9.5 Sprint Timeline Visualization

```
Week:  1      2      3      4      5      6      7      8
      ├──────┼──────┼──────┼──────┼──────┼──────┼──────┤
      │ SPRINT 1 │ SPRINT 2 │ SPRINT 3 │ SPRINT 4 │
      │ Foundation│ Learning │  Orders  │  Polish  │
      │ + Career │  + Home  │+Enterprise│   + QA   │
      ├──────┼──────┼──────┼──────┼──────┼──────┼──────┤
Backend ████████ ████████ ████████ ████████
Frontend ████████ ████████ ████████ ████████
AI       ████████ ████████ ████████ ████
Ops      ████     ████     ████     ████████
QA              ████     ████     ████████████
```

---

## 10. Component Development Priority

### 10.1 Component Priority List

| Priority | Component | Sprint | Purpose |
|----------|-----------|--------|---------|
| 1 | Design tokens (WXSS variables) | 1 Day 1 | Color, typography, spacing system |
| 2 | Navigation bar component | 1 | Custom header with back, title, actions |
| 3 | Button component | 1 | 4 variants (primary, secondary, ghost, danger), 3 sizes |
| 4 | Input field component | 1 | Text input with validation states |
| 5 | Tab bar configuration | 1 | Bottom navigation for main sections |
| 6 | Chat bubble component | 1 | User/bot message bubbles |
| 7 | Quick-reply chip component | 1 | Tappable suggestion chips |
| 8 | Step indicator | 1 | Progress steps for assessment |
| 9 | Card components (order, course, OPC) | 2 | Reusable content cards |
| 10 | Waterfall masonry layout | 2 | Pinterest-style feed layout |
| 11 | Progress bar (linear + circular) | 2 | Course progress, milestone tracking |
| 12 | Tag/badge component | 2 | Skill tags, status badges |
| 13 | List item component | 2 | Standard list rows with actions |
| 14 | Modal/bottom sheet | 3 | Overlays for confirmations, filters |
| 15 | Empty state component | 3 | Friendly empty states |
| 16 | Skeleton loading screens | 3 | Loading placeholders |
| 17 | File upload component | 3 | Milestone deliverable upload |
| 18 | Stat card component | 4 | Dashboard statistics |

### 10.2 Component Specifications

#### Button Component

```wxml
<!-- Usage -->
<custom-button 
  type="primary" 
  size="large"
  disabled="{{false}}"
  loading="{{false}}"
  bind:tap="onSubmit"
>
  提交
</custom-button>
```

**Variants:**
- `primary`: Brand color, main actions
- `secondary`: Outlined, alternative actions
- `ghost`: Transparent, subtle actions
- `danger`: Red, destructive actions

**Sizes:**
- `small`: Height 32px, padding 12px
- `medium`: Height 44px, padding 16px (default)
- `large`: Height 52px, padding 24px

#### Chat Bubble Component

```wxml
<chat-bubble
  type="bot"
  content="很高兴为您服务！"
  timestamp="10:30"
  avatar="{{botAvatar}}"
  showAvatar="{{true}}"
/>
```

**Features:**
- User/bot variants with different colors
- Optional avatar display
- Timestamp
- Multi-line text support
- Link parsing

---

## 11. Testing Strategy

### 11.1 Unit Testing

#### Backend Unit Testing

| Component | Framework | Coverage Target | Priority |
|-----------|-----------|-----------------|----------|
| API Endpoints | pytest + pytest-asyncio | 80%+ | High |
| Data Models | pytest | 70%+ | Medium |
| Agent Logic | pytest + mocks | 60%+ | Medium |
| Utility Functions | pytest | 90%+ | High |

**Example Test:**
```python
# tests/test_auth.py
import pytest
from fastapi.testclient import TestClient

@pytest.mark.asyncio
async def test_wechat_login_success(client: TestClient):
    response = await client.post("/api/v1/auth/wechat-login", json={
        "code": "test_code",
        "user_info": {"nickName": "Test User"}
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["user"]["is_new_user"] == True

@pytest.mark.asyncio
async def test_wechat_login_invalid_code(client: TestClient):
    response = await client.post("/api/v1/auth/wechat-login", json={
        "code": "invalid_code"
    })
    assert response.status_code == 401
```

#### Frontend Component Testing

For MVP, focus on integration testing rather than component unit tests. Key areas:
- Form validation logic
- Data transformation functions
- Utility helpers

### 11.2 Integration Testing

#### End-to-End User Journeys

**Journey 1: Learner Flow**
```
Login → Assessment → Career Report → Enroll Course → Watch Video → Complete Lesson
```

**Journey 2: Enterprise Flow**
```
Login → Submit Demand → Review Candidates → Assign OPC → Track Progress
```

**Journey 3: OPC Flow**
```
Login → Browse Orders → Apply → Get Assigned → Submit Deliverable → Complete
```

#### API Integration Tests

```python
# tests/integration/test_course_flow.py
@pytest.mark.asyncio
async def test_complete_course_enrollment_flow(client):
    # 1. Login
    auth = await login_test_user(client, role="learner")
    
    # 2. Get courses
    courses = await client.get("/api/v1/courses", headers=auth)
    course_id = courses.json()["data"][0]["course_id"]
    
    # 3. Enroll
    enrollment = await client.post("/api/v1/enrollments", 
        json={"course_id": course_id}, headers=auth)
    assert enrollment.status_code == 201
    
    # 4. Get lesson
    lessons = await client.get(f"/api/v1/courses/{course_id}", headers=auth)
    lesson_id = lessons.json()["modules"][0]["lessons"][0]["lesson_id"]
    
    # 5. Update progress
    progress = await client.post("/api/v1/lesson-progress",
        json={"lesson_id": lesson_id, "watched_seconds": 300, "completed": True},
        headers=auth)
    assert progress.status_code == 200
```

### 11.3 Agent Quality Testing

#### Career Agent Testing

| Test Case | Input | Expected Output |
|-----------|-------|-----------------|
| Fresh graduate | "我刚毕业，想学数字营销" | Entry-level path, beginner courses |
| Career switcher | "做了5年销售，想转行" | Transferable skills analysis |
| Expert upgrade | "我是初级SEO，想进阶" | Advanced course recommendations |
| Vague input | "我不知道该学什么" | Clarifying questions |
| Invalid response | Nonsense input | Graceful error handling |

**Test Matrix:** 20 diverse user profiles

#### Demand Agent Testing

| Scenario | Description |
|----------|-------------|
| Clear requirements | User provides detailed project info |
| Vague requirements | User says "我需要营销帮助" |
| Budget negotiation | User asks for pricing guidance |
| Timeline pressure | User needs urgent delivery |
| Complex multi-service | User needs multiple services |

**Test Matrix:** 15 different project types

#### PM Agent Testing

| Scenario | Candidates | Expected Ranking |
|----------|------------|------------------|
| Clear winner | 1 excellent, 2 average | Rank 1 first |
| Close competition | 3 similar candidates | Clear differentiation |
| Budget mismatch | High skill, high price | Flag concern |
| New OPC | No history, good proposal | Evaluate potential |

**Test Matrix:** 10 matching scenarios

#### Sales Agent Testing

| OPC Profile | Orders | Expected Recommendations |
|-------------|--------|-------------------------|
| SEO expert | 5 SEO orders, 3 others | Prioritize SEO orders |
| Beginner | Mixed difficulty | Filter to beginner-friendly |
| High rate | Budget orders | Flag budget mismatch |

**Test Matrix:** 10 OPC profiles × 5 orders = 50 combinations

### 11.4 Performance Testing

#### API Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| p50 Response Time | ≤ 100ms | Non-AI endpoints |
| p95 Response Time | ≤ 200ms | Non-AI endpoints |
| p99 Response Time | ≤ 500ms | Non-AI endpoints |
| AI Agent Response | ≤ 5s | LLM-dependent |
| Error Rate | < 0.1% | All endpoints |

#### Load Testing Scenarios

```python
# locustfile.py
from locust import HttpUser, task, between

class OPCUser(HttpUser):
    wait_time = between(1, 5)
    
    @task(3)
    def browse_feed(self):
        self.client.get("/api/v1/feed")
    
    @task(2)
    def view_course(self):
        self.client.get("/api/v1/courses/1")
    
    @task(1)
    def search(self):
        self.client.get("/api/v1/search?q=seo")
```

**Load Test Targets:**
- 50 concurrent users (MVP target)
- 100 RPS sustained
- Spike test: 200 users for 5 minutes

#### Frontend Performance

| Metric | Target | Notes |
|--------|--------|-------|
| First Paint | < 1s | Initial render |
| Interactive | < 3s | Full interactivity |
| Waterfall scroll | 60fps | Smooth scrolling |
| Package size | < 2MB | WeChat limit |

### 11.5 WeChat Compliance Testing

| Check | Requirement | Test Method |
|-------|-------------|-------------|
| Package size | < 2MB | Build analysis |
| Safe area | iPhone X+ support | Device testing |
| Native components | Proper usage | Code review |
| Subscription messages | Verified delivery | Test sends |
| User data | Privacy compliance | Audit |

---

## 12. Deployment Plan

### 12.1 Infrastructure Setup

#### Production Environment

| Component | Specification | Provider |
|-----------|---------------|----------|
| Application Server | 4 vCPU, 8GB RAM | Aliyun ECS / Tencent Cloud |
| Database | MySQL 5.7+, 2 vCPU, 4GB RAM | Aliyun RDS |
| File Storage | 100GB standard | Aliyun OSS |
| Video CDN | Standard tier | Qiniu CDN |
| Domain | SSL certificate | DNSPod / Cloudflare |

#### Server Configuration

```nginx
# /etc/nginx/sites-available/opchub
server {
    listen 443 ssl http2;
    server_name api.opchub.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts for AI endpoints
        proxy_read_timeout 30s;
        proxy_connect_timeout 10s;
    }
}
```

### 12.2 Deployment Pipeline

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Git Push  │───>│    Build    │───>│    Test     │───>│   Deploy    │
│  to main    │    │   Docker    │    │   pytest    │    │  to prod    │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                          │
                              ┌───────────────────────────┼───────────┐
                              ▼                           ▼           ▼
                        ┌─────────┐                 ┌──────────┐ ┌──────────┐
                        │ Alembic │                 │ FastAPI  │ │  Mini    │
                        │ Migrate │                 │ Restart  │ │ Program  │
                        └─────────┘                 └──────────┘ └──────────┘
```

#### Deployment Steps

1. **Code Merge**
   ```bash
   git checkout main
   git merge develop
   git push origin main
   ```

2. **Build & Test**
   ```bash
   docker build -t opchub-backend:$VERSION .
   pytest tests/ -v --cov=app
   ```

3. **Database Migration**
   ```bash
   alembic upgrade head
   ```

4. **Deploy Application**
   ```bash
   docker-compose up -d
   ```

5. **Mini-Program Upload**
   - Use WeChat DevTools to upload
   - Submit for review

### 12.3 Pre-Launch Checklist

#### Functional Checklist

- [ ] All 20 screens functional
- [ ] 4 AI agents responding correctly
- [ ] WeChat login flow tested on 3+ devices
- [ ] Course content uploaded (30-50 courses)
- [ ] Seed data prepared (OPC profiles, sample orders)

#### Technical Checklist

- [ ] Monitoring setup (error tracking, logging)
- [ ] Backup strategy configured
- [ ] Admin operations panel functional
- [ ] Performance benchmarks met
- [ ] Security review completed

#### Compliance Checklist

- [ ] WeChat submission package prepared
- [ ] Privacy policy updated
- [ ] User agreement in place
- [ ] Content review passed

### 12.4 Post-Launch Monitoring

#### Daily Monitoring

| Metric | Tool | Alert Threshold |
|--------|------|-----------------|
| Error rate | Sentry | > 1% |
| API latency | APM | p95 > 500ms |
| Agent quality | Custom dashboard | Human override > 20% |
| Server resources | CloudWatch | CPU > 80% |

#### Weekly Reviews

- Success metrics tracking (orders, agent adoption, completion rates)
- User feedback analysis
- Agent interaction quality review
- Performance trend analysis

#### Bi-Weekly Optimization

- Agent prompt optimization based on logged interactions
- Feature prioritization based on usage data
- Technical debt review

---

## 13. Risk Mitigation

### 13.1 Risk Register

| Risk | Probability | Impact | Mitigation Strategy | Owner |
|------|------------|--------|-------------------|-------|
| **LLM API cost overrun** | Medium | High | Implement cost monitoring, set daily caps ($50), use cheaper fallback model | Backend Lead |
| **WeChat approval delay** | Low | High | Submit early (Week 7), prepare for quick iteration, have contingency plan | Product Manager |
| **MiniMax API latency/downtime** | Low | Medium | Implement timeout + retry (3x), human fallback queue, cached responses | Backend Lead |
| **Cold start (insufficient users)** | Medium | High | Pre-recruit 30-50 OPCs from alumni, 10-20 enterprises via founder network | Product Manager |
| **Agent quality below target** | Medium | High | Maintain human intervention lane, continuous prompt optimization, quality thresholds | AI Lead |
| **Mini-program package size exceeded** | Low | Medium | Lazy loading, subpackage splitting, image optimization | Frontend Lead |
| **Waterfall layout performance** | Medium | Medium | Virtual scrolling, limit initial load to 20 cards, image lazy loading | Frontend Lead |
| **Database scaling issues** | Low | Low | Single server sufficient for MVP; plan migration path for Phase 2 | Backend Lead |
| **Team member unavailable** | Low | High | Cross-training, documentation, task redistribution | Engineering Manager |
| **Third-party service changes** | Low | Medium | Abstraction layers, fallback providers, contract review | Backend Lead |

### 13.2 Contingency Plans

#### LLM Cost Overrun

```
Trigger: Daily cost > $50
Actions:
1. Switch to cheaper model (MiniMax → local fallback)
2. Reduce non-essential agent calls
3. Enable rate limiting
4. Notify team for review
```

#### WeChat Approval Rejection

```
Trigger: Submission rejected
Actions:
1. Review rejection reason within 24 hours
2. Implement required changes
3. Resubmit within 48 hours
4. Have manual onboarding process ready
```

#### Agent Quality Issues

```
Trigger: Human override rate > 30%
Actions:
1. Review recent agent logs
2. Identify failure patterns
3. Update prompts with examples
4. A/B test improvements
5. Escalate to human review if needed
```

---

## 14. Success Metrics & Acceptance Criteria

### 14.1 MVP Pass Conditions

After 4-6 weeks of observation post-launch, the following metrics must be met:

| Metric | Target | Measurement Method | Owner |
|--------|--------|-------------------|-------|
| **End-to-end orders completed** | ≥ 30 | Count in assignments table where status='completed' | Product |
| **Demand Agent completion rate** | ≥ 70% | agent_logs where agent_type='demand' AND output IS NOT NULL / total sessions | AI |
| **PM Agent suggestion adoption** | ≥ 50% | assignments created from PM recommendations / total PM recommendations | AI |
| **Customer acceptance rate** | ≥ 75% | milestones where status='approved' on first submission / total | Product |
| **Human intervention rate** | ≤ 20% | agent_logs where human_override IS NOT NULL / total | AI |
| **System uptime** | ≥ 99% | Monitoring tool | Ops |
| **API response time (p95)** | ≤ 200ms | APM tool (non-AI endpoints) | Backend |
| **WeChat approval** | Pass | Mini-program published | Product |

### 14.2 Leading Indicators (Weekly Tracking)

| Indicator | Target | Action if Below |
|-----------|--------|-----------------|
| Daily active users (DAU) | 50+ | Increase marketing, review onboarding |
| Assessment completion rate | 60%+ | Simplify flow, add progress saving |
| Course enrollment rate | 30%+ | Improve recommendations, pricing review |
| Order application rate | 20%+ | Improve matching, notify OPCs |
| Agent conversation depth | 5+ turns | Improve engagement, add suggestions |

### 14.3 Technical Quality Gates

| Gate | Criteria | Verification |
|------|----------|------------|
| Code coverage | ≥ 70% | pytest --cov report |
| API documentation | 100% endpoints | Swagger UI complete |
| Security scan | No critical issues | Dependency check |
| Performance test | p95 < 200ms | Load test report |
| Accessibility | WCAG 2.1 AA | Manual review |

### 14.4 Acceptance Criteria by Module

#### Auth Module
- [ ] WeChat login works on iOS and Android
- [ ] Phone login with verification code
- [ ] JWT token refresh functions correctly
- [ ] Role switching persists across sessions

#### Assessment Module
- [ ] 5-stage assessment can be completed in under 15 minutes
- [ ] Progress is saved if user exits mid-assessment
- [ ] Career report generates within 5 seconds
- [ ] Skill radar chart renders correctly

#### Course Module
- [ ] Video playback with progress sync
- [ ] Course enrollment creates proper records
- [ ] Progress tracking updates in real-time
- [ ] Search returns relevant results

#### Order Module
- [ ] Order creation with all required fields
- [ ] Application submission with proposal
- [ ] Matching algorithm returns relevant OPCs
- [ ] Assignment creation with milestones

#### Agent Module
- [ ] All 4 agents respond within 5 seconds
- [ ] Conversations maintain context across turns
- [ ] Structured output is valid JSON
- [ ] Fallback to human works correctly

---

## 15. Appendix

### 15.1 Environment Setup Guide

#### Backend Development Setup

```bash
# 1. Clone repository
git clone https://github.com/opchub/opchub-v4.git
cd opchub-v4/backend

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Setup environment variables
cp .env.example .env
# Edit .env with your local settings

# 5. Run database migrations
alembic upgrade head

# 6. Seed test data
python scripts/seed_data.py

# 7. Start development server
uvicorn app.main:app --reload --port 8000
```

#### Frontend Development Setup

```bash
# 1. Install WeChat DevTools
# Download from: https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

# 2. Open project
# File -> Open -> Select opchub-v4/frontend directory

# 3. Configure appId
# In project.config.json, set your WeChat mini-program appId
# Or use test account for development

# 4. Start development
# Click "Compile" or press Ctrl+B
```

#### Database Setup

```bash
# Using Docker for local MySQL
docker run -d \
  --name opchub-mysql \
  -e MYSQL_ROOT_PASSWORD=rootpassword \
  -e MYSQL_DATABASE=opchub \
  -p 3306:3306 \
  mysql:8.0

# Or use local MySQL
mysql -u root -p -e "CREATE DATABASE opchub CHARACTER SET utf8mb4;"
```

### 15.2 Third-Party Service Accounts

| Service | Purpose | Setup URL | Required Info |
|---------|---------|-----------|---------------|
| WeChat Open Platform | OAuth, Mini-program | https://open.weixin.qq.com/ | Company registration, ICP |
| MiniMax | LLM API | https://www.minimaxi.com/ | API key, billing setup |
| Aliyun OSS | File storage | https://www.aliyun.com/product/oss | Account, bucket, access keys |
| Qiniu CDN | Video delivery | https://www.qiniu.com/ | Account, domain, SSL cert |
| SendCloud | SMS notifications | https://www.sendcloud.net/ | Account, template approval |

### 15.3 Glossary

| Term | Definition |
|------|------------|
| **OPC** | One-Person Company — independent professional offering services |
| **Agent Maturity Levels** | L0: Static, L1: Copilot (human confirms), L2: Autopilot (human supervises), L3: Agent (human delegates), L4: Organization (multi-agent) |
| **Context Bus** | Data sharing mechanism between agents via database |
| **RAG** | Retrieval-Augmented Generation — LLM pattern with knowledge retrieval |
| **WXSS** | WeChat Style Sheets — CSS subset for mini-programs |
| **WXML** | WeChat Markup Language — XML subset for mini-programs |
| **Mini-program** | 微信小程序 — lightweight app running within WeChat |
| **LangChain** | Framework for building LLM applications |
| **MiniMax** | Chinese LLM provider (abab series models) |
| **Alembic** | Database migration tool for SQLAlchemy |
| **Pydantic** | Python data validation library using type hints |

### 15.4 Document References

| Document | Path | Description |
|----------|------|-------------|
| Phase 1 PRD | `/PRD_Phase1_MVP.md` | Product requirements |
| Visual Design Spec | `/Visual_Design_Specification.md` | UI/UX specifications |
| Wireframes | `/Low_Fidelity_Wireframes.md` | Screen wireframes |
| Strategy Map | `/OPC_Hub_Strategy_Map.md` | Product strategy |

---

*Document Version: 1.0*  
*Last Updated: 2026-04-04*  
*Owner: Engineering Team*