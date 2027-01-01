# AGENTS.md

给 agent 看的指南。面向人的说明见 [README.md](README.md)。

## 仓库是什么

minimod7go.hagicode.com 的 Astro 静态站点。**公开仓库**：不要提交密钥、私有仓库的代码或内部资料。

## 命令

```bash
pnpm run verify            # 提交前必跑
pnpm run check:registry    # 锁文件和配置里不能有私有镜像地址
pnpm run sync:mods <模组仓库目录>...
pnpm run sync:stats        # 更新订阅、最爱、浏览数
```

## 目录

- `src/pages/[...lang]/`：页面，每个页面生成中英两份。
- `src/lib/site.ts`：界面文字、游戏名称、路径函数。新增文字要同时写 `zh` 和 `en`。
- 页尾是 `@hagicode/hagilight/Footer`，页头复用它的 HagiCode 链接；对默认链接的改动都在 `src/lib/hagilight.ts`。没有启用 `hagilight()` 集成，它会带来 HagiCode 的访问统计。
- `src/content/mods/`、`src/assets/mods/`：`scripts/sync-mods.mjs` 生成，脚本每次会先清空这两个目录。
- `src/data/stats.json`：`scripts/sync-stats.mjs` 生成，不手改。部署工作流每天重新采集。
- `src/content/wiki/<模组 id>/{zh,en}.md`：手写 Wiki，固定三节（功能、使用方法、常见问题；Features、How to use、FAQ），每个收录的模组都要有，`verify` 会检查。以创意工坊线上描述为准。
- `public/affixes/stonlen/`：物品词条 Wiki 的效果图，和词缀表一起由 `Minimod7go.StonlenMods` 的 `sh scripts/update-affix-wiki.sh` 生成（每次清空重写），不手改。
- `.github/gh-pages/wrangler.jsonc`：Cloudflare 部署配置，含域名。

## 约定

- 模组列表只收录已在创意工坊公开的模组。模组基础信息由 `sync:mods` 生成，不手改。
- 未发布的模组可以先放 Wiki（2026-12-31 用户决定）：两页的 frontmatter 写 `unreleased: true`、`title`、`game`，页面在 `/wiki/<模组 id>/`，链接在模组列表页底部。发布并收录后，同一份内容显示在模组详情页。
- 允许手写 Wiki 内容（使用说明、常见问题等）。只写核实过、可以公开的事，并放在 `src/content/mods/` 和 `src/assets/mods/` 之外。
- 页面图片一律用 AVIF，动图用动画 AVIF（2026-12-31 用户决定，节省流量）。`astro:assets` 的 `Image`、`getImage` 要写 `format`；放进 `public/` 的图片先转好。例外：浏览器图标和 `og:image` 用 PNG，HagiLight 页尾头像沿用组件自带的 WebP。`verify` 只检查 `<img>` 的 `src`，CSS 背景图等要自己注意。
- 产品定位和长期约束见 [PRODUCT.md](PRODUCT.md)。
- Git：工作流形态 `local-hub-source`。在 `main` 上提交，`git push origin main` 到 NAS；`.gitea/workflows/sync-main.yml` 快进同步到 GitHub。不直接推送 GitHub，不强制推送。`gh-pages` 由 GitHub Actions 生成，不手改。
