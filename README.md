# minimod7go.hagicode.com

minimod7go 的网站，展示我们做的游戏模组、游戏截图和介绍。中文在 `/`，英文在 `/en/`。

技术栈：Astro 7（静态输出）、Tailwind CSS 4、TypeScript、pnpm 12、Node.js 24。页尾使用 HagiLight 的共享组件。

## 本地运行

```bash
pnpm install
pnpm run dev       # 开发服务器
pnpm run verify    # astro check、构建、检查页面和站内链接
```

## 内容

- `src/content/mods/*.json` 和 `src/assets/mods/`：由脚本生成，不要手改。
- `src/lib/site.ts`：游戏名称和界面文字。

模组发布或修改后，用本机的模组仓库重新生成：

```bash
pnpm run sync:mods ../Minimod7go.DuckyMods ../Minimod7go.StonlenMods
```

脚本读取各模组的 `workshop/workshop.json`，只收录 Steam 公开接口能查到的公开条目。本仓库是公开的，模组源码仓库不是，所以不要在这里放创意工坊页面上没有的内容。

## 发布

1. 推送到 `main`。
2. `.github/workflows/deploy-gh-pages.yml` 构建并检查，把 `dist/` 和 `wrangler.jsonc` 推到 `gh-pages` 分支。Pull Request 只构建，不发布。
3. Cloudflare Workers Builds 监听 `gh-pages`，运行 `npx wrangler deploy`，发布到 <https://minimod7go.hagicode.com>。

### 首次接通 Cloudflare

只需做一次：

1. 在 GitHub 上给 `minimod7go` 组织安装 [Cloudflare Workers and Pages](https://github.com/apps/cloudflare-workers-and-pages) 应用，授权本仓库。
2. 在 Cloudflare 控制台的 Workers & Pages 里导入本仓库，Worker 名填 `minimod7go-site`，生产分支选 `gh-pages`，构建命令留空，部署命令用 `npx wrangler deploy`。
3. 第一次部署会按 `wrangler.jsonc` 里的 `routes` 创建域名记录和证书。

## 许可证

代码按 [MIT](LICENSE) 发布。游戏名称和游戏画面的权利归各游戏的权利人所有。
