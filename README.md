# 静态文件站（GitHub Pages）

放文件 → 自动生成列表页 → 静态 HTML 供必应收录。

## 目录结构

```
template.html              首页模板（可改标题、文案、样式）
files/                     把要分享的文件放这里（可建子目录）
scripts/build.py           扫描 files/，生成列表 / sitemap / robots
.github/workflows/build.yml  推送后自动运行上面的脚本并提交结果
index.html                 生成物，不要手改
files.json                 生成物，供外部程序调用
sitemap.xml / robots.txt   生成物，搜索引擎用
```

## 使用步骤

1. 新建一个 **public** 仓库，把本目录内容全部推到 `main` 分支。
2. 上传文件：在仓库页打开 `files/` → `Add file` → `Upload files`，拖进去提交即可。
3. 开启站点：`Settings` → `Pages` → Source 选 **Deploy from a branch** → `main` / `/ (root)` → Save。
4. 等第一次 Action 跑完（Actions 标签页可见「生成文件列表」），首页列表就会出现你上传的文件。

之后每次往 `files/` 里加文件，Action 会自动重建列表、sitemap 并提交，无需手动操作。

## 站点地址

脚本默认按 `https://<用户名>.github.io/<仓库名>/` 推导。用自定义域名时，去
`Settings` → `Secrets and variables` → `Actions` → **Variables** 新增 `SITE_URL`，
值为 `https://你的域名`（不带末尾斜杠），用于 canonical 和 sitemap 里的绝对地址。

## 让必应收录

1. 打开 [Bing Webmaster Tools](https://www.bing.com/webmasters)，添加站点。
   支持从 Google Search Console 一键导入，也可以下载验证文件放到仓库根目录。
2. 提交 sitemap：`https://你的站点/sitemap.xml`。
3. 想加快收录，可在 `Variables` 里加 `INDEXNOW_KEY`（任意 8–128 位字母数字）。
   脚本会自动生成 `密钥.txt` 并向 IndexNow 推送首页和全部文件链接，必应通常几分钟到几小时内响应。
4. 页面标题、`description` 在 `template.html` 里改，写清楚站点提供什么文件，
   关键词出现在标题里对收录帮助最大。

## 注意事项

- GitHub Pages 只是静态托管，**没有后端**。所谓「网页里拖拽上传」必须让浏览器持有
  一个有写权限的 token，公开站点等于把仓库写权限交给所有人，所以推荐用仓库网页上传。
- 单文件上限 100 MB，仓库建议不超过 1 GB；Pages 每月约 100 GB 流量。
  不适合当网盘或商业 CDN 用，大文件请换对象存储。
- `github.io` 子域名在必应可以收录，但权重低、收录慢；百度对 `github.io` 基本不收录。
  需要正经流量就绑自定义域名，并在国内可访问的 CDN 上做备案加速。
- 文件链接指向 raw 静态资源，搜索引擎能抓到 PDF、图片、文本；压缩包一般不会被索引正文。
