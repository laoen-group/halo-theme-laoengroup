# theme-laoen 1.0.5 主题回归测试报告

- 被测仓库：halo-theme-laoengroup（主题名 `theme-laoen`）
- 被测版本：**1.0.5**（`theme.yaml` → `spec.version`）
- 测试日期：2026-12-15
- 测试性质：真实 Halo 实例 + 真实浏览器的功能回归，结论以运行结果为准

## 一、结论摘要

| 项目 | 结果 |
| --- | --- |
| 功能回归（渲染 / 模板 / 设置 / 深色 / 响应式 / 搜索 / 留言 / 错误页 / 插件降级 / i18n / 分页） | **通过**（68 项断言，除 favicon 404 外无失败） |
| 版本一致性与交付物 | **不通过**：版本号三处不一致；上传的安装包为旧版 1.0.2 |
| 发布建议 | 修复缺陷 D-01、D-06 后可发布；D-02～D-05 建议同版本修正文档，避免验收口径与实现不符 |

主要遗留风险：本次未覆盖二级菜单渲染（Halo 2.26 主菜单接口返回扁平结构）、评论真实提交链路、搜索实际检索结果、控制台设置表单 UI 逐项点选。

## 二、测试环境与方式

| 项 | 内容 |
| --- | --- |
| Halo | 2.26.0（官方 release `halo-2.26.0.jar`），H2 内嵌库，独立工作目录 |
| JRE | Temurin 21.0.13.1+2（JRE 21） |
| 主题安装 | 以仓库工作区内容打包 zip（内容位于压缩包第一层）→ 控制台 API `themes/install` → 激活，状态 `READY`，`pageLayout.state=SUPPORTED` |
| 插件 | 初始化默认插件全部启用：PluginSearchWidget 1.7.1、PluginCommentWidget 3.1.2、PluginSitemap 1.3.0、shiki 1.3.2、PluginFeed、editor-hyperlink-card 1.9.1、ai-foundation、app-store-integration |
| 浏览器 | Google Chrome 157（headless，Playwright 驱动，1440×900 / 768×1024 / 390×844） |
| 内容数据 | 页面 6 个（about/products/contact/team/ir/esg，均选用主题自定义模板）；文章 14 篇；标签 1 个；主菜单使用 Halo 初始数据 4 项 |
| 验证手段 | HTTP 状态与 HTML 断言 + 浏览器 DOM/计算样式/localStorage/网络请求断言 + 截图 |

测试后已恢复现场：主题设置回写原始配置、主菜单回写原 4 项、插件重新启用、注入的 `page_boom.html` 与测试页面已删除。

## 三、版本与验收范围确认

| 来源 | 版本相关声明 |
| --- | --- |
| `theme.yaml` | `spec.version: 1.0.5`，`requires: ">=2.26.0"`，声明 6 个自定义页面模板 |
| `settings.yaml` | 11 个设置分组（brand / appearance / home / news / products / about / team / contact / investor_relations / esg / footer） |
| `README.md` | 软件版本 V1.0；适用 Halo 2.26.0 及以上；称设置含“八个分组”；称自定义页面 3 个 |
| `LICENSE` | 软件版本 V1.0 |
| `.uploads/theme-laoen (1).zip` | 包内 `theme.yaml` 为 **1.0.2**，缺 2 个模板 |

验收范围按仓库工作区（1.0.5）执行，并对照 `theme.yaml` 声明的 6 个页面模板、11 组设置项与 README 的功能清单。

## 四、测试执行结果

### 4.1 页面渲染

| 路由 | 结果 | 证据 |
| --- | --- | --- |
| `/` 首页 | 通过 | 200，标题「老恩集团官网 - 以数字技术，驱动产业向新」；首屏 / 数据（12、300、60、98）/ 业务矩阵 6 项 / 解决方案 3 标签 / 案例 3 项 / 新闻 3 条 / 优势 / 合作伙伴 / CTA / 页脚齐全 |
| `/about`、`/products`、`/contact`、`/team`、`/ir`、`/esg` | 通过 | 均 200，标题分别为「关于我们」「产品与服务」「联系我们」「管理团队」「投资者关系」「ESG 可持续发展」，模板差异区块正常 |
| `/archives`、`/archives/{slug}` | 通过 | 200；归档按年/月分组 10 条/页；文章页含目录、阅读时间、阅读进度、点赞/分享按钮、评论区 |
| `/categories`、`/categories/default`、`/tags`、`/tags/laoen-news`、`/authors/admin` | 通过 | 均 200，未知分类/标签落到主题 404 |
| `/no-such-page` | 通过 | 404 + 主题 404 模板（`.error-page__code=404`，标题「页面不存在」） |
| 500 异常 | 通过 | 临时注入抛错模板触发 500：主题 `error/error.html` 渲染，code=500，标题「服务异常」（测试后已清理） |

浏览器控制台：除站点未配置 favicon 导致的 `/favicon.ico` 404 外，无 JS 异常、无资源加载失败。

![首页](test-artifacts/home-desktop.png)

### 4.2 自定义页面模板注册

控制台主题详情返回 6 个页面模板，且逐一实际渲染成功：

| 模板文件 | 名称 | 渲染结果 |
| --- | --- | --- |
| `page_about.html` | 关于我们 | 200 |
| `page_products.html` | 产品服务 | 200 |
| `page_contact.html` | 联系我们 | 200 |
| `page_team.html` | 管理团队 | 200（含成员卡片 6 个、hash 详情路由） |
| `page_investor.html` | 投资者关系 | 200 |
| `page_esg.html` | ESG 可持续发展 | 200 |

### 4.3 设置项填写与留空回退

| 场景 | 结果 | 证据 |
| --- | --- | --- |
| 默认（完整配置） | 通过 | `--brand:#0052D9`、`--container-width:1200px`、新闻 3 条、统计 4 项、标签页 3 个 |
| 全部设置清空（`json-config={}`） | 通过 | 页面 200；`--brand:#0052D9`、`--container-width:1200px`、首屏文案回退默认、新闻回退 3 条；空数组区块整体不渲染（无空标题、无报错） |
| 标量留空字符串 | 通过 | 主色/容器宽/标题等空串均回退默认值，无 500 |
| 联系信息清空 | 通过 | 联系卡片 0 个、地图不渲染、表单提示“当前未配置留言接收接口，提交后将通过邮件客户端发送” |
| 外观设置生效 | 通过 | 设 `color_scheme=dark`、`card_style=solid`、`container_width=1440`、`primary_color=#E60012`：`data-default-scheme=dark`、`data-card-style=solid`、`--brand:#E60012`、`--container-width:1440px`、`meta[theme-color]=#060b16`、首屏直接深色 |
| 首屏动态网格开关 | 通过 | `show_backdrop=true` 时渲染 `hero--backdrop`，关闭时无该类 |
| Logo 设置 | 通过 | 高度 48 → `--brand-logo-height:48px`；浅色+深色双 Logo 同时渲染并按主题切换；`show_text` 开启时显示品牌中文名与英文名；未配置任何 Logo 时使用内置字标且隐藏文字 |

### 4.4 深色模式

| 场景 | 结果 | 证据 |
| --- | --- | --- |
| 手动切换 | 通过 | `html[data-theme=dark]`，`localStorage['laoen-color-scheme']=dark`，`body` 背景 `rgb(6,11,22)` |
| 刷新记忆 | 通过 | 重新加载后仍为深色 |
| 切回浅色 | 通过 | `data-theme` 属性移除 |
| 跟随系统 `auto` | 通过 | `prefers-color-scheme: dark` 时首屏即深色；浅色系统偏好时不加 `data-theme`；深/浅 Logo 随模式切换显示 |

![深色模式](test-artifacts/home-dark.png)

### 4.5 响应式布局

| 视口 | 结果 | 证据 |
| --- | --- | --- |
| 390×844 | 通过 | `scrollWidth-innerWidth=0`；导航折叠按钮 `display:flex`；点击后 `body.nav-open`、`aria-expanded=true` |
| 768×1024 | 通过 | 无横向溢出 |
| 1440×900 | 通过 | 无横向溢出、布局完整 |

![移动端](test-artifacts/home-mobile.png)

### 4.6 搜索快捷键（Ctrl/⌘+K）

| 场景 | 结果 | 证据 |
| --- | --- | --- |
| 插件启用 | 通过 | 按 Ctrl+K 打开插件 `<search-modal>`，Shadow DOM 内 `.modal__wrapper` 可见且含 `search-form`；Esc 关闭；页头搜索按钮存在（`[data-search-open]`） |
| 插件禁用 | 通过 | 搜索按钮不渲染、`window.SearchWidget` 为 undefined、Ctrl+K 无异常无弹窗 |

![搜索弹窗](test-artifacts/search-ctrl-k.png)

### 4.7 留言表单

| 场景 | 结果 | 证据 |
| --- | --- | --- |
| 必填校验 | 通过 | 空提交：`form-status is-error`「请填写带 * 的必填项，并检查邮箱格式」，必填项边框变红 |
| 邮箱格式 | 通过 | `bad-email` 被拦截 |
| 蜜罐 | 通过 | 填充隐藏字段后提交，状态不变、无请求 |
| 未配置接口 → 邮件降级 | 通过 | 提示「已为您打开邮件客户端，请确认后发送」，按钮恢复可用 |
| 配置 `form_action` 成功分支 | 通过 | 打桩接口收到 `POST /lead`，JSON 载荷 `{name, company, phone, email, message, website}`；页面提示「留言提交成功，我们会尽快与您联系」 |
| 配置 `form_action` 失败分支 | 通过 | 接口不可达时提示「提交失败，请稍后重试或直接致电联系我们」，按钮恢复可用 |
| `form_action` 留空提示 | 通过 | 配置后提示文案消失，`data-action` 正确输出 |

### 4.8 插件缺失降级

| 场景 | 结果 | 证据 |
| --- | --- | --- |
| 禁用搜索组件 | 通过 | 页头无搜索按钮，页面无相关脚本，Ctrl+K 静默无副作用 |
| 禁用评论组件 | 通过 | 文章页 `#comments/.post-comments` 整段不渲染，无残留脚本 |
| 重新启用 | 通过 | 按钮与评论区恢复，评论插件 `init` 脚本正常注入 |

### 4.9 其他

| 场景 | 结果 | 证据 |
| --- | --- | --- |
| i18n | 通过 | `?language=en` 输出英文（html `lang=en`，Skip to main content / Search / Main navigation）；`zh-CN` 中文；`zh-TW`、`es` 回退默认中文；全站 13 个路由扫描无未解析 `??key??` |
| 分页 | 通过 | `/archives/page/2` 返回第 2/2 页 4 条内容、有上一页链接 |
| 菜单 | 通过（一级） | Halo 主菜单 4 项（首页/文章/默认分类/关于）按配置渲染；二级菜单未覆盖，见第六节 |
| 团队详情 | 通过 | `#member-N` 详情整页切换、面包屑更新、返回按钮恢复列表 |
| 图片/文案 | 通过 | 内置 Logo、页脚版权与 ICP 备案、微信公众号均按设置输出 |

![404 页面](test-artifacts/error-404.png)

## 五、缺陷清单

### D-01 版本号在 theme.yaml / README / LICENSE 不一致（高，阻断发布）

**复现步骤**

```bash
cd halo-theme-laoengroup
grep -n "version:" theme.yaml          # 23:  version: 1.0.5
grep -n "软件版本" README.md LICENSE settings.yaml theme.yaml
```

**预期结果**：`theme.yaml`、`README.md`、`LICENSE` 中的版本号一致（团队发布规范要求）。

**实际结果**：`theme.yaml` 为 `1.0.5`；`README.md:6`、`LICENSE:4`、`theme.yaml:3`、`settings.yaml:3` 均写“软件版本：V1.0”，与实际发布版本不一致，无法从文档判断当前交付版本。

**定位**：`theme.yaml:23`、`README.md:6`、`LICENSE:4`、`theme.yaml:3`、`settings.yaml:3`

---

### D-02 README 描述的主题设置分组数量与实际不符（中）

**复现步骤**：对照 `README.md:20`（“主题设置包含八个分组”）与 `settings.yaml` 实际分组。

**预期结果**：文档列出的分组与设置表单一致。

**实际结果**：`settings.yaml` 共 11 个分组（新增 `team` 管理团队、`investor_relations` 投资者关系、`esg` ESG），README 仍写 8 个且未列出新增三组。

**定位**：`README.md:20`、`settings.yaml` 中 `group: team` / `group: investor_relations` / `group: esg`

---

### D-03 README 未同步 6 个自定义页面模板（中高，影响功能可发现性）

**复现步骤**：对比 `theme.yaml` 的 `customTemplates.page` 与 README 的创建页面步骤、目录结构、功能清单。

**预期结果**：README 记录全部 6 个模板及对应 slug 建议。

**实际结果**：

- `theme.yaml` 声明 6 个：关于我们、产品服务、联系我们、管理团队、投资者关系、ESG 可持续发展；
- README 创建页面表格（`README.md:28-34`）只有 3 个；
- 目录结构（`README.md:79-95`）缺 `page_team.html`、`page_investor.html`、`page_esg.html`；
- 功能清单（`README.md:60-70`）未包含管理团队、投资者关系、ESG。

实测 6 个模板均可正常渲染，说明为文档滞后，用户按 README 建站会漏掉三个新页面。

**定位**：`README.md:28-34`、`README.md:60-70`、`README.md:79-95`、`theme.yaml:28-48`

---

### D-04 Logo 高度范围三处口径不一致（中）

**复现步骤**

1. 阅读 `README.md:52`：“Logo 显示高度：默认 36px，可设置 16–120px”；
2. 查看 `settings.yaml` 对应字段校验：`required|min:16|max:56`，帮助说明“超过 48px 会被自动压到 48px”；
3. 查看 `templates/assets/css/style.css:409-410`、`422`：`min(var(--brand-logo-height, 36px), 48px)`。

**预期结果**：文档、表单校验、样式表现三者一致。

**实际结果**：README 上限 120px；表单校验上限 56px；实际渲染上限 48px。按 README 设置 56–120px 会被校验直接拦截，且 49–56px 会被静默压缩。

**定位**：`README.md:52`、`settings.yaml:51-56`、`templates/assets/css/style.css:409-410`、`422`

---

### D-05 未配置主菜单时“内置默认导航”不可达（中）

**复现步骤**

1. 通过控制台接口删除主菜单：`DELETE /api/v1alpha1/menus/primary`；
2. 浏览器（或 `Accept: text/html`）访问 `/`。

**预期结果**（`README.md:24`）：未配置菜单时显示内置默认导航（首页、产品服务、新闻资讯、关于我们、管理团队、投资者关系、ESG、联系我们）。

**实际结果**：`/` 返回 **404**，服务端日志 `NotFoundException: 404 NOT_FOUND "No primary menu found"`，来源 `run.halo.app.theme.finders.impl.MenuFinderImpl`。`templates/modules/header.html:52` 的 `th:with="primaryMenu=${menuFinder.getPrimary()}"` 先抛异常，`56-65` 行的 `th:unless` 兜底分支永远不会执行，属死代码；README 的相关描述与实测不符。

对照验证：切到官方主题 `theme-earth` 后删除主菜单，`/` 同样 404 —— 属 Halo 2.26 平台行为，但主题文档承诺的降级能力不成立。

**定位**：`templates/modules/header.html:52-65`、`README.md:24`

**建议**：README 改为“必须创建主菜单”；或改用空安全方式读取（如 `menuFinder.findByName('primary')`）后再走兜底分支。

---

### D-06 交付 zip 与当前版本不一致（高，阻断发布）

**复现步骤**

```bash
unzip -p ".uploads/dcfdb76a-..._theme-laoen (1).zip" theme.yaml | grep version
unzip -l ".uploads/dcfdb76a-..._theme-laoen (1).zip" | grep page_
```

**预期结果**：交付包为 1.0.5，包含 6 个自定义页面模板及最新设置/文案。

**实际结果**：

- 包内 `theme.yaml` 为 **1.0.2**；
- 缺少 `templates/page_esg.html`、`templates/page_investor.html`；
- `settings.yaml`（27871 字节 vs 仓库 39725 字节）、`i18n/*.properties`、`style.css`、`main.js`、`modules/header.html` 均与仓库不同；
- 共 43 个文件。

压缩包结构本身符合规范（`theme.yaml` 等位于第一层，无外层目录），问题是版本陈旧。若按该包分发/验收，ESG、投资者关系页面及相关设置与文案全部缺失。

**定位**：`.uploads/theme-laoen (1).zip`（对比仓库 `theme.yaml:23`、`templates/page_esg.html`、`templates/page_investor.html`）

## 六、未覆盖项与残余风险

| 未覆盖项 | 原因 |
| --- | --- |
| 二级/多级菜单下拉渲染 | 按 Halo 2.26 接口创建父子 MenuItem（`children` 指向子项）后，`menuFinder.getPrimary()` 返回扁平列表，子项以一级项出现，无法复现带层级的菜单结构；`modules/menu-tree.html` 的子菜单分支未验证 |
| 评论真实提交与审核 | 仅验证插件注入、评论区渲染与插件禁用后的整段隐藏，未走提交→审核→展示链路 |
| 搜索实际检索结果与排序 | 仅验证快捷键唤起与插件表单渲染，未校验搜索结果内容、空结果文案 |
| 控制台设置表单逐项点选 | 设置写入通过 `themes/{name}/json-config` 与配置 API 完成，未在控制台 UI 逐项操作（FormKit 组件行为未验证） |
| 附件上传（Logo/头像） | 未在控制台上传真实图片，Logo 场景使用已有资源 URL 验证渲染分支 |
| form_action 真实后端联调 | 使用本地打桩接口验证成功/失败分支与载荷，未接真实 CRM/表单服务 |
| SEO / Open Graph 抓取 | 仅确认页面 `<title>`、`meta description` 输出，未做社交平台抓取验证 |
| Halo 更高版本兼容 | `requires >=2.26.0`，仅在 2.26.0 验证 |
| 真机与移动端 Safari/微信内核 | 仅 Chrome 桌面内核 + 视口模拟 |
| 大数据量与性能 | 14 篇内容规模，未做 Lighthouse/首屏性能与大分页压力测试 |

残余风险：

1. 主菜单缺失导致全站 404 属平台行为（D-05），运维需保证 `primary` 菜单存在；
2. 主题依赖插件 API（`window.SearchWidget`）与 `<halo:comment>` 渲染，插件大版本升级后需回归；
3. 站点未配置 favicon 会产生 `/favicon.ico` 404 控制台报错（环境问题，非主题缺陷）；
4. Halo 初始数据自带 slug 为 `about` 的“关于”页面，与 README 建议的 `/about` 冲突：实测发布后主题模板页优先显示，但两个页面共享同一 slug，建议文档改用 `about-us` 或在 README 提示先处理初始页面。

## 七、复现与回归建议

1. 以仓库工作区内容重新打包 1.0.5（内容置于压缩包第一层），替换 `.uploads` 中的旧包；
2. 统一 `theme.yaml` / `README` / `LICENSE` 版本号，并同步 README 的分组数、6 个页面模板、Logo 高度范围与主菜单前置条件；
3. 修复 D-05 的菜单读取方式或修正 README 表述；
4. 回归重点：全部 6 个自定义页面模板、设置清空后的默认值回退、深色模式首屏、Ctrl+K、留言表单三分支（校验/mailto/form_action）、插件禁用降级、`/archives/page/2` 分页。

---

附：本报告证据截图位于 `test-artifacts/`（home-desktop.png、home-dark.png、home-mobile.png、search-ctrl-k.png、error-404.png）。

测试环境仅用于验证，未在仓库中引入任何构建脚本或依赖文件。
