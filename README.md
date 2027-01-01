# UEditorPlus

[![star](https://gitee.com/mo3408/ueditorplus/badge/star.svg)](https://gitee.com/mo3408/ueditorplus)
[![star](https://img.shields.io/github/stars/mo3408/ueditorplus.svg)](https://github.com/mo3408/ueditorplus)

> 基于 UEditor 二次开发的富文本编辑器
UEditorPlus 在 UEditor 的基础上重构了界面与交互，补齐了上传、排版、地图、公式、AI 助手等现代编辑场景，同时保持原有 API 与配置方式兼容，可低成本替换现有项目中的 UEditor。

## 目录

- [功能亮点](#功能亮点)
- [快速开始](#快速开始)
- [配置说明](#配置说明)
  - [基础配置](#基础配置)
  - [自定义上传](#自定义上传)
  - [高德地图](#高德地图)
  - [天地图](#天地图)
  - [AI 智能助手](#ai-智能助手)
  - [第三方排版与公式](#第三方排版与公式)
  - [自动保存](#自动保存)
- [框架集成](#框架集成)
- [演示与示例](#演示与示例)
- [目录结构](#目录结构)
- [二次开发与构建](#二次开发与构建)
- [常见问题](#常见问题)
- [开源协议](#开源协议)

## 功能亮点

- **全新 UI 外观**：使用字体图标替换原有图片图标，工具栏与弹窗视觉统一，支持多语言（简体中文 / English）。
- **文档一键导入**：支持 Word（docx）与 Markdown（md）文档导入并转换为编辑器内容。
- **第三方排版**：内置 135 编辑器、秀米图文排版，编辑完成后可回填到编辑器内容中。
- **地图能力**：同时支持高德地图与天地图，支持城市 / 地点搜索、点击与拖动标注、动态地图（可拖动缩放）与静态图片两种插入方式，已插入地图可再次编辑。
- **公式编辑**：基于 LaTeX 的公式实时编辑与渲染。
- **AI 智能助手**：支持多家大模型驱动与流式输出，内置翻译、续写、简化、丰富内容等快捷能力，支持自定义接入。
- **上传可配置**：图片 / 视频 / 音频 / 附件上传均可对接自有接口，支持拖拽上传、粘贴上传、图片缩放与在线管理。
- **自动保存与草稿箱**：本地草稿自动保存，支持恢复与清空。
- **兼容 UEditor**：`UE.getEditor`、`getContent / setContent / execCommand` 等常用 API 保持兼容。

## 快速开始

直接使用构建产物 `dist/`（未压缩）或 `dist-min/`（压缩版）：

```html
<script id="editor" type="text/plain" style="height:360px;"></script>
<script type="text/javascript" charset="utf-8" src="ueditor.config.js"></script>
<script type="text/javascript" charset="utf-8" src="ueditor.all.js"></script>
<script type="text/javascript" charset="utf-8" src="lang/zh-cn/zh-cn.js"></script>
<script type="text/javascript">
    var ue = UE.getEditor('editor', {
        // 按需覆盖配置项
        initialFrameWidth: '100%',
        initialFrameHeight: 360
    });
</script>
```

说明：

- 引入顺序为 `ueditor.config.js` → `ueditor.all.js` → 语言包。
- `ueditor.config.js` 中的 `UEDITOR_HOME_URL` 需指向编辑器静态资源根目录（通常自动计算，跨目录引用时可手动配置）。
- 图片 / 视频 / 文件上传需要指定后端接口，见 [基础配置](#基础配置) 中的 `serverUrl`。

## 配置说明

所有配置集中在 `ueditor.config.js`，也可以在 `UE.getEditor('editor', { ... })` 实例化时按需覆盖。

### 基础配置

| 配置项 | 说明 |
| --- | --- |
| `UEDITOR_HOME_URL` | 编辑器静态资源根目录，修改路径或跨目录引用时需设置 |
| `UEDITOR_CORS_URL` | 弹窗页面等静态资源的跨域请求前缀，默认与 `UEDITOR_HOME_URL` 一致 |
| `serverUrl` | 后台上传 / 配置接口地址，默认 `/ueditor-plus/_demo_server/handle.php` |
| `loadConfigFromServer` | 是否从服务端拉取配置，默认 `true` |
| `toolbars` | 工具栏按钮布局，按二维数组分组，`"|"` 表示分隔线 |
| `toolbarShows` | 动态显隐工具栏按钮，例如 `{ "ai": false }` 隐藏 AI 按钮 |
| `toolbarCallback` | 自定义工具栏按钮点击，返回 `true` 时阻止默认行为 |
| `initialFrameWidth / initialFrameHeight` | 初始化宽度 / 高度 |
| `lang` | 语言包，默认 `zh-cn`，可选 `en` |
| `autoSaveEnable / autoSaveRestore` | 是否开启自动保存 / 初始化时是否恢复上次内容 |

示例：只保留常用工具栏

```js
toolbars: [
    ['bold', 'italic', 'underline', 'strikethrough', '|', 'forecolor', 'backcolor', '|', 'insertimage', 'map', 'tianditu', 'ai']
]
```

### 自定义上传

开启 `uploadServiceEnable` 并实现 `uploadServiceUpload`，即可接管图片、视频、音频、附件的上传逻辑：

```js
uploadServiceEnable: true,
uploadServiceUpload: function (type, file, callback, option) {
    // type: image | video | audio | attachment
    var formData = new FormData();
    formData.append('file', file);
    fetch('/api/upload?type=' + type, { method: 'POST', body: formData })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            callback.success({ state: 'SUCCESS', url: data.url });
        })
        .catch(function () {
            callback.error('上传失败');
        });
}
```

`imageConfig`、`videoConfig`、`audioConfig` 还支持 `disableUpload`、`selectCallback` 等配置，用于关闭本地上传或接入自有素材选择器。

### 高德地图

工具栏按钮 `map`（「高德地图」），配置位于 `mapConfig`：

```js
mapConfig: {
    // 高德开放平台「Web端(JS API)」Key
    // 申请地址：https://console.amap.com/dev/key/app
    key: '你的高德 Key',
    // 安全密钥：2021-12-02 之后申请的 Key 需要配合安全密钥使用
    securityJsCode: '你的安全密钥',
    // 可选：静态图 Web 服务 Key 与安全密钥（与 Web端 JS API Key 类型不同）
    // 留空时「静态地图」使用带标注的静态展示页，避免因 Key 类型不匹配导致图片无法显示
    staticMapKey: '',
    staticMapSecurityCode: '',
    // 默认城市
    city: '北京',
    // 默认缩放级别（3~18）
    zoom: 11,
    // 默认插入尺寸，0 表示使用对话框内地图尺寸
    width: 0,
    height: 0,
    // true 默认插入动态地图（可拖动缩放），false 默认插入静态图片
    dynamic: true
}
```

功能说明：

- 支持按「城市 + 地点」搜索定位，输入地点时自动联想并展示相关地点与地址列表，点击候选结果即可定位。
- 点击地图或拖动标注时自动逆地理编码，未填写公司名称 / 公司地址时自动带出当前地点名称与地址；地图左下角实时预览，点击标注弹出信息窗展示名称、封面图与地址。
- 封面图支持填写图片地址，或点击「上传」复用编辑器图片上传配置（`uploadServiceUpload` 或 `serverUrl?action=image`）。
- 标注点始终附带名称标签，预览与点击标注时均展示名称、封面图与地址。
- 支持插入动态地图（iframe，可在编辑器内拖动 / 缩放）或静态展示页；配置 `staticMapKey` 后静态模式改用高德 `v3/staticmap` 图片接口。
- 已插入的地图可点击「修改」重新打开对话框并回填原参数。

### 天地图

工具栏按钮 `tianditu`（「天地图」），配置位于 `tiandituConfig`：

```js
tiandituConfig: {
    // 天地图开放平台「浏览器端」Key
    // 申请地址：https://console.tianditu.gov.cn/ → 应用管理 → 创建新应用
    key: '你的天地图 Key',
    // 可选：地名搜索 / 地理编码 Web 服务的同源代理前缀，例如 '/api/tianditu'
    serviceProxy: '',
    // 默认城市
    city: '北京',
    // 默认缩放级别（3~18）
    zoom: 11,
    // 默认插入尺寸，0 表示使用对话框内地图尺寸
    width: 0,
    height: 0,
    // true 默认插入动态地图，false 默认插入静态图片
    dynamic: true
}
```

功能说明：

- 地图渲染使用天地图 JavaScript API 4.0（`T.Map` / `T.Marker` / `T.Control`）。
- 地名搜索与地理编码使用天地图 Web 服务（`/v2/search`、`/geocoder`），动态地图使用 `/staticimage` 生成静态图片。
- 界面与交互与高德地图板块一致：城市 / 地点搜索与输入联想、逆地理编码自动回填名称地址、封面图上传、实时信息预览卡片与点击标注信息窗、动态 / 静态切换、编辑回填。
- 密钥也可在运行时注入：引入配置前设置 `window.UEDITOR_TIANDITU_KEY = '你的天地图 Key'`，或实例化时传 `tiandituConfig: { key: '...' }`。
- 前端直连天地图 Web 服务受浏览器跨域策略影响时，可配置 `serviceProxy` 指向同源代理前缀（如 `/api/tianditu`），由后端转发到 `https://api.tianditu.gov.cn` 并托管 Key，同时规避明文 Key 暴露问题。
- 建议在天地图控制台为 Key 配置域名白名单。

### AI 智能助手

工具栏按钮 `ai`（「AI 智能助手」），配置位于 `ai` 与 `aiFunctions`：

```js
ai: {
    // 驱动：ModStart、OpenAi、DeepSeek、Anthropic、Google、Baidu、Alibaba、
    // Tencent、Huawei、ByteDance、Zhipu、Moonshot、iFlytek、Volcengine
    driver: 'OpenAi',
    driverConfig: {
        // 模型 API 地址，留空使用默认地址
        url: '',
        // 平台 Key
        key: '你的 API Key',
        // 模型名称
        model: 'gpt-4o-mini'
    }
    // 自定义接入：实现 driverRequest 即可对接任意模型服务
    // driverRequest: function (option) {
    //     // option.onStream({ code: 0, msg: 'ok', data: { text: '增量文本' } })
    //     // option.onFinish({ code: 0, msg: 'ok', data: { text: '完整文本' } })
    // }
}
```

`aiFunctions` 用于定义快捷能力（翻译、续写、简化内容、丰富内容等），每项包含 `name`、`text`、`systemPrompt`、`prompt` 与 `enable(param)`，可按业务需要增删改。

> 生产环境建议通过后端转发大模型请求，避免在前端暴露 API Key；演示页使用 `driverRequest` 模拟流式返回效果。

### 第三方排版与公式

- **135 编辑器**（`editor135Config`）：`appkey`（留空为免登录插件模式）、`url`、`syncContent`（打开时同步编辑器内容）、`replaceContent`（完成后替换全部内容或仅插入光标处）。
- **秀米排版**（`xiumiConfig`）：`iframeUrl` 指向秀米弹窗页面，一般无需修改。
- **公式**（`formulaConfig`）：`imageUrlTemplate`、`editorMode`（`plain` / `live`）、`editorLiveServer`。

### 自动保存

```js
autoSaveEnable: true,      // 开启自动保存
autoSaveRestore: false,    // 浏览器初始化时是否恢复上一次内容
// autoSaveKey: ''         // 为空时根据当前网址自动计算
```

草稿箱能力可通过 `execCommand` 调用：`get_auto_save_content`、`clear_auto_save_content`、`set_auto_save_content`、`auto_save_restore`。

## 框架集成

### Vue 3

① 安装封装组件

```shell
npm i --save vue-ueditor-wrap@3.x
# 或
yarn add --save vue-ueditor-wrap@3.x
```

② 将 UEditorPlus 资源（`dist/` 或 `dist-min/` 目录内容）复制到项目 `public/static/UEditorPlus/`

③ 注册并使用

**main.js**

```js
import { createApp } from 'vue'
import App from './App.vue'
import VueUeditorWrap from 'vue-ueditor-wrap'

createApp(App).use(VueUeditorWrap).mount('#app')
```

**App.vue**

```html
<template>
    <vue-ueditor-wrap
        v-model="content"
        editor-id="editor"
        :config="editorConfig"
        :editorDependencies="['ueditor.config.js', 'ueditor.all.js']"
        style="height:500px;"/>
</template>

<script setup>
import { ref } from 'vue'

const content = ref('<p>Hello UEditorPlus</p>')
const editorConfig = {
    // 后端服务地址
    serverUrl: '/api/path/to/server',
    UEDITOR_HOME_URL: '/static/UEditorPlus/',
    UEDITOR_CORS_URL: '/static/UEditorPlus/'
}
</script>
```

### Vue 2

```shell
npm i --save vue-ueditor-wrap@2.x
```

将资源复制到 `public/static/UEditorPlus/` 后：

```html
<template>
    <vue-ueditor-wrap
        v-model="content"
        editor-id="editor"
        :config="editorConfig"
        :editorDependencies="['ueditor.config.js', 'ueditor.all.js']"
        style="height:500px;"/>
</template>

<script>
import VueUeditorWrap from 'vue-ueditor-wrap'

export default {
    components: { VueUeditorWrap },
    data() {
        return {
            content: '<p>Hello UEditorPlus</p>',
            editorConfig: {
                serverUrl: '/api/path/to/server',
                UEDITOR_HOME_URL: '/static/UEditorPlus/',
                UEDITOR_CORS_URL: '/static/UEditorPlus/'
            }
        }
    }
}
</script>
```

### React

```shell
npm i --save react-ueditor-wrap
```

将资源复制到 `public/static/UEditorPlus/` 后：

```jsx
import RcUeditor from 'react-ueditor-wrap'

function App() {
    const handleChange = (value) => {
        console.log('RcUeditor', value)
    }
    return (
        <div style={{ margin: '0 auto', maxWidth: '800px' }}>
            <RcUeditor
                value={'<p>Hello UEditorPlus</p>'}
                ueditorUrl={'/static/UEditorPlus/ueditor.all.js'}
                ueditorConfigUrl={'/static/UEditorPlus/ueditor.config.js'}
                editorConfig={{
                    initialFrameWidth: '100%',
                    serverUrl: '/api/path/to/server',
                    UEDITOR_HOME_URL: '/static/UEditorPlus/',
                    UEDITOR_CORS_URL: '/static/UEditorPlus/'
                }}
                onChange={handleChange}/>
        </div>
    )
}

export default App
```

更多集成示例见 `_examples-integrate/`（`vue2`、`vue3`、`reactx`）。

## 演示与示例

- `dist/index.html`：构建后的完整演示页（由 `_examples/completeDemo.html` 生成），包含 135 编辑器、秀米排版、高德地图、天地图、AI 智能助手、公式与 API 调试面板。
- `_examples/`：各类功能示例，如 `simpleDemo.html`、`completeDemo.html`、`customToolbarDemo.html`、`customPluginDemo.html`、`submitFormDemo.html`、`uparsedemo.html` 等；`_examples/index.html` 为示例导航页。
- `_examples-integrate/`：Vue2 / Vue3 / React 集成工程示例。
- `_demo_server/handle.php`：演示用后端接口（PHP），实现上传与配置返回；`ueditor.config.js` 中 `serverUrl` 默认指向该文件，使用时请按实际部署目录调整。

本地预览：在项目根目录启动任意静态服务器（或 PHP 环境），访问 `/dist/index.html` 即可体验完整演示。

## 目录结构

```
ueditorplus/
├── _src/               # 开发源码（core / adapter / ui / plugins / api.js / editor.js）
├── dialogs/            # 各功能弹窗页面（image、video、map、tianditu、ai、xiumi、formula 等）
├── themes/default/     # 主题样式与字体图标（_css 源码、css 产物、images、font）
├── lang/               # 语言包（zh-cn / en）
├── plugins/            # 外部插件（demo）
├── third-party/        # 第三方依赖
├── _examples/          # 功能示例页面
├── _examples-integrate/# Vue / React 集成示例工程
├── _demo_server/       # 演示用后端接口（PHP）
├── _parse/             # 内容解析（ueditor.parse）相关源码
├── scripts/postBuild.js# 构建后处理脚本（资源指纹替换等）
├── dist/               # 构建产物（未压缩，可调试）
├── dist-min/           # 构建产物（压缩版，用于生产）
├── Gruntfile.js        # 构建任务定义
├── Makefile            # 构建命令封装
├── ueditor.config.js   # 全局配置
├── ueditor.parse.js    # 内容展示解析脚本
└── package.json
```

## 二次开发与构建

### 获取源码

```shell
git clone https://github.com/mo3408/ueditorplus.git
# 或
git clone https://gitee.com/mo3408/ueditorplus.git
# 或
git clone https://gitcode.com/mo3408/ueditorplus.git
```

### 源码开发

功能源码位于 `_src/`、`dialogs/`、`themes/default/_css/`、`lang/`，修改后需要重新构建才能在 `dist/`、`dist-min/` 中生效。示例页面可直接在 `_examples/` 下开发调试。

### 构建产物

```shell
npm install
npm run build
```

`npm run build` 等价于 `make build`，依次执行：

1. 清空 `dist/`、`dist-min/`
2. `grunt default --force`：合并 `_src` 为 `ueditor.all.js`、合并 CSS、复制弹窗与资源、生成 `dist-min`
3. `node scripts/postBuild.js`：将 `?{timestamp}` 替换为资源指纹
4. 压缩 `ueditor.all.js`，使用 Babel 转译 `dialogs/ai/ai.js` 并压缩

> Windows 环境若无 `make` 命令，可在 Git Bash 中逐条执行 `Makefile` 中的命令，或直接运行 `npm run build`（需环境支持 `make`）。

### 新增功能参考

- 工具栏按钮与弹窗注册：`_src/adapter/editorui.js`（按钮、弹窗地址、按钮组）
- 编辑已有节点回填：`_src/adapter/editor.js`
- 新增弹窗页面：`dialogs/<name>/`，并在 `lang/` 中补充文案、在 `themes/default/_css/` 中补充按钮图标与弹窗尺寸

## 常见问题

**Q：点击地图提示「未配置 Key」或地图空白？**
检查 `ueditor.config.js` 中 `mapConfig.key`（高德）或 `tiandituConfig.key`（天地图）是否已填写有效 Key，并确认 Key 的应用类型与域名白名单配置正确。高德 2021-12-02 之后申请的 Key 还需配置 `securityJsCode`。

**Q：天地图地点搜索不可用或提示检索服务失败？**
前端直连天地图 Web 服务可能被浏览器跨域拦截，请配置 `tiandituConfig.serviceProxy` 指向同源代理前缀，由后端转发到 `https://api.tianditu.gov.cn`。

**Q：上传图片 / 文件失败？**
确认 `serverUrl` 指向可用的后端接口（可参考 `_demo_server/handle.php`），或开启 `uploadServiceEnable` 并实现 `uploadServiceUpload` 对接自有上传服务。

**Q：AI 助手无返回内容？**
检查 `ai.driver`、`ai.driverConfig.key`、`ai.driverConfig.model` 配置，或通过 `driverRequest` 自定义接入并确认已正确调用 `onStream` / `onFinish`。

**Q：修改源码后页面没有变化？**
编辑器实际加载的是 `dist/` 或 `dist-min/` 下的构建产物，修改 `_src/` 等源码后需要重新执行构建。

## 开源协议

- [Apache 2.0](./LICENSE)
