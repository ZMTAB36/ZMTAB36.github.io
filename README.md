# GitHub Pages 静态博客

纯静态博客，文章是 Markdown 文件，放进 `_posts/` 推送后列表页自动显示。无需服务器、无需数据库。

## 功能

- 首页 + 独立「文章列表」页（`posts.html`）
- 关键词搜索、标签筛选
- 文章摘要（`<!--more-->` 截断）、上一篇/下一篇
- 响应式布局、深浅主题切换
- 支持 GitHub 风格 Markdown：表格、代码块、任务列表等

## 三步上线

### 1. 修改配置

打开 `_config.yml`，改 `title`、`description`、`author`。

**关键：baseurl**
- 仓库名是 `你的用户名.github.io` → `baseurl: ""`（默认）
- 仓库名是其它名字（如 `my-blog`）→ `baseurl: "/my-blog"`

### 2. 推送到 GitHub

```bash
git init
git add .
git commit -m "init blog"
git branch -M main
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

然后到仓库 **Settings → Pages → Build and deployment**：
- Source 选 `Deploy from a branch`
- Branch 选 `main`，目录选 `/ (root)`，保存

等 1-2 分钟，访问 `https://你的用户名.github.io/仓库名/`。

### 3. 写文章

在 `_posts/` 新建 `.md` 文件：

```
_posts/2026-12-05-my-first-post.md
```

内容格式：

```markdown
---
layout: post
title: "文章标题"
date: 2026-12-05 10:00:00 +0800
tags: [技术, 随笔]
---

这里是正文。

<!--more-->

这行之后的内容不在列表页显示。
```

push 之后列表页自动更新。也可以用脚本生成带好配置的空文件：

```bash
python new_post.py "文章标题" my-first-post
```

> `tags` 里的标签会自动出现在列表页的筛选按钮上。

## 本地预览（可选）

需要 Ruby + Bundler：

```bash
cp Gemfile.example Gemfile
bundle install
bundle exec jekyll serve
```

浏览器打开 `http://localhost:4000`。国内网络慢的话，`Gemfile.example` 已配置 ruby-china 镜像源。

## 目录说明

```
.
├── _config.yml          # 站点配置
├── index.html           # 首页（含文章列表）
├── posts.html           # 独立文章列表页
├── about.md             # 关于页
├── _layouts/
│   ├── default.html     # 全站公共布局
│   └── post.html        # 文章页布局
├── _includes/
│   └── post_list.html   # 共用列表组件
├── _posts/              # ★ 所有 .md 文章放这里
├── assets/
│   ├── style.css
│   └── main.js
├── new_post.py          # 新建文章小工具
└── README.md
```
