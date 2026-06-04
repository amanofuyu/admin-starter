# UI 模式

## SearchForm + DataTable

- 搜索区域使用 `SearchForm`。
- 列表区域使用 `DataTable`。
- `SearchForm` emit `search(filter)` 后，页面调用 `DataTable.setFilter(filter)`。
- `DataTable.request(params)` 的参数必须包含 `page`、`limit`、`filter` 和 `sorter`。

## SchemaForm

- 表单 schema 放在 feature 内，例如 `features/category/edit.schema.ts`。
- v0.2 支持 input、textarea、password、number、select、date、datetime、radio、checkbox、cascader 和 custom。
- UploadField、RichTextField 和 I18nCopyTable 通过 custom 字段接入，业务模块负责在 schema 中注入必要 props。
- 暴露方法：`validate()`、`getFormValue()`、`resetFields()`、`setField(path, value)`。

## 编辑流程

- 页面可以使用 Naive UI 弹窗或 `createEditDialog` / `createEditDrawer` helper 处理异步提交。
- 异步提交期间必须保持 loading 状态，并阻止关闭。
- 提交成功后刷新 `DataTable`。

## Category 示例

- 页面组合 `SearchForm`、`DataTable` 和 `SchemaForm`。
- 页面只 import feature 暴露的 API、schema、columns、actions 和 model。
- 删除、启用、禁用等动作放在 feature action 或页面局部编排中，不下沉到 shared。

## Article 示例

- 列表页组合 `SearchForm`、`DataTable`、`SchemaForm` 和 Naive UI 抽屉。
- 新增和编辑在 `/article` 抽屉内完成，`/article/:id` 只做详情展示。
- Article schema 使用 UploadField 管理封面、RichTextField 管理正文、I18nCopyTable 管理多语言文案。
- 富文本使用开源 CKEditor 5，默认不引入 premium features，也不要求 license key。
- CKEditor 通过 Article 编辑表单异步加载，避免影响 Category 等普通 CRUD 页面首屏。
