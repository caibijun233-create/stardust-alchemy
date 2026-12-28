# 星屑与炼金术 · Stardust & Alchemy

LearnHarness 0.9.3 的非官方社区外观插件。以暗金线稿、天文边注和行楷标题装饰学习界面，保留正文、公式与代码各自的排版。支持中文和英文界面，完整中文界面需另外安装汉化插件。

[下载 0.9.11 安装包](https://github.com/caibijun233-create/stardust-alchemy/releases/download/v0.9.11/stardust-alchemy-0.9.11.zip) · [发布说明](RELEASE.md)

## 界面预览

![首页星图预览，展示浑天仪、月相盘、仙后座和小熊座](screenshots/home.png)

首页四角加入浑天仪、月相盘和两组星座。可在阅读外观中关闭天文边注。以下预览均使用示例数据。

### 知识图谱

![恒星与元素的示例知识图谱，展示暗金环形节点和悬停星芒](screenshots/atlas.png)

### 教学与练习

左侧是教学会话的书卷，右侧是练习会话的炼金瓶。启用动画时，书页会轻动，药滴会落入瓶口。

![新建教学会话和练习会话并排预览](screenshots/sessions.png)

### 正文、闪卡与会话笔记

![以光的折射为例，展示标题、公式、代码块、练习记录、闪卡和笔记的排版](screenshots/reading.png)

## 安装 0.9.11

1. 下载发布附件 stardust-alchemy-0.9.11.zip。无需 Node.js。社区插件可以在本机执行代码，请先核对来源和校验值。
2. 在 LearnHarness 设置的社区插件页打开已安装插件文件夹，退出应用。
3. 在该文件夹下新建 stardust-alchemy/dist，将 ZIP 内容解压到 dist。确认 manifest.json 直接位于 dist 下，assets 与它同级。
4. 启动应用，在社区插件页刷新列表。确认信任插件后允许社区插件并启用「星屑与炼金术」。

## 使用和恢复

从侧栏「阅读外观」调整字号、边注及卷面。首页、教学空会话、练习空会话各有一幅动态插画。开启系统减少动态效果或缺少 WebGL2 时显示静态插画。自选图片优先于内置图，首页局部动画只适配原始定稿。华文行楷、华文楷体使用本机字体，未安装时由系统回退。未捆绑字体。

更新前退出应用，将旧 dist 备份到插件目录外，再用新版完整替换 dist。不要覆盖同级 data。回退时退出应用，换回备份的 dist。只想恢复原界面可在设置中停用插件。卸载时停用并退出，将 stardust-alchemy 文件夹移到插件目录外，保留其中的 data 便于恢复。

## 兼容性

以 Windows 上的 LearnHarness 0.9.3 为目标。插件依赖宿主的界面结构，升级宿主后样式可能需要适配。插件后端在自身数据目录读写外观设置和自选 PNG。不提供模型服务或账号授权。角色题材来自《东方 Project》，本项目为非官方二次创作，与原作及 LearnHarness 官方无隶属关系。

## 从源码构建

在本目录运行 node build.cjs，再运行 python package.py。保留 dist 中随仓库提供的 manifest.json、backend.cjs 和 assets/flight.png。脚本在上一级目录生成 ZIP 及 SHA-256 校验文件。




