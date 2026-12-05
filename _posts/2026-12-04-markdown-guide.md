---
layout: post
title: "Markdown 写作速查"
date: 2026-12-04 15:20:00 +0800
tags: [技术]
---

博客文章就是普通的 Markdown 文件，支持标题、列表、表格、代码块和引用。

<!--more-->

## 常用语法

| 想要的效果 | 写法 |
| --- | --- |
| 二级标题 | `## 标题` |
| 加粗 | `**文字**` |
| 链接 | `[文字](https://example.com)` |
| 行内代码 | `` `code` `` |

## 代码块

```python
def hello(name):
    print(f"你好，{name}")

hello("GitHub Pages")
```

## 引用

> 写文章最重要的是开始写。

图片直接放到 `assets/` 目录，然后用 `![说明](/assets/图片名.png)` 引用即可。
