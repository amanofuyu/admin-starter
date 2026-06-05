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
```

涉及登录、路由、列表、表单、详情页或主要用户流程时，额外运行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test:e2e
```

## 测试选择规则

- 改 mapper：必须补或更新 mapper 单测。
- 改 mock 分页、筛选、排序、状态流转：必须补或更新 mock 单测。
- 改 API 契约：必须覆盖 API 调用参数和返回 mapper 行为。
- 改 shared UI：必须补或更新组件测试。
- 改页面主流程：必须补或更新 e2e。
- 改登录、token、路由守卫：必须跑 auth e2e。
- 纯文档改动：不强制运行 Node 验证，但要检查链接、命令和规则是否一致。

## ADR 检查规则

完成前检查本次变更是否需要 ADR：

- 涉及分层边界、依赖、API 契约、数据源、认证边界、shared 通用能力、质量门禁或生成器策略时，必须新增或更新 ADR。
- ADR 必须写清背景、备选方案、决策、后果和验证方式。
- 已被替代或废弃的 ADR 不删除，只更新状态并指向后续 ADR。
- 不需要 ADR 时，最终回复可简单说明“本次为局部文档/页面/测试调整，不涉及长期架构决策”。

## 建议新增脚本

建议后续在 `package.json` 增加：

```json
{
  "scripts": {
    "verify": "pnpm run lint && pnpm run test && pnpm run build && pnpm run test:e2e",
    "check:architecture": "tsx scripts/check-architecture.ts"
  }
}
```

新增依赖前必须先联网查询最新稳定版本。若不想引入 `tsx`，也可以用原生 Node.js 编写 ESM 脚本。

## 建议自动检查项

`check:architecture` 应检查：

- `src/pages` 不直接 import `dto.ts`、`mock.ts`、`DataSource` 或数据源实现。
- `src/pages` 不散写业务请求 URL。
- `src/features/**/api.ts` 只通过 `DataSource.post()` 发起业务请求。
- `src/features/**/mock.ts` 返回 DTO 形状数据，并在 `src/features/register-mocks.ts` 注册。
- 不新增 GET、PUT、PATCH、DELETE 风格业务数据源方法。
- 不新增角色、菜单权限、按钮权限或细粒度路由权限相关字段和裁剪逻辑。
- `package.json` 不出现 `"latest"` 版本。
- 影响架构边界、依赖或契约的变更是否同步更新 `docs/adr`。

## 完成标准

- 用户目标已经实现，或阻塞原因明确且无法在当前上下文解决。
- 相关验证命令已经运行并通过。
- 变更范围清晰，没有无关格式化、临时代码或多余依赖。
- 最终回复明确说明验证结果和剩余风险。
