# 模块生成指南

新增一个普通 CRUD 模块时，参考 `features/category` 的结构。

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

## 页面文件

页面放在 `src/pages/<module>/list.vue`，只做组合：

- 使用 `SearchForm` 触发筛选。
- 使用 `DataTable` 加载分页数据。
- 使用 `SchemaForm` 承载新增和编辑表单。
- 调用 feature API 完成新增、编辑、删除和状态切换。

## Mock 注册

在模块 `mock.ts` 中导出注册函数，并在 `src/features/register-mocks.ts` 调用。未注册的 mock route 必须抛出 `Mock route not registered: <url>`。
