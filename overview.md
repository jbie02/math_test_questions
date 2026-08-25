# 数学题库管理系统 — 项目概览

## 项目位置
`D:\本地文件\Workbuddy\数学题库系统`

## 启动方式
```bash
cd D:\本地文件\Workbuddy\数学题库系统
npm run dev
```
浏览器访问 http://localhost:5180

## 已实现功能

### 核心功能
1. **题库浏览与检索** — 全文搜索 + 多条件组合筛选（题型/年级/难度/标签/错题类型）+ 多种排序
2. **题目编辑器** — 选择/填空/解答三模板，LaTeX 实时预览，多解法，图片上传，知识点关联
3. **组卷导出** — 勾选题目 → 排序设分 → 导出 HTML/Word（试题版+解析版）
4. **数据管理** — JSON 备份/恢复，操作历史，知识点体系浏览

### 技术特点
- 纯前端应用，数据存储在浏览器 IndexedDB，无需后端
- KaTeX 数学公式渲染，支持 `$...$` 行内和 `$$...$$` 独立公式
- 深色/浅色模式切换
- 四级知识点树（基于新课标人教A版，覆盖11个大类）

### 项目结构
```
src/
├── components/     # UI组件
│   ├── Layout.tsx           # 主布局 + 侧边栏导航
│   ├── QuestionBrowser.tsx  # 题库浏览页
│   ├── QuestionEditor.tsx   # 题目编辑器
│   ├── QuestionCard.tsx     # 题目卡片
│   ├── ExamAssembler.tsx    # 组卷导出页
│   ├── Settings.tsx         # 数据管理页
│   ├── LatexRenderer.tsx    # LaTeX渲染组件
│   ├── KnowledgeTree.tsx    # 知识点树选择器
│   ├── StarRating.tsx       # 难度星级
│   └── TagInput.tsx         # 标签输入
├── db/             # 数据层
│   ├── database.ts          # Dexie数据库定义
│   └── seedData.ts          # 示例数据
├── data/
│   └── knowledgePoints.ts   # 四级知识点树
├── store/
│   └── useStore.ts          # Zustand状态管理
├── types/
│   └── index.ts             # TypeScript类型定义
└── utils/
    ├── cn.ts                # className工具
    ├── latex.ts             # LaTeX渲染逻辑
    └── export.ts            # 导出功能
```

## 后续可扩展
- 自定义知识点树管理
- PDF 直接导出
- 批量导入题目
- 更多试卷模板
- 题目收藏/置顶
