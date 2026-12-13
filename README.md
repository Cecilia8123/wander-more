# Wander More·拾光旅行
本项目是一款面向大学生和短途出游者的旅行手账 Web 应用。主要功能可概括为「手绘地图探索」和「电子旅行手账」。用户可以沿着手绘地图探索不同城市的不同景点，可收藏想去的景点，在网页便捷地规划行程。

## 项目简介
- 定位：Vue 3 前端项目
- 数据说明：目前项目是纯前端，登录只是本地演示，收藏、行程和浏览记录等个人数据会保存在当前浏览器中。清除站点数据会移除这些记录，更换设备后需要重新建立手账。

### 主要功能

1. 地图探索：从地图选择城市，在城市地图或景点列表中寻找目的地，也支持按关键词搜索、按标签筛选等。
2. 景点详情：详情页可查看景点介绍、推荐指数、门票信息、建议游玩时长和同城推荐等信息，帮助了解景点和规划行程。
3. 旅行手账：登录后可收藏景点，在「想去清单」「行程规划」「浏览记录」之间切换，按出行日期安排每天的活动。
4. 使用指南：首次打开网页时会自动显示引导，之后可点击页面顶部的「使用指南」再次查看。

## 离线快速体验
在[Releases](https://github.com/Cecilia8123/wander-more/releases) 下载`wander-more-offline.zip`，解压后双击`index.html`即可快速体验离线版，无需安装 Node.js 或启动服务器。注意需要将`offline/`、`src/`和`index.html`保留在同一目录，以便页面加载脚本、样式和图片。

## 运行源码
项目使用Vue 3、TypeScript、Vite、Vue Router、Pinia和SCSS。默认从本地JSON加载景点数据。

1. 安装Node.js 22.x及其自带的npm。
2. 克隆仓库，或在仓库首页选择`Code → Download ZIP`并解压。
3. 在包含`package.json`的目录打开终端，依次运行以下命令。
```bash
npm ci
npm run dev
```

打开终端显示的本地地址，默认是`http://localhost:5173`

| 任务 | 命令 |
| --- | --- |
| 运行测试 | `npm test` |
| 检查TypeScript类型 | `npm run type-check` |
| 校验景点数据 | `npm run check:data` |
| 构建生产版本到 `dist/` | `npm run build` |
| 在本机预览构建结果 | 构建后运行`npm run preview` |

## 源码导航
| 内容 | 位置 |
| --- | --- |
| 首页、城市、景点详情、旅行手账和404页面 | [src/views/](src/views/) |
| 页面组件与使用引导 | [src/components/](src/components/) |
| 城市和景点资料 | [cities.json](src/assets/data/cities.json) |
| 地图、景点图片与页面样式 | [src/assets/img/](src/assets/img/)、[src/styles/](src/styles/) |
| 页面路由、应用状态与数据读取 | [src/router/](src/router/)、[src/stores/](src/stores/)、[src/services/](src/services/) |
| 测试与项目检查脚本 | [tests/](tests/)、[scripts/](scripts/) |

## 其他小组成员
[@Rui0046](https://github.com/Rui0046)  
[@Synic-kfcVme50](https://github.com/Synic-kfcVme50)  
[@Hannah-next07](https://github.com/Hannah-next07)  
