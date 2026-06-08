# 模块生成指南

本文件用于新增业务模块。普通 CRUD 参考 `src/features/category` 和 `src/pages/category/list.vue`；内容运营模块参考 `src/features/article`、`src/pages/article/list.vue` 和 `src/pages/article/detail.vue`。

新增模块前先确认：

- 模块是普通 CRUD 还是内容运营模块。
- 字段属于 DTO、Model、搜索、列表、编辑、详情还是状态动作。
- 是否需要详情页、富文本、上传、多语言文案或 SEO。
- 是否涉及依赖变更；涉及时先联网查询最新稳定版本和兼容性要求。

## Feature 文件

每个模块至少包含：

- `dto.ts`：接口和 mock 返回结构。
- `model.ts`：页面使用的数据结构。
- `mapper.ts`：DTO 与 Model 转换。
- `api.ts`：页面可调用的业务函数。
- `mock.ts`：POST-only mock endpoint 注册。
- `search.schema.ts`：搜索表单 schema。
- `edit.schema.ts`：新增和编辑表单 schema。
- `columns.ts`：表格列和操作列。
- `actions.ts`：模块动作辅助函数。

Feature 文件职责：

- `dto.ts` 只描述接口或 mock 返回结构。
- `model.ts` 只描述页面使用结构。
- `mapper.ts` 只做 DTO 与 Model 转换，不调用 UI。
- `api.ts` 只暴露页面需要的业务函数，内部只使用 `DataSource.post()`。
- `mock.ts` 只注册 POST-only mock route，返回 DTO 形状数据。
- `schema.ts`、`columns.ts` 和 `actions.ts` 不直接访问 DTO。

## 页面文件

页面放在 `src/pages/<module>/list.vue`，只做组合：

- 使用 `SearchForm` 触发筛选。
- 使用 `DataTable` 加载分页数据。
- 使用 `SchemaForm` 承载新增和编辑表单。
- 调用 feature API 完成新增、编辑、删除和状态切换。

内容运营模块可以额外提供 `src/pages/<module>/detail.vue`：

- 详情页只读展示 model，不直接访问 DTO。
- 元信息优先使用 `DescriptionTable`。
- 富文本详情使用只读 HTML 渲染，保存和转换逻辑仍放在 feature mapper/API/mock 中。

## Mock 注册

在模块 `mock.ts` 中导出注册函数，并在 `src/features/register-mocks.ts` 调用。未注册的 mock route 必须抛出 `Mock route not registered: <url>`。

## 认证边界

v0.3 已内置登录、token 持久化、HTTP token 注入和路由守卫。新增业务模块默认是受保护页面，不需要在模块内重复实现登录逻辑。

认证只判断是否登录，不包含角色、菜单权限、按钮权限或字段权限。不要在业务模块中新增权限字段，也不要根据用户角色动态裁剪菜单或按钮。

## 模块骨架生成器

可以使用 `pnpm run gen:module` 生成固定骨架而不是业务逻辑。生成器只负责创建文件和基础测试占位，不负责猜测复杂字段含义，也不会自动修改路由、菜单或 mock 注册入口。

命令示例：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run gen:module -- --name product-category --type crud --route /product-category --menu-title 商品分类
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && pnpm run gen:module -- --name article-topic --type content --route /article-topic --menu-title 专题 --detail
```

参数：

- `--name`：模块目录名，支持 kebab-case 或 camelCase 输入。
- `--type`：模块类型，只能是 `crud` 或 `content`。
- `--route`：路由路径，必须以 `/` 开头。
- `--menu-title`：菜单标题。
- `--detail`：仅内容运营模块可选，传入后生成详情页骨架和详情路由提示。

建议输出：

- `src/features/<module>` 下的标准文件。
- `src/pages/<module>/list.vue`。
- 可选的 `src/pages/<module>/detail.vue`。
- mapper 和 mock 基础测试。
- 路由、菜单和 mock 注册提示。

## 模块生成 checklist

生成新模块前逐项检查：

- [ ] 明确模块是普通 CRUD 还是内容运营模块。
- [ ] 在 `src/features/<module>` 中创建 DTO、Model、Mapper、API、mock、schema、columns 和 actions。
- [ ] DTO 保留接口字段风格，Model 使用页面字段风格。
- [ ] Mapper 覆盖字段名、状态值和兼容逻辑转换。
- [ ] API 只暴露页面需要调用的业务函数，内部只使用 `DataSource.post()`。
- [ ] mock 返回 DTO 形状的数据，并在 `src/features/register-mocks.ts` 注册。
- [ ] 列表页放在 `src/pages/<module>/list.vue`，页面只组合 SearchForm、DataTable、SchemaForm 和业务 action。
- [ ] 页面不直接 import DTO、mock 或请求 URL。
- [ ] 新路由加入 `src/app/router/index.ts`，默认不设置 `meta.public`。
- [ ] 新菜单加入 `src/app/menu/index.ts`，不做权限判断。
- [ ] 为 mapper、mock 和关键 UI 流程补测试。
- [ ] 运行 lint、test、build；涉及页面工作流时补 e2e。
- [ ] 检查页面没有直接 import DTO、mock、DataSource 或请求 URL。
- [ ] 检查模块没有新增权限字段或权限裁剪逻辑。
