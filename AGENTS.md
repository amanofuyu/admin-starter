# Admin Starter Agent 规则

## 硬规则

- 在 WSL/nvm 环境中运行任何 Node 相关命令前，必须先执行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
```

- 包管理器统一使用 `pnpm`，不要使用 `npm install`、`npm run` 或 `npx` 执行项目任务。
- 安装或调整依赖前必须联网查询最新版本，确认后写入明确版本号或明确 semver 范围，不写 `"latest"`。
- 后台接口默认 POST-only，业务数据源只允许通过 `DataSource.post()` 发起请求。
- v0.2 仍不做登录、鉴权、token 注入、路由守卫、菜单权限或按钮权限。
- 页面只组合页面，不直接 import DTO 或 mock。
- mock 必须返回 DTO 形状的数据，页面只使用 mapper 转换后的 model。
- 文档和注释都用中文书写。

## 分层边界

- `pages`：只负责路由页面、局部状态和 UI 组合。
- `features`：负责业务模型、API、mapper、mock、schema、columns 和 actions。
- `shared`：负责数据源、通用 UI、通用工具函数和 composables。

## v0.2 范围

- 已交付 CRUD 基座和 Category CRUD 示例。
- 已交付内容运营 UI 基元：UploadField、RichTextField、I18nCopyTable、DescriptionTable。
- 已交付 Article 内容运营示例，包括列表、抽屉编辑、详情页、mock 和 e2e。
- 富文本只使用开源 CKEditor 5 包，不默认引入 premium features 或 license key。
