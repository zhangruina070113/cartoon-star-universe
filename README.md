# 卡通明星宇宙

这是一个使用 HTML、CSS 和原生 JavaScript 完成的 Web 课程设计。页面以卡片式角色导航展示海绵宝宝、熊出没、小马宝莉、初音未来、猪猪侠和加菲猫的文字资料、角色图集及互动操作。

## 功能

- 六个角色之间的导航切换
- 关于、趣闻、图集三个内容标签页
- 主图、缩略图和图集图片的大图预览
- 缩略图切换主图
- 角色搜索与高亮定位
- 随机角色
- 收藏、分享与邮箱格式验证
- 可记忆的明暗主题切换
- 移动端响应式布局

## 本地运行

项目无构建步骤，也没有第三方 JavaScript 依赖。可直接用任意静态服务器启动：

```bash
python -m http.server 8765
```

然后访问 <http://127.0.0.1:8765/>。

## 目录结构

```text
.
├─ assets/
│  ├─ images/                 # 课程设计原图
│  ├─ web/                    # 网页使用的 WebP 图片，隐藏角色与图集按需加载
│  └─ vendor/fontawesome/     # 本地 Font Awesome 样式与字体
├─ index.html                 # 页面入口
├─ script.js                  # 原生 JavaScript 交互
├─ styles.css                 # 页面布局与主题样式
├─ favicon.svg
└─ .nojekyll                  # GitHub Pages 静态发布标记
```

## GitHub Pages

站点发布地址：<https://zhangruina070113.github.io/cartoon-star-universe/>

## 说明

- 收藏、主题、搜索、图片预览和分享交互均在浏览器本地完成。
- 邮箱订阅只做前端格式校验，不连接后端，也不会发送邮件。
- 角色及相关图片用于课程学习展示，版权归原权利人所有。
