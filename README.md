# Admin Starter

Admin Starter 是一个面向 AI 主开发的 Vue 3 后台模板。它提供清晰的分层、POST-only 数据源、可变 mock、通用 CRUD UI、内容运营示例、AI 开发文档入口，以及 v0.3 的登录、token 和路由守卫基础设施。

它不是完整权限系统模板：当前不做角色、菜单权限、按钮权限、细粒度路由权限，也不绑定任何业务后端协议。

## 技术栈

- Vue 3、Vite、TypeScript、Vue Router、Pinia。
- Naive UI 负责后台组件，Tailwind CSS 负责布局和细节样式。
- Axios 负责 HTTP 数据源。
- Vitest、Vue Test Utils、Playwright 负责单元测试和 e2e。
- CKEditor 5 只用于 `RichTextField`，默认不引入 premium features 或 license key。

## 目录结构

- `src/app`：应用壳、Provider、Router、菜单、主题和品牌配置。
- `src/pages`：只组合路由页面、局部状态和 UI，不直接 import DTO 或 mock。
- `src/features`：按业务模块维护 DTO、Model、Mapper、API、mock、schema、columns 和 actions。
- `src/shared`：放 POST-only 数据源、mock 基础设施、通用 UI、工具函数、composables 和认证 session 存储。
- `docs/ai`：给 AI 执行任务时读取的工作流、项目规则、API 契约、UI 模式、质量门禁和任务模板。
- `docs/adr`：记录长期影响架构、依赖、接口契约和协作方式的技术决策。

## AI 开发文档

AI 开始任务前先读 `AGENTS.md` 和 `docs/ai/index.md`。`docs/ai` 下的文档按职责拆分：

- `agent-workflow.md`：通用代理工作方式、探索、修改、调试和汇报规则。
- `project-rules.md`：项目分层、禁止项、范围边界和命令规则。
- `module-generation.md`：新增普通 CRUD 或内容运营模块的生成流程。
- `api-contract.md`：POST-only、分页、DTO、Model、Mapper 和 mock 契约。
- `ui-patterns.md`：SearchForm、DataTable、SchemaForm、编辑弹窗和内容运营 UI 的组合方式。
- `quality-gates.md`：测试选择规则、必跑命令和建议补齐的自动架构检查。
- `task-templates.md`：新增模块、字段变更、调试、依赖调整和发布前检查模板。

项目规则不要只依赖自然语言记忆。能自动检查的规则已进入 lint、测试或 `check:architecture` 脚本。

涉及长期架构取舍时，按 `docs/adr/README.md` 新增 ADR。普通页面字段调整、单模块 CRUD 和明确 bug 修复不需要 ADR。

## 数据源

业务请求统一通过 `DataSource.post()` 发起，保持 POST-only。业务模块不得在页面中散写 URL，也不得新增 GET、PUT、PATCH、DELETE 风格的数据源方法。

通过环境变量切换 mock 或 http：

```bash
VITE_DATA_SOURCE=mock
VITE_API_BASE_URL=https://example.com/api
```

- `mock`：使用内存 mock route，适合本地开发和 e2e。
- `http`：使用 Axios 请求 `VITE_API_BASE_URL`，并在有 token 时自动注入 `Authorization: Bearer <token>`。

## 登录

mock 登录账号：

```txt
admin / admin123
```

认证接口保持 POST-only：

- `POST /auth/login`
- `POST /auth/profile`
- `POST /auth/logout`

登录会话保存在 `localStorage`，key 为 `admin-starter.auth-session`。登录只代表认证状态，不包含权限字段；菜单仍固定展示 Category 和 Article。

## Demo 模块

- Category：普通 CRUD 示例，覆盖搜索、新增、编辑、删除、启用和禁用。
- Article：内容运营示例，覆盖封面、富文本、SEO、多语言文案、详情页、发布和下线。

新增普通 CRUD 模块时参考 `src/features/category` 和 `src/pages/category/list.vue`。新增内容运营模块时参考 `src/features/article`、`src/pages/article/list.vue` 和 `src/pages/article/detail.vue`。

也可以使用模块骨架生成器创建标准文件：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run gen:module -- --name product-category --type crud --route /product-category --menu-title 商品分类
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run gen:module -- --name article-topic --type content --route /article-topic --menu-title 专题 --detail
```

生成器只创建 feature、页面和基础测试骨架，不自动修改路由、菜单或 mock 注册入口；命令输出会提示需要手工注册的位置。

## 命令

在 WSL/nvm 环境中运行任何 Node 相关命令前，先显式加载 nvm：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
```

项目统一使用 pnpm：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm install
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run dev
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run lint
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test:scripts
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run build
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test:e2e
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run check:architecture
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run verify
```

不要使用 `npm install`、`npm run` 或 `npx` 执行项目任务。

## 依赖版本规则

安装或调整依赖前必须联网查询最新版本，例如：

```bash
pnpm view vue version
```

确认后写入明确版本号或明确 semver 范围，不要在 `package.json` 写 `"latest"`。

## 验收

自动验收：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run lint
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run build
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run test:e2e
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run check:architecture
```

完整验收可直接运行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run verify
```

人工验收：

- 未登录访问 `/category`、`/article` 或 `/article/:id` 会跳转到 `/login`。
- 使用 `admin / admin123` 登录后进入目标页面。
- `/category` 完整 CRUD 可用。
- `/article` 和 `/article/:id` 完整内容管理流程可用。
- 点击退出后清除本地会话并回到登录页。
