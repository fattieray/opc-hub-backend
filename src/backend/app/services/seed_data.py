"""
Seed data script for populating the database with sample courses.
Contains 30 Digital Marketing courses in Chinese.
"""
import logging
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.course import Course, Lesson

logger = logging.getLogger(__name__)


# 10 fully-defined courses with detailed lessons
SEED_COURSES_DETAILED = [
    {
        "title": "社交媒体营销基础",
        "description": "从零开始学习社交媒体营销，掌握主流平台的运营技巧。适合完全没有经验的新手，涵盖微信、微博、抖音等平台的营销策略。",
        "price": Decimal("0.00"),
        "duration_hours": Decimal("8.0"),
        "level": "beginner",
        "category": "社交媒体",
        "category_tags": ["社交媒体", "入门课程", "免费"],
        "cover_image_url": "https://example.com/covers/social-media-basics.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "认识社交媒体平台", "lesson_number": 1, "title": "主流社交媒体平台概览", "duration_seconds": 900},
            {"module_number": 1, "module_title": "认识社交媒体平台", "lesson_number": 2, "title": "选择适合你的平台", "duration_seconds": 720},
            {"module_number": 2, "module_title": "内容创作基础", "lesson_number": 1, "title": "如何写出吸引人的标题", "duration_seconds": 1080},
            {"module_number": 2, "module_title": "内容创作基础", "lesson_number": 2, "title": "图片与视频制作入门", "duration_seconds": 1200},
            {"module_number": 3, "module_title": "粉丝运营", "lesson_number": 1, "title": "建立粉丝社群", "duration_seconds": 840},
        ]
    },
    {
        "title": "SEO搜索引擎优化实战",
        "description": "系统学习SEO技术，从关键词研究到网站排名提升。包含实战案例，帮助你掌握百度、Google等搜索引擎的优化技巧。",
        "price": Decimal("199.00"),
        "duration_hours": Decimal("15.0"),
        "level": "intermediate",
        "category": "SEO",
        "category_tags": ["SEO", "搜索引擎", "网站优化"],
        "cover_image_url": "https://example.com/covers/seo-practical.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "SEO基础概念", "lesson_number": 1, "title": "搜索引擎工作原理", "duration_seconds": 960},
            {"module_number": 1, "module_title": "SEO基础概念", "lesson_number": 2, "title": "关键词研究方法", "duration_seconds": 1140},
            {"module_number": 2, "module_title": "站内优化", "lesson_number": 1, "title": "页面标题与描述优化", "duration_seconds": 900},
            {"module_number": 2, "module_title": "站内优化", "lesson_number": 2, "title": "内容结构与内链策略", "duration_seconds": 1080},
            {"module_number": 3, "module_title": "站外优化", "lesson_number": 1, "title": "外链建设技巧", "duration_seconds": 1200},
            {"module_number": 3, "module_title": "站外优化", "lesson_number": 2, "title": "SEO数据分析", "duration_seconds": 900},
        ]
    },
    {
        "title": "内容营销全攻略",
        "description": "学习如何创建有价值的内容吸引目标受众。从内容策略制定到执行落地，打造完整的内容营销体系。",
        "price": Decimal("149.00"),
        "duration_hours": Decimal("12.0"),
        "level": "intermediate",
        "category": "内容营销",
        "category_tags": ["内容营销", "文案写作", "品牌传播"],
        "cover_image_url": "https://example.com/covers/content-marketing.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "内容策略", "lesson_number": 1, "title": "内容营销框架搭建", "duration_seconds": 840},
            {"module_number": 1, "module_title": "内容策略", "lesson_number": 2, "title": "用户画像与需求分析", "duration_seconds": 960},
            {"module_number": 2, "module_title": "内容创作", "lesson_number": 1, "title": "爆款内容的底层逻辑", "duration_seconds": 1080},
            {"module_number": 2, "module_title": "内容创作", "lesson_number": 2, "title": "故事化营销技巧", "duration_seconds": 900},
            {"module_number": 3, "module_title": "内容分发", "lesson_number": 1, "title": "多渠道内容分发策略", "duration_seconds": 780},
        ]
    },
    {
        "title": "数据分析与营销决策",
        "description": "掌握数据分析工具和方法，用数据驱动营销决策。学习Google Analytics、百度统计等工具的使用。",
        "price": Decimal("249.00"),
        "duration_hours": Decimal("18.0"),
        "level": "advanced",
        "category": "数据分析",
        "category_tags": ["数据分析", "营销决策", "Google Analytics"],
        "cover_image_url": "https://example.com/covers/data-analytics.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "数据分析基础", "lesson_number": 1, "title": "营销数据指标体系", "duration_seconds": 900},
            {"module_number": 1, "module_title": "数据分析基础", "lesson_number": 2, "title": "Google Analytics入门", "duration_seconds": 1200},
            {"module_number": 2, "module_title": "用户行为分析", "lesson_number": 1, "title": "转化漏斗分析", "duration_seconds": 1080},
            {"module_number": 2, "module_title": "用户行为分析", "lesson_number": 2, "title": "用户留存分析", "duration_seconds": 960},
            {"module_number": 3, "module_title": "数据驱动决策", "lesson_number": 1, "title": "A/B测试实战", "duration_seconds": 1140},
            {"module_number": 3, "module_title": "数据驱动决策", "lesson_number": 2, "title": "营销报告撰写", "duration_seconds": 840},
        ]
    },
    {
        "title": "抖音短视频运营实战",
        "description": "从零打造爆款抖音账号，学习短视频创作、算法机制、变现模式。包含大量实战案例和模板。",
        "price": Decimal("299.00"),
        "duration_hours": Decimal("20.0"),
        "level": "beginner",
        "category": "短视频",
        "category_tags": ["抖音", "短视频", "自媒体", "变现"],
        "cover_image_url": "https://example.com/covers/douyin-marketing.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "抖音入门", "lesson_number": 1, "title": "抖音算法机制解析", "duration_seconds": 1020},
            {"module_number": 1, "module_title": "抖音入门", "lesson_number": 2, "title": "账号定位与人设打造", "duration_seconds": 900},
            {"module_number": 2, "module_title": "内容创作", "lesson_number": 1, "title": "爆款视频脚本公式", "duration_seconds": 1200},
            {"module_number": 2, "module_title": "内容创作", "lesson_number": 2, "title": "拍摄与剪辑技巧", "duration_seconds": 1380},
            {"module_number": 3, "module_title": "运营变现", "lesson_number": 1, "title": "涨粉策略与互动技巧", "duration_seconds": 960},
            {"module_number": 3, "module_title": "运营变现", "lesson_number": 2, "title": "抖音变现模式全解析", "duration_seconds": 1080},
        ]
    },
    {
        "title": "微信生态营销全解",
        "description": "深度解析微信生态营销，包括公众号、视频号、小程序、企业微信的整合运营策略。",
        "price": Decimal("179.00"),
        "duration_hours": Decimal("14.0"),
        "level": "intermediate",
        "category": "微信营销",
        "category_tags": ["微信", "公众号", "视频号", "私域流量"],
        "cover_image_url": "https://example.com/covers/wechat-ecosystem.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "公众号运营", "lesson_number": 1, "title": "公众号定位与内容规划", "duration_seconds": 900},
            {"module_number": 1, "module_title": "公众号运营", "lesson_number": 2, "title": "图文排版与视觉设计", "duration_seconds": 780},
            {"module_number": 2, "module_title": "视频号运营", "lesson_number": 1, "title": "视频号内容策略", "duration_seconds": 960},
            {"module_number": 2, "module_title": "视频号运营", "lesson_number": 2, "title": "直播带货技巧", "duration_seconds": 1200},
            {"module_number": 3, "module_title": "私域流量", "lesson_number": 1, "title": "企业微信客户管理", "duration_seconds": 840},
        ]
    },
    {
        "title": "电商广告投放精通",
        "description": "系统学习电商广告投放，涵盖巨量引擎、腾讯广告、百度推广等平台。从账户搭建到效果优化全流程。",
        "price": Decimal("399.00"),
        "duration_hours": Decimal("25.0"),
        "level": "advanced",
        "category": "广告投放",
        "category_tags": ["广告投放", "信息流", "巨量引擎", "ROI优化"],
        "cover_image_url": "https://example.com/covers/advertising.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "投放基础", "lesson_number": 1, "title": "广告投放原理与术语", "duration_seconds": 960},
            {"module_number": 1, "module_title": "投放基础", "lesson_number": 2, "title": "巨量引擎账户搭建", "duration_seconds": 1080},
            {"module_number": 2, "module_title": "创意优化", "lesson_number": 1, "title": "高点击率创意公式", "duration_seconds": 1140},
            {"module_number": 2, "module_title": "创意优化", "lesson_number": 2, "title": "落地页优化技巧", "duration_seconds": 960},
            {"module_number": 3, "module_title": "数据分析", "lesson_number": 1, "title": "ROI计算与优化", "duration_seconds": 1200},
            {"module_number": 3, "module_title": "数据分析", "lesson_number": 2, "title": "投放复盘方法论", "duration_seconds": 900},
        ]
    },
    {
        "title": "邮件营销自动化",
        "description": "学习邮件营销的最佳实践，包括列表管理、自动化流程设计、A/B测试和效果分析。",
        "price": Decimal("129.00"),
        "duration_hours": Decimal("10.0"),
        "level": "intermediate",
        "category": "邮件营销",
        "category_tags": ["邮件营销", "自动化", "EDM", "用户留存"],
        "cover_image_url": "https://example.com/covers/email-marketing.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "邮件营销基础", "lesson_number": 1, "title": "邮件营销的价值与策略", "duration_seconds": 780},
            {"module_number": 1, "module_title": "邮件营销基础", "lesson_number": 2, "title": "邮件列表获取与管理", "duration_seconds": 840},
            {"module_number": 2, "module_title": "内容与设计", "lesson_number": 1, "title": "高打开率标题撰写", "duration_seconds": 720},
            {"module_number": 2, "module_title": "内容与设计", "lesson_number": 2, "title": "邮件模板设计原则", "duration_seconds": 900},
            {"module_number": 3, "module_title": "自动化", "lesson_number": 1, "title": "自动化邮件流程搭建", "duration_seconds": 960},
        ]
    },
    {
        "title": "品牌策略与定位",
        "description": "从战略高度理解品牌建设，学习品牌定位、视觉识别、品牌传播等核心知识。",
        "price": Decimal("349.00"),
        "duration_hours": Decimal("22.0"),
        "level": "advanced",
        "category": "品牌策略",
        "category_tags": ["品牌策略", "品牌定位", "VI设计", "品牌传播"],
        "cover_image_url": "https://example.com/covers/branding.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "品牌战略", "lesson_number": 1, "title": "品牌价值与资产", "duration_seconds": 900},
            {"module_number": 1, "module_title": "品牌战略", "lesson_number": 2, "title": "竞争分析与差异化定位", "duration_seconds": 1080},
            {"module_number": 2, "module_title": "品牌识别", "lesson_number": 1, "title": "品牌视觉识别系统", "duration_seconds": 1020},
            {"module_number": 2, "module_title": "品牌识别", "lesson_number": 2, "title": "品牌语言与调性", "duration_seconds": 840},
            {"module_number": 3, "module_title": "品牌传播", "lesson_number": 1, "title": "整合营销传播策略", "duration_seconds": 960},
            {"module_number": 3, "module_title": "品牌传播", "lesson_number": 2, "title": "品牌危机公关", "duration_seconds": 900},
        ]
    },
    {
        "title": "小红书种草营销",
        "description": "掌握小红书平台的运营逻辑，学习种草内容创作、KOL合作、流量获取等实战技巧。",
        "price": Decimal("199.00"),
        "duration_hours": Decimal("12.0"),
        "level": "beginner",
        "category": "社交媒体",
        "category_tags": ["小红书", "种草", "KOL", "社交电商"],
        "cover_image_url": "https://example.com/covers/xiaohongshu.jpg",
        "lessons": [
            {"module_number": 1, "module_title": "平台认知", "lesson_number": 1, "title": "小红书平台特性与算法", "duration_seconds": 840},
            {"module_number": 1, "module_title": "平台认知", "lesson_number": 2, "title": "用户画像与消费心理", "duration_seconds": 780},
            {"module_number": 2, "module_title": "内容创作", "lesson_number": 1, "title": "爆款笔记创作公式", "duration_seconds": 960},
            {"module_number": 2, "module_title": "内容创作", "lesson_number": 2, "title": "图片拍摄与修图技巧", "duration_seconds": 1020},
            {"module_number": 3, "module_title": "商业变现", "lesson_number": 1, "title": "品牌合作与报价策略", "duration_seconds": 900},
        ]
    },
]


# 20 additional courses with shorter definitions
SEED_COURSES_SHORT = [
    {
        "title": "KOL合作与达人营销",
        "description": "学习如何选择合适的KOL，制定合作策略，评估投放效果。",
        "price": Decimal("249.00"),
        "duration_hours": Decimal("16.0"),
        "level": "intermediate",
        "category": "KOL营销",
        "category_tags": ["KOL", "达人营销", " influencer", "合作"],
        "cover_image_url": "https://example.com/covers/kol-marketing.jpg",
    },
    {
        "title": "直播电商运营全案",
        "description": "从0到1搭建直播间，掌握选品、话术、场控、投流全流程。",
        "price": Decimal("299.00"),
        "duration_hours": Decimal("20.0"),
        "level": "intermediate",
        "category": "直播电商",
        "category_tags": ["直播", "电商", "带货", "运营"],
        "cover_image_url": "https://example.com/covers/live-commerce.jpg",
    },
    {
        "title": "B站UP主养成计划",
        "description": "学习B站内容创作、社区运营和变现模式，打造个人IP。",
        "price": Decimal("149.00"),
        "duration_hours": Decimal("14.0"),
        "level": "beginner",
        "category": "视频营销",
        "category_tags": ["B站", "UP主", "视频创作", "二次元"],
        "cover_image_url": "https://example.com/covers/bilibili.jpg",
    },
    {
        "title": "知乎内容营销实战",
        "description": "利用知乎平台进行品牌推广和知识营销，建立专业形象。",
        "price": Decimal("99.00"),
        "duration_hours": Decimal("8.0"),
        "level": "beginner",
        "category": "内容营销",
        "category_tags": ["知乎", "知识营销", "问答", "专业形象"],
        "cover_image_url": "https://example.com/covers/zhihu-marketing.jpg",
    },
    {
        "title": "社群运营与私域变现",
        "description": "学习社群搭建、活跃、变现的完整方法论，打造高价值私域流量池。",
        "price": Decimal("199.00"),
        "duration_hours": Decimal("15.0"),
        "level": "intermediate",
        "category": "社群运营",
        "category_tags": ["社群", "私域", "变现", "用户运营"],
        "cover_image_url": "https://example.com/covers/community.jpg",
    },
    {
        "title": "跨境电商独立站运营",
        "description": "Shopify独立站搭建、运营、推广的完整指南。",
        "price": Decimal("349.00"),
        "duration_hours": Decimal("24.0"),
        "level": "advanced",
        "category": "跨境电商",
        "category_tags": ["跨境电商", "Shopify", "独立站", "出海"],
        "cover_image_url": "https://example.com/covers/shopify.jpg",
    },
    {
        "title": "百度SEM竞价推广",
        "description": "百度推广账户搭建、关键词策略、创意优化、数据分析全流程。",
        "price": Decimal("229.00"),
        "duration_hours": Decimal("16.0"),
        "level": "intermediate",
        "category": "SEM",
        "category_tags": ["百度推广", "SEM", "竞价", "搜索营销"],
        "cover_image_url": "https://example.com/covers/baidu-sem.jpg",
    },
    {
        "title": "新媒体写作训练营",
        "description": "30天掌握新媒体写作技巧，从选题到发布的完整流程。",
        "price": Decimal("129.00"),
        "duration_hours": Decimal("12.0"),
        "level": "beginner",
        "category": "内容营销",
        "category_tags": ["写作", "文案", "新媒体", "创作"],
        "cover_image_url": "https://example.com/covers/writing.jpg",
    },
    {
        "title": "用户增长黑客实战",
        "description": "学习增长黑客方法论，掌握AARRR模型和病毒传播机制。",
        "price": Decimal("279.00"),
        "duration_hours": Decimal("18.0"),
        "level": "advanced",
        "category": "用户增长",
        "category_tags": ["增长黑客", "AARRR", "病毒传播", "用户增长"],
        "cover_image_url": "https://example.com/covers/growth-hacking.jpg",
    },
    {
        "title": "视觉营销与设计基础",
        "description": "非设计师也能学会的视觉设计，提升营销物料质量。",
        "price": Decimal("149.00"),
        "duration_hours": Decimal("10.0"),
        "level": "beginner",
        "category": "设计",
        "category_tags": ["设计", "视觉", "Canva", "营销物料"],
        "cover_image_url": "https://example.com/covers/visual-design.jpg",
    },
    {
        "title": "ASO应用商店优化",
        "description": "提升App在应用商店的排名和下载量，掌握ASO核心技术。",
        "price": Decimal("179.00"),
        "duration_hours": Decimal("12.0"),
        "level": "intermediate",
        "category": "ASO",
        "category_tags": ["ASO", "App推广", "应用商店", "下载量"],
        "cover_image_url": "https://example.com/covers/aso.jpg",
    },
    {
        "title": "短视频剪辑大师班",
        "description": "剪映、Premiere剪辑技巧，打造专业级营销视频。",
        "price": Decimal("199.00"),
        "duration_hours": Decimal("16.0"),
        "level": "intermediate",
        "category": "视频制作",
        "category_tags": ["剪辑", "剪映", "Premiere", "视频制作"],
        "cover_image_url": "https://example.com/covers/video-editing.jpg",
    },
    {
        "title": "CRM客户关系管理",
        "description": "客户生命周期管理、分层运营、LTV提升策略。",
        "price": Decimal("229.00"),
        "duration_hours": Decimal("14.0"),
        "level": "intermediate",
        "category": "CRM",
        "category_tags": ["CRM", "客户管理", "LTV", "会员运营"],
        "cover_image_url": "https://example.com/covers/crm.jpg",
    },
    {
        "title": "网红经济深度解析",
        "description": "了解网红经济生态，掌握与网红合作的策略和技巧。",
        "price": Decimal("99.00"),
        "duration_hours": Decimal("8.0"),
        "level": "beginner",
        "category": "网红经济",
        "category_tags": ["网红", "MCN", "合作", "经济"],
        "cover_image_url": "https://example.com/covers/influencer-economy.jpg",
    },
    {
        "title": "舆情监测与危机公关",
        "description": "品牌舆情管理、危机预警、公关应对策略。",
        "price": Decimal("259.00"),
        "duration_hours": Decimal("16.0"),
        "level": "advanced",
        "category": "公关",
        "category_tags": ["舆情", "危机公关", "品牌管理", "公关"],
        "cover_image_url": "https://example.com/covers/pr-crisis.jpg",
    },
    {
        "title": "营销自动化工具实战",
        "description": "掌握主流营销自动化工具，提升营销效率。",
        "price": Decimal("189.00"),
        "duration_hours": Decimal("12.0"),
        "level": "intermediate",
        "category": "营销工具",
        "category_tags": ["自动化", "工具", "效率", "MA"],
        "cover_image_url": "https://example.com/covers/marketing-automation.jpg",
    },
    {
        "title": "本地生活服务营销",
        "description": "餐饮、美业、教育等本地商家的线上营销策略。",
        "price": Decimal("149.00"),
        "duration_hours": Decimal("10.0"),
        "level": "beginner",
        "category": "本地生活",
        "category_tags": ["本地生活", "O2O", "餐饮", "美业"],
        "cover_image_url": "https://example.com/covers/local-life.jpg",
    },
    {
        "title": "企业数字化转型",
        "description": "传统企业数字化营销转型路径，从战略到执行。",
        "price": Decimal("399.00"),
        "duration_hours": Decimal("20.0"),
        "level": "advanced",
        "category": "数字化转型",
        "category_tags": ["数字化", "转型", "企业", "战略"],
        "cover_image_url": "https://example.com/covers/digital-transformation.jpg",
    },
    {
        "title": "营销心理学入门",
        "description": "了解消费者心理，运用心理学原理提升营销效果。",
        "price": Decimal("79.00"),
        "duration_hours": Decimal("6.0"),
        "level": "beginner",
        "category": "营销心理学",
        "category_tags": ["心理学", "消费者行为", "营销", "入门"],
        "cover_image_url": "https://example.com/covers/marketing-psychology.jpg",
    },
    {
        "title": "AI营销工具应用",
        "description": "ChatGPT、Midjourney等AI工具在营销中的应用实战。",
        "price": Decimal("199.00"),
        "duration_hours": Decimal("10.0"),
        "level": "intermediate",
        "category": "AI营销",
        "category_tags": ["AI", "ChatGPT", "Midjourney", "智能营销"],
        "cover_image_url": "https://example.com/covers/ai-marketing.jpg",
    },
]


# Generate lessons for short courses
def generate_lessons(course_index: int) -> list:
    """Generate 3-4 lessons for a course."""
    base_duration = 600 + (course_index % 5) * 120  # 600-1080 seconds
    return [
        {
            "module_number": 1,
            "module_title": "基础概念",
            "lesson_number": 1,
            "title": "课程导论与核心概念",
            "duration_seconds": base_duration,
        },
        {
            "module_number": 2,
            "module_title": "实战技巧",
            "lesson_number": 1,
            "title": "核心方法与技巧",
            "duration_seconds": base_duration + 120,
        },
        {
            "module_number": 2,
            "module_title": "实战技巧",
            "lesson_number": 2,
            "title": "案例分析与实操",
            "duration_seconds": base_duration + 240,
        },
        {
            "module_number": 3,
            "module_title": "进阶应用",
            "lesson_number": 1,
            "title": "高级策略与优化",
            "duration_seconds": base_duration + 180,
        },
    ]


async def seed_courses(db: AsyncSession) -> dict:
    """
    Seed the database with sample courses.

    Args:
        db: Database session

    Returns:
        dict: Summary of seeded data
    """
    # Check if courses already exist
    result = await db.execute(select(Course).limit(1))
    existing = result.scalar_one_or_none()

    if existing:
        logger.info("Courses already exist, skipping seed")
        return {"status": "skipped", "reason": "courses already exist"}

    courses_created = 0
    lessons_created = 0

    # Seed detailed courses
    for course_data in SEED_COURSES_DETAILED:
        lessons_data = course_data.pop("lessons")

        course = Course(
            **course_data,
            status="published",
            student_count=0,
            rating=Decimal("0.00"),
        )
        db.add(course)
        await db.flush()  # Get course ID

        courses_created += 1

        # Create lessons
        for idx, lesson_data in enumerate(lessons_data):
            lesson = Lesson(
                course_id=course.id,
                **lesson_data,
                sort_order=idx,
            )
            db.add(lesson)
            lessons_created += 1

    # Seed short courses
    for idx, course_data in enumerate(SEED_COURSES_SHORT):
        lessons_data = generate_lessons(idx)

        course = Course(
            **course_data,
            status="published",
            student_count=0,
            rating=Decimal("0.00"),
        )
        db.add(course)
        await db.flush()  # Get course ID

        courses_created += 1

        # Create lessons
        for lesson_idx, lesson_data in enumerate(lessons_data):
            lesson = Lesson(
                course_id=course.id,
                **lesson_data,
                sort_order=lesson_idx,
            )
            db.add(lesson)
            lessons_created += 1

    await db.commit()

    logger.info(f"Seeded {courses_created} courses with {lessons_created} lessons")

    return {
        "status": "success",
        "courses_created": courses_created,
        "lessons_created": lessons_created,
    }
