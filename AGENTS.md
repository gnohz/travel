# Travel 开发约定

- 本仓库根目录是 `travel`；`sedona-2026` 是其中一次旅行的网站，后续旅行在根目录下并列新增。
- 默认在 Lambda 的项目克隆中开发，Mac Mini 是同步副本。连接与路径信息见未跟踪的 `.local/development-environment.md`。
- 在其他机器开始修改前，先检查工作区；干净时 `git pull --ff-only`。切换机器前提交并推送，切换后先拉取。
- 保留未提交更改；不要为同步使用强制推送、`git reset --hard` 或删除他人工作。
- 修改应用源码或行程数据后运行 `npm test` 和 `npm run build`，确保网站与 PDF 同步；纯文档修改不需要重复构建。
- 对外网站与 PDF 只保留旅行者需要的内容，不写入 ChatGPT 对话、查证过程、内部纠错或运维说明。
- 内部开发与连接记录放在 `.local/`，不纳入公开仓库。
