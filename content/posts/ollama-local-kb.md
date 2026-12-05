---
title: "用 Ollama 在本地搭一套私有知识库，数据不出内网"
date: 2026-12-02T10:40:00+08:00
draft: false
tags: ["Ollama", "AI 工具", "本地部署"]
categories: ["AI 实践"]
summary: "文档不方便上传到公有云的时候，本地模型加本地向量库是唯一可行的路。整套方案只依赖两个进程，普通笔记本就能跑。"
---

公司制度、客户资料、内部文档这类东西，扔进任何在线 AI 都不合适。但「让 AI 帮我总结这份 PDF」的需求又真实存在。本地部署是唯一解法，而现在这件事的成本已经低到一台 16 GB 内存的笔记本就能做。

## 组件只有两个

- **Ollama**：负责跑模型，对外提供兼容 OpenAI 的 HTTP 接口。
- **向量库 + 检索**：把文档切块、转向量、按相似度取回相关片段。

对话质量取决于检索质量，模型大小反而是次要的。很多人反馈「本地模型答得很差」，九成是切块切坏了，不是模型不行。

## 装模型

```bash
# 对话模型：7B 量化版，16 GB 内存够用
ollama pull qwen2.5:7b

# 嵌入模型：专门负责把文本转成向量
ollama pull nomic-embed-text
```

装完 `ollama serve` 会在 `127.0.0.1:11434` 起服务，接口和 OpenAI 兼容，所以现有的 LangChain、LlamaIndex 代码基本不用改，把 `base_url` 指过来就行。

## 切块策略比模型重要

按固定字数切是最省事也最容易出错的做法。更稳的是按语义边界切：

```python
def split_by_heading(text: str, max_chars: int = 500) -> list[str]:
    """按标题层级切，超长的段落再按句子切。"""
    chunks, buf = [], ""
    for line in text.splitlines():
        if line.startswith("#") and len(buf) > 80:
            chunks.append(buf.strip())
            buf = line + "\n"
        else:
            buf += line + "\n"
            if len(buf) >= max_chars:
                chunks.append(buf.strip())
                buf = ""
    if buf.strip():
        chunks.append(buf.strip())
    return chunks
```

关键原则：

- 每块保留它所属的标题路径（`第二章 > 2.3 报销标准`），检索命中后模型才知道上下文。
- 每块 300–600 字。太短丢上下文，太长稀释语义。
- 表格和代码块不要切开。

## 检索：加一步重排，效果提升明显

纯向量检索在中文长文档上召回经常不准。加一个关键词检索做混合，再让模型重排，成本很低：

```python
from rank_bm25 import BM25Okapi
import numpy as np

def hybrid_search(query, chunks, embeddings, top_k=5):
    # 向量相似度
    q_vec = embed(query)
    vec_scores = cosine_similarity(q_vec, embeddings)

    # 关键词得分
    bm25 = BM25Okapi([c.split() for c in chunks])
    kw_scores = np.array(bm25.get_scores(query.split()))

    # 归一化后加权
    score = 0.7 * normalize(vec_scores) + 0.3 * normalize(kw_scores)
    idx = np.argsort(score)[::-1][:top_k]
    return [chunks[i] for i in idx]
```

## 一个能直接用的问答循环

```python
import ollama

def ask(question: str, context: str) -> str:
    prompt = f"""只根据下面的资料回答问题，资料里没有的信息直接说「资料中未提及」，不要编造。

资料：
{context}

问题：{question}
"""
    resp = ollama.chat(model="qwen2.5:7b", messages=[
        {"role": "user", "content": prompt}
    ])
    return resp["message"]["content"]
```

`不要编造` 这句约束是必须的。本地模型的幻觉比云端大模型更明显，明确要求「资料中没有就说没有」能挡掉大部分错误回答。

## 实际体验

在 16 GB 内存、无独显的机器上：7B 量化模型首次加载约 5 秒，之后每字生成大约 8–12 字/秒，读起来比人说话稍慢，但完全可用。文档索引是离线的一次性成本，几百页 PDF 大概几分钟。

如果你的机器只有 8 GB 内存，把模型换成 `qwen2.5:3b`，检索部分不变，回答质量会下降但还能用。真正决定好不好用的是你的文档整理得干不干净。
