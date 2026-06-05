# UI 模式

本文件描述页面组合方式。页面应只组合 feature 暴露的 API、schema、columns、actions 和 model，不直接访问 DTO、mock、DataSource 或请求 URL。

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
- 提交失败时保留用户输入，并展示错误反馈。
- 编辑表单的数据准备、默认值和 DTO 兼容逻辑放在 mapper、API 或 feature action 中，不放在页面里。

## 状态覆盖

页面和组件应覆盖：

- 加载中。
- 空数据。
- 错误反馈。
- 提交中。
- 禁用状态。
- 删除、发布、下线等危险或状态变更动作的确认。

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

## Shared UI 修改规则

- 改 `shared/ui` 时优先保持现有 props、emit 和插槽语义。
- 新增通用能力前确认至少两个业务场景会复用。
- 组件测试应覆盖用户可见行为，不只覆盖内部实现。
- 不为单个页面需求把业务概念下沉到 shared。
