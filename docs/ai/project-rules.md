# 项目规则

## 目录职责

- `src/pages` 只组合页面，允许读取路由参数、管理页面局部状态、调用 feature 暴露的 API 和 actions。
- `src/features` 按业务模块组织，每个模块维护自己的 DTO、Model、Mapper、API、mock、schema、columns 和 actions。
- `src/shared` 放跨业务复用能力，包括 POST-only 数据源、mock 基础设施、CRUD UI 基元、内容运营 UI 基元、工具函数和 composables。
- `src/app/config/branding.ts` 统一管理系统名称、Logo 配置和主色。

## 禁止项

- 页面不得直接 import DTO。
- 页面不得直接 import mock。
- 页面不得散写请求 URL 或数据源调用。
- 不新增 GET、PUT、PATCH、DELETE 风格业务数据源方法。
- v0.2 仍不实现登录、鉴权、权限、token 注入、路由守卫、菜单权限或按钮权限。
- Article 是内容运营示例，不允许页面直接 import DTO 或 mock。

## 命令规则

运行 Node 命令前先加载 nvm：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
```

项目命令统一使用 pnpm：

```bash
pnpm install
pnpm run lint
pnpm run test
pnpm run build
```

安装或调整依赖前，先使用 `pnpm view <package> version` 联网查询版本。
