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
pnpm run sync:mods ../Minimod7go.{DuckyMods,StonlenMods,TerrariaMods,IsaacMods,BrotatoMods}
```

命令每次会清空上面两个目录再重新生成，所以要一次传入全部模组仓库，漏掉的仓库里的模组会从网站上消失（脚本会列出这次少掉的条目）。

脚本读取各模组的 `workshop/workshop.json`（泰拉瑞亚模组是 `workshop/titles.json`），只收录 Steam 公开接口能查到的公开条目。泰拉瑞亚模组会收录 `workshop/screenshots/` 里的全部图片，同步后要和创意工坊页面核对，别带上废弃的旧图。本仓库是公开的，模组源码仓库不是，所以不要在这里放创意工坊页面上没有的内容。

## 订阅数据

首页按订阅数排序，模组卡片和详情页显示订阅、最爱、浏览三个数。`pnpm run sync:stats` 从 Steam 公开接口（不需要密钥）读取已收录模组的数值，写到 `src/data/stats.json`。部署工作流每天北京时间 06:17 运行一次并重新发布，采集失败时线上保留上一次的页面。每日采集的结果只进发布产物，不提交回仓库；仓库里的 `stats.json` 供本地构建使用。

## 发布

1. 推送到 `main`。
2. `.github/workflows/deploy-gh-pages.yml` 构建并检查，把 `dist/` 和 `wrangler.jsonc` 推到 `gh-pages` 分支。Pull Request 只构建，不发布。
3. Cloudflare Workers Builds 监听 `gh-pages`，运行 `npx wrangler deploy`，发布到 <https://minimod7go.hagicode.com>。

### Cloudflare 配置

Worker 名为 `minimod7go-site`，已连接本仓库：生产分支 `gh-pages`，构建命令留空，部署命令 `npx wrangler deploy`，预览关闭。域名写在 `.github/gh-pages/wrangler.jsonc` 的 `routes` 里。

重新连接仓库时，GitHub 账号授权要在 Cloudflare 控制台里做（Workers & Pages → Worker → Settings → Builds → Connect），其余设置可以用 `cf builds` 完成。

## 许可证

代码按 [MIT](LICENSE) 发布。游戏名称和游戏画面的权利归各游戏的权利人所有。
