# UI 模式

## SearchForm + DataTable

- 搜索区域使用 `SearchForm`。
- 列表区域使用 `DataTable`。
- `SearchForm` emit `search(filter)` 后，页面调用 `DataTable.setFilter(filter)`。
- `DataTable.request(params)` 的参数必须包含 `page`、`limit`、`filter` 和 `sorter`。

## SchemaForm

- 表单 schema 放在 feature 内，例如 `features/category/edit.schema.ts`。
- v0.1 支持 input、textarea、password、number、select、date、datetime、radio、checkbox、cascader 和 custom。
- v0.1 不实现 upload 和 rich-text。
- 暴露方法：`validate()`、`getFormValue()`、`resetFields()`、`setField(path, value)`。

## 编辑流程

- 页面可以使用 Naive UI 弹窗或 `createEditDialog` / `createEditDrawer` helper 处理异步提交。
- 异步提交期间必须保持 loading 状态，并阻止关闭。
- 提交成功后刷新 `DataTable`。

## Category 示例

- 页面组合 `SearchForm`、`DataTable` 和 `SchemaForm`。
- 页面只 import feature 暴露的 API、schema、columns、actions 和 model。
- 删除、启用、禁用等动作放在 feature action 或页面局部编排中，不下沉到 shared。
