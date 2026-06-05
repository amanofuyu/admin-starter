# AI 开发文档入口

本目录用于约束 AI 在 Admin Starter 中生成、修改和验证代码。目标不是让 AI 记住所有规则，而是让任务有固定入口、边界清晰、验收可重复。

## 先读顺序

普通任务先读：

1. `AGENTS.md`
2. `docs/ai/agent-workflow.md`
3. `docs/ai/project-rules.md`
4. `docs/ai/quality-gates.md`
5. `docs/adr/README.md`

新增或修改业务模块时继续读：

1. `docs/ai/module-generation.md`
2. `docs/ai/api-contract.md`
3. `docs/ai/ui-patterns.md`
4. `docs/ai/task-templates.md`

## 任务路由

- 新增普通 CRUD：使用 `module-generation.md` 的普通 CRUD 流程，参考 `src/features/category`。
- 新增内容运营：使用 `module-generation.md` 的内容运营流程，参考 `src/features/article`。
- 新增字段：使用 `task-templates.md` 的“字段变更”模板，从 DTO、mapper、model、schema、columns、mock 和测试逐层处理。
- 调试问题：使用 `agent-workflow.md` 的调试流程，先复现再定位，不猜测式修复。
- 改 shared UI：同时读取 `ui-patterns.md` 和 `quality-gates.md`，补组件测试，必要时补 e2e。
- 改认证或路由：先确认是否仍在 v0.3 范围内，不新增角色、菜单权限、按钮权限或细粒度路由权限。
- 调整依赖：先联网查询最新稳定版本和兼容性要求，再修改 `package.json` 和锁文件。
- 架构决策：使用 `docs/adr/README.md` 判断是否需要 ADR，必要时复制 `docs/adr/0000-template.md` 创建新记录。

## 文档职责

- `agent-workflow.md`：通用代理工作方式，来自通用提示模板并适配本项目。
- `project-rules.md`：项目分层、禁止项、范围边界和命令规则。
- `api-contract.md`：POST-only、分页、DTO、Model、Mapper 和 mock 契约。
- `ui-patterns.md`：SearchForm、DataTable、SchemaForm、编辑弹窗、内容运营 UI 的组合方式。
- `module-generation.md`：新增模块的文件结构、流程和 checklist。
- `task-templates.md`：常见任务的执行模板。
- `quality-gates.md`：当前可运行验证，以及建议补齐的自动检查。
- `../adr/README.md`：长期技术决策的记录规则。

## 核心原则

- 文档负责减少 AI 决策空间，代码和测试负责阻止 AI 做错。
- 规则不要只写在自然语言里；能自动检查的规则应进入 lint、测试或脚本。
- 新增能力优先复用现有分层和 UI 基元，不为单个页面新建通用抽象。
- 架构取舍要留下原因。影响长期边界、依赖或契约的决策应写入 ADR，而不是只留在对话里。
