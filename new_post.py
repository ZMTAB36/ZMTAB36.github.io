#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""新建 Markdown 文章。

用法：
    python new_post.py "文章标题"
    python new_post.py "文章标题" my-english-slug

生成的文件位于 _posts/ 目录，改完正文后 push 到 GitHub，列表页会自动显示。
"""
import sys
from datetime import datetime
from pathlib import Path

POSTS = Path(__file__).resolve().parent / "_posts"


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    title = sys.argv[1]
    slug = sys.argv[2] if len(sys.argv) > 2 else datetime.now().strftime("post-%H%M%S")
    now = datetime.now()

    POSTS.mkdir(parents=True, exist_ok=True)
    path = POSTS / f"{now:%Y-%m-%d}-{slug}.md"
    if path.exists():
        print(f"文件已存在：{path}")
        sys.exit(1)

    content = f"""---
layout: post
title: "{title}"
date: {now:%Y-%m-%d %H:%M:%S} +0800
tags: [随笔]
---

在这里写正文。

<!--more-->

摘要结束标记上面的内容会显示在列表页。
"""
    path.write_text(content, encoding="utf-8")
    print(f"已创建：{path}")


if __name__ == "__main__":
    main()
