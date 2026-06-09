# Admin Starter Agent 规则

本文件是 AI 编码代理进入仓库后的最高优先级项目指令。通用工作方式见 `docs/ai/agent-workflow.md`，项目规则细节见 `docs/ai/project-rules.md`。

## 优先级

- 用户在当前对话中的显式要求优先级最高。
- 本文件优先于 `docs/ai` 下的细分文档。
- 更靠近工作目录的 `AGENTS.override.md` 可以覆盖本文件，但覆盖内容必须明确、局部、可删除。
- 如果规则之间冲突，先遵守更高优先级规则，并在回复中说明取舍和风险。

## 硬规则

- 在 WSL/nvm 环境中运行任何 Node 相关命令前，必须先执行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
```

- 包管理器统一使用 `pnpm`，不要使用 `npm install`、`npm run`、`npx` 或其他包管理器执行项目任务。
- 安装或调整依赖前必须联网查询最新稳定版本和兼容性要求，确认后写入明确版本号或明确 semver 范围，不写 `"latest"`。
- 涉及时效性信息时必须联网确认，不依赖训练知识库。
- 后台接口默认 POST-only，业务数据源只允许通过 `DataSource.post()` 发起请求。
- 页面只组合页面，不直接 import DTO、mock、请求 URL 或数据源实现。
- mock 必须返回 DTO 形状的数据，页面只使用 mapper 转换后的 model。
- v0.3 已实现登录、token 注入和路由守卫，但仍不做角色、菜单权限、按钮权限或细粒度路由权限。
- 文档和注释都用中文书写；代码命名遵循项目已有风格。
- 不要迎合用户结论。发现错误假设、技术风险或更优方案时，直接说明依据。
- 不要回滚、覆盖或删除用户已有改动，除非用户明确要求。

## Git 提交规则

- 提交信息使用中文，格式为 `type: 简短说明`。
- 常用 type 包括 `feat`、`fix`、`docs`、`test`、`refactor`、`chore`。
- 一个 commit 只包含一个逻辑变更，不混入无关格式化、构建产物、临时调试内容或未验证试验。
- 暂存前先查看 `git status --short`，暂存后先查看 `git diff --cached`。
- 不使用 `git add .` 盲目暂存；按文件或逻辑范围显式暂存。
- 需要保存中间状态时可以使用 checkpoint commit，但提交信息必须说明用途。

## 分层边界

- `src/app`：应用壳、Provider、Router、菜单、主题和品牌配置。
- `src/pages`：只负责路由页面、局部状态和 UI 组合。
- `src/features`：负责业务模型、API、mapper、mock、schema、columns 和 actions。
- `src/shared`：负责数据源、通用 UI、通用工具函数、composables 和认证 session 存储。

## AI 开发入口

开始任务前优先读取：

- `docs/ai/index.md`：AI 文档入口和任务路由。
- `docs/ai/agent-workflow.md`：通用工作方式、探索、修改、调试和汇报规则。
- `docs/ai/project-rules.md`：项目分层、禁止项和范围边界。
- `docs/ai/quality-gates.md`：测试、验收和建议补齐的自动门禁。
- `docs/adr/README.md`：需要长期保留的架构决策记录规则。

新增业务模块时额外读取：

- `docs/ai/module-generation.md`
- `docs/ai/api-contract.md`
- `docs/ai/ui-patterns.md`
- `docs/ai/task-templates.md`

## 验收要求

普通代码改动完成后至少运行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run lint
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run build
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run check:architecture
```

涉及登录、路由、列表、表单、详情页或主要用户流程时，还必须运行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test:e2e
```

如果无法运行验证命令，最终回复必须说明原因和剩余风险。

## ADR 决策记录

当变更会长期影响分层边界、依赖选择、API 契约、数据源策略、认证边界、shared 通用能力或质量门禁时，必须在 `docs/adr` 新增或更新 ADR。

普通页面字段、单个模块内部 CRUD、明确 bug 修复和纯文档措辞调整通常不需要 ADR。

## 当前范围

- v0.2 已交付 CRUD 基座、Category CRUD 示例、内容运营 UI 基元和 Article 内容运营示例。
- v0.3 已交付 README、环境变量示例、登录、token 持久化、HTTP token 注入、路由守卫和退出登录。
- 当前模板仍不是完整权限系统模板，也不绑定任何业务后端协议。
