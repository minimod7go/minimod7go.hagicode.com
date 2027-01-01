# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

主要访客是《逃离鸭科夫》《深空当铺：可能是偷的》《泰拉瑞亚》和《以撒的结合：重生》的玩家。他们来这里浏览我们的模组、看效果，以后还会查用法。

## Product Purpose

公开展示 minimod7go 自己做的模组。网站现在是浏览模组的展示架，以后也要作为这些模组的 Wiki，两项功能都要做。

按优先级，做成什么样算成功：

1. 访客能看到我们作品的全貌。
2. 网站能聚拢社区。这一项同样重要，排在第二。

## Positioning

这是 minimod7go 为自己的模组做的展示架和 Wiki，跨多款游戏，只收录我们自己的作品。

## Operating Context

- 模组发布在 Steam 创意工坊，访客到创意工坊订阅。
- 社区入口是 QQ 群 755123281 和 HagiCode Discord，放在导航和首页模组陈列架上方。网站仓库的 GitHub Issues 接收问题反馈。
- 中文页面在 `/`，英文页面在 `/en/`。

## Capabilities and Constraints

- 现有页面：首页、模组列表、模组详情、图片、关于和 404。
- 模组的基础信息（标题、摘要、预览图、截图、发布日期）由 `scripts/sync-mods.mjs` 从公开的创意工坊条目生成，不手改。
- Wiki 允许手写内容，例如使用说明和常见问题（在 `src/content/wiki/`，每个模组中英各一页）。手写内容和生成内容要分开存放，因为同步脚本每次会清空 `src/content/mods/` 和 `src/assets/mods/`。
- 仓库是公开的，模组源码仓库不是。手写内容只写可以公开的信息。
- 节省流量：页面图片（含动图）一律用 AVIF。
- 静态网站：Astro、Tailwind CSS、TypeScript，经 `gh-pages` 分支发布到 Cloudflare。
- 尚未确定：Wiki 是否需要更多类型的内容、是否需要搜索。

## Brand Commitments

- 名称是 minimod7go。
- 沿用现有的组织头像（戴游戏耳机的 Hagicode 猫）。
- 沿用与 HagiCode 的关联：页头的 HagiCode 链接和 HagiLight 页尾。不启用 `hagilight()` 集成，因此不带 HagiCode 的访问统计。

## Evidence on Hand

- 已公开模组的标题、摘要、预览图和游戏截图：`src/content/mods/`、`src/assets/mods/`。
- 组织头像：`public/avatar.png`。
- 订阅、最爱、浏览数：`src/data/stats.json`，来自 Steam 公开接口。
- 没有用户评价或媒体报道，不得编造。

## Product Principles

1. 先让访客看到全部作品，再引导他们参与社区。
2. 中英对等：每个页面、每段文字都有两份。
3. 事实有出处：模组基础信息来自创意工坊，手写内容只写核实过、可以公开的事。
4. 网站要能从展示架长成 Wiki，新增内容不能依赖会被同步脚本清空的目录。
