# AI 任务模板

本文件给 AI 执行常见任务时使用。任务模板不是替代思考的清单，而是防止漏掉分层、测试和验收。

## 新增普通 CRUD 模块

先读：

- `docs/ai/module-generation.md`
- `docs/ai/api-contract.md`
- `docs/ai/ui-patterns.md`
- `src/features/category`
- `src/pages/category/list.vue`

执行：

- 明确模块名、字段、搜索项、列表列、编辑字段和状态动作。
- 创建 `src/features/<module>` 下的 DTO、Model、Mapper、API、mock、schema、columns 和 actions。
- 创建 `src/pages/<module>/list.vue`，页面只组合 feature 暴露的能力。
- 在 `src/features/register-mocks.ts` 注册 mock。
- 在 `src/app/router/index.ts` 和 `src/app/menu/index.ts` 增加路由和菜单。
- 补 mapper、mock 和关键 UI 流程测试。
- 运行 lint、test、build；涉及完整页面流程时运行 e2e。

## 新增内容运营模块

先读：

- `docs/ai/module-generation.md`
- `docs/ai/ui-patterns.md`
- `src/features/article`
- `src/pages/article/list.vue`
- `src/pages/article/detail.vue`

执行：

- 明确封面、富文本、SEO、多语言文案、状态流转和详情页展示需求。
- 复用 UploadField、RichTextField、I18nCopyTable 和 DescriptionTable。
- 保持富文本只使用开源 CKEditor 5 包，不默认引入 premium features 或 license key。
- 正文保存、详情展示和兼容转换放在 mapper、API 或 mock 中，不放在页面里。
- 补 mapper、mock、列表编辑流程和详情页 e2e。

## 字段变更

先确认字段属于 DTO、Model、表单、列表、搜索、详情还是状态动作。

执行：

- DTO 保留接口字段风格。
- Model 使用页面字段风格。
- mapper 负责字段名、默认值、状态值和兼容逻辑转换。
- schema 只描述表单字段，不放接口转换逻辑。
- columns 只描述列表展示和操作，不直接访问 DTO。
- mock 返回 DTO 形状。
- 更新 mapper 和 mock 单测。

## 调试 bug

执行：

- 先复现问题，记录命令或页面操作。
- 阅读失败路径上的页面、feature、shared UI、mock/API 和测试。
- 区分症状、根因和修复手段。
- 能写测试时先补失败测试，再做最小修复。
- 修复后重新运行能证明问题已解决的命令。

## 调整依赖

执行：

- 联网查询最新稳定版本和兼容性要求。
- 说明为什么需要依赖，以及是否可以用现有工具替代。
- 新增、替换或移除生产依赖时，按 `docs/adr/0000-template.md` 记录 ADR。
- 修改 `package.json` 时写明确版本号或明确 semver 范围，不写 `"latest"`。
- 使用 pnpm 更新锁文件。
- 运行 lint、test、build。

## 架构决策

适用：

- 分层边界、依赖方向、API 契约、数据源策略、mock 策略、认证边界、shared 通用能力、质量门禁或生成器策略发生变化。

执行：

- 先读 `docs/adr/README.md`。
- 查找现有 ADR，确认是新增决策还是替代旧决策。
- 复制 `docs/adr/0000-template.md`，使用下一个四位编号创建新 ADR。
- 写清背景、目标、非目标、备选方案、决策、后果、验证方式和后续动作。
- 如果替代旧 ADR，更新旧 ADR 状态为 `替代`，并指向新 ADR。
- 在最终回复中说明新增或更新的 ADR 文件。

## 发布前检查

执行：

- 检查 `git diff`，确认没有无关改动。
- 运行 lint、test、build。
- 涉及页面主流程时运行 e2e。
- 检查本次变更是否需要新增或更新 ADR。
- 检查 README、AGENTS 和 docs/ai 是否需要同步更新。
- 最终说明改动范围、验证命令和剩余风险。
