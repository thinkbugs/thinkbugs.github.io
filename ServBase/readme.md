# ServBase 官网单页

ServBase 的产品落地页，发布在 GitHub Pages 的 `/ServBase/` 目录。

- `index.html`：单页内容与结构
- `assets/style.css`：设计系统、布局与响应式样式
- `assets/app.js`：滚动入场、移动端菜单、GitHub Releases 最新版本与安装包信息
- `assets/servbase.png` / `logo-256.png` / `favicon.png` / `og.png`：品牌与分享图

## 本地预览

在仓库根目录启动任意静态服务器（示例）：

```bash
node -e "const http=require('http'),fs=require('fs'),path=require('path');http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(process.cwd(),p),(e,d)=>{if(e){s.statusCode=404;return s.end('404')}const t={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png'};s.setHeader('Content-Type',t[path.extname(p)]||'application/octet-stream');s.end(d)})}).listen(8090)"
```

打开 <http://127.0.0.1:8090/ServBase/>。

## 发布

页面为纯静态资源，推送到 `main` 后由 GitHub Pages 自动构建。下载按钮会读取
`thinkbugs/ServBase` 的最新 Release，并自动指向 Windows 安装包。
