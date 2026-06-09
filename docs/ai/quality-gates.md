# 质量门禁

本文件定义 AI 修改项目后的验收方式，并列出建议补齐的自动检查。当前项目已经有 lint、单元测试、构建和 e2e；后续应优先把项目硬规则变成可执行脚本。

## 当前必跑命令

运行 Node 相关命令前必须先加载 nvm：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
```

普通代码改动至少运行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run lint
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run build
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run check:architecture
```

涉及登录、路由、列表、表单、详情页或主要用户流程时，额外运行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test:e2e
```

完整验收可以运行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run verify
```

## 测试选择规则

- 改 mapper：必须补或更新 mapper 单测。
- 改 mock 分页、筛选、排序、状态流转：必须补或更新 mock 单测。
- 改 API 契约：必须覆盖 API 调用参数和返回 mapper 行为。
- 改 shared UI：必须补或更新组件测试。
- 改页面主流程：必须补或更新 e2e。
- 改登录、token、路由守卫：必须跑 auth e2e。
- 纯文档改动：不强制运行 Node 验证，但要检查链接、命令和规则是否一致。

## 测试质量规则

- 测试必须描述外部可观察行为，避免只断言内部函数被调用、私有状态变化或 mock 调用次数。
- 优先从页面、feature API、mapper、mock 数据源或 shared UI 的公共接口进入，不为测试方便暴露内部实现。
- 每个测试覆盖一个明确行为，测试名应能说明业务预期和触发条件。
- 使用 mock 时只替代不可控边界，例如外部网络、浏览器 API、时间、随机数或真实存储；不要 mock 被测模块内部协作者来制造通过。
- 新功能和 bug 修复优先按“一个失败测试、一个最小实现”的纵向切片推进；不要先批量写完整测试矩阵再批量实现。
- 回归测试必须覆盖真实失败模式；如果只能写过浅测试，应在最终回复中说明原因和剩余风险。

## 调试验证规则

- 修复 bug 前应先有可重复反馈循环，可以是单测、组件测试、e2e、请求脚本、CLI 复现或最小 harness。
- 反馈循环必须能暴露用户描述的同一个问题；如果无法复现，先记录已尝试方式并请求必要日志、录屏、HAR 或环境信息。
- 临时插桩、调试日志和一次性脚本必须在完成前清理，无法清理时说明保留原因。
- 完成修复后必须重新运行原始复现循环和新增回归测试，不能只运行无关的全量命令。

## ADR 检查规则

完成前检查本次变更是否需要 ADR：

- 涉及分层边界、依赖、API 契约、数据源、认证边界、shared 通用能力、质量门禁或生成器策略时，必须新增或更新 ADR。
- ADR 必须写清背景、备选方案、决策、后果和验证方式。
- 已被替代或废弃的 ADR 不删除，只更新状态并指向后续 ADR。
- 不需要 ADR 时，最终回复可简单说明“本次为局部文档/页面/测试调整，不涉及长期架构决策”。

## 已有脚本

`package.json` 已提供：

```json
{
  "scripts": {
    "test": "pnpm run test:unit && pnpm run test:scripts",
    "test:unit": "vitest run",
    "test:scripts": "node --test scripts/*.test.mjs",
    "check:architecture": "node scripts/check-architecture.mjs",
    "gen:module": "node scripts/gen-module.mjs",
    "verify": "pnpm run lint && pnpm run test && pnpm run build && pnpm run test:e2e && pnpm run check:architecture"
  }
}
```

脚本使用原生 Node.js ESM，不需要新增依赖。后续如果改用第三方依赖，必须先联网查询最新稳定版本。

## 自动检查项

`check:architecture` 应检查：

- `src/pages` 不直接 import `dto.ts`、`mock.ts`、`DataSource` 或数据源实现。
- `src/pages` 不散写业务请求 URL。
- `src/features/**/api.ts` 只通过 `DataSource.post()` 发起业务请求。
- `src/features/**/api.ts` 必须使用 `unwrapApiResult()` 解包 `ApiResult`。
- `src/features/**/api.ts` 不直接读取 `result.data`。
- `src/features/**/api.ts` 返回类型不暴露 DTO。
- `src/features/**/mock.ts` 返回 DTO 形状数据，并在 `src/features/register-mocks.ts` 注册。
- `src/shared/**` 不依赖 `src/features/**` 或 `src/pages/**`。
- `src/features/<module>/**` 不依赖其他 feature 模块。
- 不新增 GET、PUT、PATCH、DELETE 风格业务数据源方法。
- 不新增角色、菜单权限、按钮权限或细粒度路由权限相关字段和裁剪逻辑。
- `package.json` 不出现 `"latest"` 版本。

## 最终自检

最终回复前必须确认：

- 是否先理解了相关项目结构、调用方、测试和文档。
- 是否说明了关键假设，尤其是用户未明确但实现必须选择的规则。
- 是否保护了不变量、唯一性规则和状态流转。
- 是否覆盖了正常路径、边界条件、错误路径和当前项目实际存在的登录态边界。
- 是否避免了无关重构、无关格式化和元数据噪音。
- 是否没有擅自引入依赖、环境变量、接口字段或配置。
- 是否没有违反页面、feature、shared 和 app 的分层边界。
- 如果影响架构边界、依赖或契约，是否同步更新 `docs/adr`；该项是人工自检，不由 `check:architecture` 可靠判断。
- 是否运行了相关验证命令，或说明了无法运行的原因。
- 是否明确了剩余风险、未验证范围和建议后续动作。

## 不接受的行为

以下行为应中止并要求重做：

- 没读相关代码或文档就直接大改。
- 只实现正常路径，不处理空数据、错误、禁用、提交中或边界条件。
- 自动发明不存在的 API、DTO 字段、配置、环境变量或依赖。
- 页面直接 import DTO、mock、`DataSource`、数据源 adapter 或散写请求 URL。
- 业务 API 绕过 `DataSource.post()`，或新增 GET、PUT、PATCH、DELETE 风格业务数据源方法。
- mock 返回非 DTO 形状数据，导致页面偶然依赖后端字段。
- 为了通过测试而删除测试、放宽关键断言或只验证内部实现细节。
- 静默吞掉错误，导致失败路径不可见。
- 擅自引入生产依赖、替换架构或改变长期边界但没有 ADR。
- 擅自新增角色、菜单权限、按钮权限或细粒度路由权限。
- 忽略登录态、唯一性、状态流转、失败模式和敏感信息保护。
- 最终只说“完成了”，但没有验证命令、结果和剩余风险。

## 完成标准

- 用户目标已经实现，或阻塞原因明确且无法在当前上下文解决。
- 相关验证命令已经运行并通过。
- 变更范围清晰，没有无关格式化、临时代码或多余依赖。
- 最终回复明确说明验证结果和剩余风险。
