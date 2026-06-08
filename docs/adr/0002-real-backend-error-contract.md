# ADR-0002：真实后端错误契约和接口适配边界

- 状态：采纳
- 日期：2026-06-08
- 决策人：AI 代理
- 相关范围：`src/shared/api`、`src/features/*/api.ts`、`scripts/check-architecture.mjs`、`docs/ai`
- 替代：无

## 背景

Admin Starter 原有 `ApiResult<T>` 只定义了 `{ code, message, data }` 结构，但业务 API 直接读取 `result.data`。接入真实后端时，HTTP 200 不代表业务成功；如果 `code !== 0` 仍被页面当成成功，会导致保存、删除、发布等操作误报成功。

项目还要求页面不接触 DTO、mock、URL 或数据源，真实后端差异应被 feature 层吸收。原有架构检查可以拦截一部分明显违规，但无法阻止业务 API 绕过统一解包，也没有检查 shared 反向依赖 feature/page。

## 目标

- 统一处理 `ApiResult` 业务成功、业务失败和响应结构错误。
- 保持页面只接收 Model 和业务语义函数。
- 将接口适配差异收敛在 feature API 和 mapper。
- 增强架构脚本，降低后续 AI 生成代码绕过契约的概率。
- 不新增生产或开发依赖。

## 非目标

- 不引入完整运行时 DTO schema 校验。
- 不实现权限系统。
- 不改变 POST-only 数据源策略。
- 不引入 ESLint 自定义插件或 TypeScript AST 检查。

## 备选方案

### 方案 A：继续由各 feature API 手工判断 `code`

- 优点：改动少。
- 缺点：容易遗漏，错误处理文案和异常类型不统一。

### 方案 B：引入运行时 schema 和自定义 lint 规则

- 优点：静态和运行时保障更强。
- 缺点：需要新增依赖，模板复杂度上升，不符合当前“中等落地”的范围。

### 方案 C：共享解包函数、错误类型和文本级架构检查

- 优点：不新增依赖，能覆盖真实后端接入最主要的失败模式。
- 缺点：只校验 `ApiResult` 外层结构，架构检查仍是文本级扫描，不能替代完整 AST 静态分析。

## 决策

采纳方案 C。新增 `ApiBusinessError`、`ApiContractError` 和 `unwrapApiResult()`。所有 feature API 调用 `dataSource.post<ApiResult<T>>()` 后必须先解包，再做 mapper 或分页转换。

架构检查新增以下规则：

- feature API 必须使用 `unwrapApiResult()` 解包 `ApiResult`。
- feature API 不得直接读取 `result.data`。
- feature API 返回类型不得暴露 DTO。
- `src/shared/**` 不得依赖 `src/features/**` 或 `src/pages/**`。
- feature 模块之间不得互相依赖。

## 后果

收益：

- HTTP 200 + 业务失败不会再被误判为成功。
- 页面继续与后端字段、URL 和 `ApiResult` 隔离。
- 真实后端分页和字段差异有明确适配位置。
- 新的架构违规能在本地和 CI 中更早暴露。

成本：

- 所有 feature API 都必须显式解包，代码略有增加。
- 文本级检查存在误报或漏报，需要通过脚本测试维护。
- 接入字段复杂的真实后端时，仍需要补 mapper 和 mock 测试。

风险：

- 当前只校验 `ApiResult` 外层结构，DTO 内部字段错误仍可能在 mapper 或页面运行时暴露。
- 如果未来需要多后端成功码或多种响应包裹格式，需要新增 ADR 后再调整统一解包策略。

## 验证方式

- `export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test`
- `export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run check:architecture`
- `export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run verify`
