# 换电脑接续工作

本文件供新电脑或新 Codex 对话接手项目。Git 保存项目文件和工作记录；聊天上下文、登录凭据、电脑上安装的工具、本地任务及其运行历史不随仓库克隆。

## 在另一台电脑开始

1. 安装 Git、Codex 桌面端和 Python。查看或编辑设计稿时安装 OpenPencil。
2. 首次克隆仓库；已有副本先检查本地改动，再更新。

```sh
git clone https://github.com/Liang5757/automation-market.git
cd automation-market
git status
git log -1 --oneline
```

已有副本使用 `git pull --ff-only`。若有未提交改动或分支分叉，先处理差异，不强制覆盖。

3. 在 Codex 中打开这个仓库目录，新建对话并发送：

> 接续 automation-market。先读取 AGENTS.md、docs/HANDOFF.md 和 README.md，检查当前分支、最近提交及工作区。告诉我项目现状、已验证与未完成项，然后按我的下一条需求继续。当前设计工具是 OpenPencil。

不要求两台电脑使用相同的目录路径。要从新电脑推送代码，需要在那台电脑独立登录有仓库写权限的 GitHub 账号。

## 当前实际状态

- 远端为公开仓库 `Liang5757/automation-market`，主分支为 `main`。初始交付提交是 `9620e44`；最新状态以远端分支与 `git log` 为准。
- 已清理历史选稿、旧版重复备份、临时 Figma 插件和 OpenPencil 转换中间文件。当前设计文件集中在 `design/`。
- 首页可编辑稿是 [`design/home.fig`](../design/home.fig)，预览是 [`design/home.png`](../design/home.png)。
- 详情可编辑稿是 [`design/v004/automation-market-v004-openpencil.fig`](../design/v004/automation-market-v004-openpencil.fig)，包含输出预览收起、展开两个画板。主体仅保留可选输出预览和左右文件浏览布局。它已在原电脑的 OpenPencil 桌面版打开验证。
- [`design/v004/index.html`](../design/v004/index.html) 支持文件切换、源码查看、复制内容及输出预览折叠；“添加到 Codex”仍是设计占位入口。
- `mvp/` 保留黄金日报的早期目录、详情、ZIP 下载与 Codex 深链验证。它与 v004 设计尚未合并。
- 原电脑已通过 Codex 本地能力创建并回读一份黄金日报暂停副本。原任务保持启用，历史记忆未复制。详细证据和边界见 [M0 记录](m0-gold-validation.md)。
- 网页跳入 Codex 后发送请求、确认并创建任务的完整用户流程、跨设备安装和新副本首次运行都未完成验证。不能宣称“一键安装闭环已完成”。

## 已讨论的产品方向与待办

- 黄金日报当前是指令型任务，创建它不必让用户先下载任务包。复杂任务才可能需要附带 Skill、脚本或资源。
- 现有 MVP 的安装请求引用了当前电脑上的文件路径，不能直接供异地用户安装；应将其作为待替换的本机验证流程。
- 官方 `codex://new` 深链可以预填待发送的对话，但不自动发送。如何做到更少步骤的创建仍需验证，不能虚构一个网页直接保存 Codex 任务的官方接口。
- 接下来的合理顺序是：在新电脑复现预览 → 根据用户需求将 v004 接入 MVP → 设计并验证不依赖原电脑路径的快捷创建流程 → 再进行首次实际运行和多文件依赖测试。这是待办建议，不代表已经实现。
- 旧 PRD、单 JSON 模板规范与当前设计存在阶段差异，后续实现前应按用户确认的方向对齐。

## 预览与检查

详情视觉原型，在仓库根目录运行：

```sh
python -m http.server 4174 --bind 127.0.0.1 --directory design/v004
```

浏览器打开 `http://127.0.0.1:4174/`。早期功能 MVP：

```sh
python mvp/server.py
```

浏览器打开 `http://127.0.0.1:4173/`。macOS/Linux 如无 `python` 命令，使用 `python3`。这两个服务均只监听本机，无需安装 Python 第三方依赖。

`node --check mvp/app.js` 可检查页面脚本语法。`mvp/check-browser.mjs` 依赖 Node 22 的内置 WebSocket 和 Windows 上的 Chrome/Edge 路径；其他系统可先手动检查页面，不能将该脚本未能运行等同于产品故障。

不需要原电脑的临时 OpenPencil CLI 目录即可打开 `.fig`。该文件是可编辑源稿，不是整页截图。字体兼容说明见 [详情设计说明](../design/v004/README.md)。

## 离开当前电脑前

更新本文件，提交本次改动并推送，确认工作区及远端分支一致。下一台电脑再拉取最新分支。若两台电脑同时开发，使用不同分支合并，避免互相覆盖。

如还需要保留原聊天，可使用 Codex 的官方跨主机 Handoff：先连接目标电脑，并在两边保存同一 Git 仓库的项目，再从聊天底部的运行位置选择目标主机。项目克隆与聊天交接是两件事；仅登录相同账号或克隆仓库，不应被当作聊天已经完整迁移。参考 [官方远程连接与 Handoff 文档](https://learn.chatgpt.com/docs/remote-connections?translationFallback=zh-Hans)。
