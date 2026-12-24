# 黄金日报详情页设计稿

[OpenPencil 可编辑文件](automation-market-v004-openpencil.fig) 包含两个并排画板：

- `Gold daily - preview collapsed`：1440 × 1224，输出预览收起。
- `Gold daily - preview expanded`：1440 × 1429，输出预览展开。

两个画板均采用左侧文件树、右侧文件内容布局，主体仅保留任务文件浏览及可选输出预览。顶部保留名称、简介、版本及添加入口。

文件包含 116 个画框、92 个文字图层、22 个矢量图层，已在 OpenPencil 桌面版打开检查。使用 Inter Regular / Bold 保持字体兼容，文字度量与 HTML 原型有少量差异。

[收起状态 PNG](detail.png) · [展开状态 PNG](detail-output.png)

## 交互原型

在仓库根目录运行：

```powershell
python -m http.server 4174 --bind 127.0.0.1 --directory design/v004
```

打开 `http://127.0.0.1:4174/`，可以展开输出预览、切换 `prompt.md` / `manifest.json`、查看源码及复制文件内容。添加按钮是设计占位，不会创建任务；分享按钮复制当前原型地址。`files/` 中的两份文件是独立预览所需的示例数据。

当前设计参考 [SkillsMP 文件审阅页](https://skillsmp.com/creators/anthropics/skills/skills-frontend-design)，沿用本项目的深色视觉。输出预览为结构示例，不含实时行情或预测数值。
