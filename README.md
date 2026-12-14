# 个人作品集 · GitHub Pages 发布包

本包是完整静态网站，无需安装依赖或构建。打开 index.html 即可本地预览；窝友自驾预览.html、叮咚买菜预览.html 可直接打开对应机模。

## GitHub 部署

1. 解压本部署 ZIP，将 index.html 与所有子文件夹一起上传到仓库根目录。不要把 ZIP 本身当作页面文件上传。
2. 仓库 Settings → Pages → Build and deployment → Source 选择 Deploy from a branch。
3. 选择你的发布分支（通常是 main）和 / (root)，保存。待 GitHub 部署完成后访问仓库 Pages 地址。

步骤依据：[GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 文件分类

- js/：作品集、两个交互原型和资源加载脚本。
- css/：网站、iPhone 17 机模及原型样式。
- images/：人物原图、生活照片、作品长图、叮咚界面 WebP，以及窝友图片资源包。
- svg/：SVG 图标与窝友 SVG 向量资源包。
- media/：首页人物转场原视频、九段压缩后的奖励动效。
- phone/、woyou/：两个交互原型 HTML。
- tools/：素材导出/重新打包脚本；README 与素材说明均为 MD 格式。

## 压缩说明

为控制文件数量，85 张作品切片已按原顺序无缝合成 11 张长图，显示宽度与版式保持。图片采用 WebP，作品长图像素宽度为 1440；手机界面保留适合 375×812 视口的分辨率。九段奖励视频重新编码压缩，首页 IP 角色原图与转场原视频字节不变。

窝友的零散图片与 SVG 分别保存在 images/woyou-images.js、svg/woyou-icons.js，浏览器自动还原为图片/SVG；SVG 保留向量内容。详见 素材说明.md。单独素材 ZIP 也按这两个目录分类，不需要上传到 Pages。

两个项目的 iPhone 17 机模、自动适应宽高、生活切片、作品查看器与本地演示交互均包含。本地演示不连接支付、聊天或真实活动后台。

原工程保留在原目录，此文件夹是专用发布副本。不要把测试截图、旧资源、素材导出目录或 node_modules 加进部署目录，以免超过体积/数量上限。
