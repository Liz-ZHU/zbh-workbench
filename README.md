# 总办会工作台 · GitHub Pages 演示版

这是可部署的静态演示站。页面、浏览器运行库和脱敏文书模板均随包提供。

## 发布到 GitHub Pages

1. 解压 ZIP，把解压后的所有文件与文件夹上传或提交到 GitHub 仓库的 `main` 分支根目录。确认根目录下直接可见 `index.html`，并保留 `.nojekyll`。使用 Finder 时可按 Command + Shift + . 显示点号开头的文件。
2. 在仓库的 **Settings → Pages → Build and deployment** 选择 **Deploy from a branch**，分支选 `main`，目录选 `/(root)`，然后保存。
3. 等 Pages 显示部署成功后打开站点地址。首次登录会加载本包自带的浏览器运行库，可能比随后打开慢一些。

[GitHub Pages 发布来源说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 演示操作

登录页打开时账号和密码为空。展开「演示身份」并选择姓名，填入后点击「登录」。也可手动输入，七个演示账号统一使用密码 `Meeting2026`。

| 身份 | 登录账号 |
|---|---|
| 申报人 · 林小禾 | `applicant01@demo.com` |
| 申报人 · 周嘉宁 | `applicant02@demo.com` |
| 财务部审批人 · 赵明远 | `finance@demo.com` |
| 合规部审批人 · 许清宁 | `compliance@demo.com` |
| 战客部审批人 · 顾文舟 | `business@demo.com` |
| 人力部审批人 · 唐晓晴 | `hr@demo.com` |
| 管理员 · 陈晓宁 | `admin@demo.com` |

退出登录后可切换角色，浏览器中原有的演示议题会随账号更新继续保留。参会名单默认勾选陆明川（主持人）、林静仪（出席人）和陈晓宁（会务记录人），其余人员按需勾选。

- **会前**：申报人上传材料并提交部门征集 → 职能部门填写意见 → 申报人确认征集完毕 → 管理员审核、编排并提交会议。
- **会后**：管理员补录会议纪要或记录 → 申报人提交查阅申请 → 管理员核对邮件并预览 Word 版纪要 → 二次确认批复 → 申报人下载纪要 PDF。单议题申请遇到无法摘取的上传版纪要时，邮件预览会提示确认后发送整场纪要。

演示记录和上传文件保存在当前浏览器。清除该站点的数据后，页面会重新初始化演示记录。公邮、查阅批复邮件和企微预约均为模拟，可查看生成的附件。Word 文件使用脱敏模板，PDF 使用浏览器内的文档排版，显示细节可能与本机工作台导出的 PDF 不同。

如需本机预览，可在解压目录运行 `python3 -m http.server 8000`，然后访问 `http://localhost:8000/`。请用 HTTPS 或 localhost 打开，以启用站点的 Service Worker。

## 文件

- `index.html` 是登录入口，其他 HTML 是各角色页面。
- `worker.js` 和 `demo-bootstrap.js` 在浏览器接管页面的业务请求。
- `workbench-runtime.zip` 内含业务代码、模拟数据、脱敏模板和浏览器内的导出组件。
- `vendor/` 提供自带的 Pyodide 运行库及许可证。
