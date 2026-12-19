# Yilin Wen · 文艺林

[个人主页](https://wenyl16.github.io/)是一套可直接在 GitHub Pages 上运行的静态页面。双击 `index.html` 即可预览。字体、插图和论文清单都在本地，无需安装依赖。首次打开显示英文，浏览器会保存语言和配色偏好。

## 内容维护

- 在 `index.html` 中修改简历、项目、教学与招生信息。带 `data-zh` 的元素以属性保存中文、以正文保存英文。
- 按时间倒序编辑 `contents/publications.js`。每篇只保留一条记录。期刊、会议、预印本对应 `journal`、`conference`、`preprint`。
- 研究方向用 `topics` 关联。`dispatch` 对应电力系统优化与控制，`resources` 对应分布式资源与虚拟电厂，`learning` 对应物理信息机器学习。每项可选多个方向。
- 正式出版后填写出版年和 `details` 卷期页码，移除 `online`。默认从 DOI 生成链接，指定 `url` 可以直达出版平台。
- `static/css/site.css` 控制布局与配色，`static/js/site.js` 管理语言、导航和论文检索。首屏直接使用原主页照片 `static/assets/img/photo.png`。本地字体与许可位于 `static/assets/fonts/`。

## 首屏交互与论文分布

拖动三维图或按方向键可改变视角，空格键暂停或恢复旋转，Home 键复位。滑块调整任意两个等长时段之间允许转移的最大负荷。点击图注可查看模型说明及相关论文。系统开启“减少动态效果”时默认暂停。

发光截面展示给定第三时段功率调整量 P₃ 时，第一、第二时段的联合可行域。点击右上角放大按钮后，拖动 P₃ 滑块可固定截面，点击“自动”可继续扫描。图层按钮控制截面的显示，Esc 键退出放大模式。

首屏使用归一化示例，参数仅用于交互演示。以三个时段的功率调整量为坐标，将各时段独立调节的三个线段（半长 0.56）、同步调节的一个线段（各分量半长 0.32）和两两转移的三个线段（各分量半长 s）作闵可夫斯基和。几何计算见 `static/js/flexibility.js`，投影、绘图和手势操作见 `static/js/region.js`。

论文年份图从题录动态统计，随类型、研究方向和检索词更新。再次选择当前年份可取消年份筛选。

## 资料核对

2026 年 12 月 16 日依据[华北电力大学电气与电子工程学院教师页](https://electric.ncepu.edu.cn/szdw/jsxx/spdxtyjs/e2433688b7e44b0a9b12ab1ba14c5fbd.htm)和原主页整理履历、主持项目、奖项与招生信息。

[Google 学术个人主页](https://scholar.google.com.hk/citations?user=XwzOW9kAAAAJ&hl=zh-CN)的 23 条记录对应 22 项成果。PolyFormer 采用 [arXiv 修订版](https://arxiv.org/abs/2603.08283)的题名和作者顺序，另附 [Research Square 版本](https://doi.org/10.21203/rs.3.rs-10603995/v1)及[研究代码](https://github.com/wenyl16/PolyFormer)。[Electric Power Systems Research](https://doi.org/10.1016/j.epsr.2026.114401) 和 [Applied Energy](https://doi.org/10.1016/j.apenergy.2026.129041) 两篇已在线发表，当前按 2026 年 early access 展示。

题录保存在网站中，后续更新需编辑该文件。网站不会自动抓取学术主页或跟踪访问者。
