# 项目规则

本文件描述 Admin Starter 的项目专属边界。通用代理工作方式见 `agent-workflow.md`，验证规则见 `quality-gates.md`。

## 目录职责

- `src/app`：应用壳、Provider、Router、菜单、主题和品牌配置。
- `src/pages`：只组合页面，允许读取路由参数、管理页面局部状态、调用 feature 暴露的 API、schema、columns 和 actions。
- `src/features`：按业务模块组织，每个模块维护自己的 DTO、Model、Mapper、API、mock、schema、columns 和 actions。
- `src/shared`：放跨业务复用能力，包括 POST-only 数据源、mock 基础设施、CRUD UI 基元、内容运营 UI 基元、工具函数、composables 和认证 session 存储。
- `docs/ai`：放 AI 执行任务前必须读取的规则、流程、契约和模板。

## 分层依赖方向

- `pages` 可以依赖 `features` 和 `shared`。
- `features` 可以依赖 `shared`。
- `shared` 不依赖任何业务 feature。
- `app` 可以组合路由、菜单、Provider 和全局配置，但不承载业务接口转换逻辑。

## 禁止项

- 页面不得直接 import DTO。
- 页面不得直接 import mock。
- 页面不得直接 import `DataSource` 或数据源 adapter。
- 页面不得散写请求 URL。
- 页面不得直接处理 DTO 到 Model 的字段转换。
- 不新增 GET、PUT、PATCH、DELETE 风格业务数据源方法。
- 不在业务模块中新增角色、菜单权限、按钮权限或细粒度路由权限。
- 不根据用户角色动态裁剪菜单、路由或按钮。
- 不把富文本 premium features 或 license key 作为默认依赖。
- 不把敏感信息写入日志、测试快照、提交信息或文档。

## 数据边界

- DTO 表示接口或 mock 返回结构，允许保留后端字段风格。
- Model 表示页面和组件使用结构，使用前端字段风格。
- Mapper 负责字段名、状态值、默认值和兼容逻辑转换。
- Mock 必须返回 DTO 形状的数据。
- 页面只使用 mapper 转换后的 model。

## 认证边界

- v0.3 已实现登录、token 持久化、HTTP token 注入、路由守卫和退出登录。
- 当前认证只判断是否登录，不包含角色、菜单权限、按钮权限或字段权限。
- 新增业务页面默认是受保护页面，不需要重复实现登录逻辑。
- 只有登录页等公开页面可以设置 `meta.public`。

## 命令规则

运行任何 Node 相关命令前先加载 nvm：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
```

项目命令统一使用 pnpm：

```bash
pnpm install
pnpm run dev
pnpm run lint
pnpm run test
pnpm run build
pnpm run test:e2e
```

不要使用 `npm install`、`npm run`、`npx`、`yarn` 或其他包管理器执行项目任务。

## 依赖规则

- 安装或调整依赖前，必须联网查询最新稳定版本和兼容性要求。
- 查询后写入明确版本号或明确 semver 范围，不写 `"latest"`。
- 修改依赖后保持 `package.json` 和 `pnpm-lock.yaml` 一致。
- 能用现有依赖解决的问题，不新增生产依赖。
