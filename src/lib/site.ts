import { QQ_GROUPS } from '@hagicode/hagilight-core/qq-group';

// Site-wide text and data. Chinese is served at /, English at /en/.
export const LOCALES = ['zh', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const GAME_IDS = ['duckov', 'probably-stolen', 'terraria', 'isaac'] as const;
export type GameId = (typeof GAME_IDS)[number];

export const GAMES: Record<GameId, Record<Locale, string>> = {
  duckov: { zh: '逃离鸭科夫', en: 'Escape from Duckov' },
  'probably-stolen': { zh: '深空当铺：可能是偷的', en: 'Probably Stolen' },
  terraria: { zh: '泰拉瑞亚', en: 'Terraria' },
  isaac: { zh: '以撒的结合：重生', en: 'The Binding of Isaac: Rebirth' },
};

export const GITHUB_URL = 'https://github.com/minimod7go';
export const workshopUrl = (id: string) => `https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`;

export const UI = {
  zh: {
    lang: 'zh-CN',
    tagline: '我们做的游戏模组',
    intro: '我们给《逃离鸭科夫》《深空当铺：可能是偷的》《泰拉瑞亚》和《以撒的结合：重生》做模组。',
    home: '首页',
    mods: '模组',
    gallery: '图片',
    about: '关于',
    popular: '订阅最多',
    subscriptions: '订阅',
    favorites: '最爱',
    views: '浏览',
    statsDate: '数据采集于',
    allMods: '查看全部模组',
    games: '游戏',
    count: (n: number) => (n ? `${n} 个模组` : '准备中'),
    subscribe: '在创意工坊订阅',
    published: '发布于',
    screenshots: '游戏截图',
    galleryIntro: '模组的游戏内截图。点击图片全屏查看，点击标题进入模组。',
    viewer: '图片查看器',
    enlarge: '全屏查看',
    zoom: '放大',
    close: '关闭',
    previousImage: '上一张',
    nextImage: '下一张',
    aboutBody: [
      '我们给自己在玩的游戏做模组，发布在 Steam 创意工坊。',
      '模组源码仓库不公开；打包、发布模组用的工具和规范公开在 GitHub 上。',
    ],
    qq: `QQ 群：${QQ_GROUPS.mods.number}`,
    qqGroup: 'QQ 群',
    community: '加入社区',
    joinQq: '加入 QQ 群',
    joinDiscord: '加入 Discord',
    shelf: '模组陈列架',
    shelfHint: '模组封面陈列架，拖动或用左右方向键翻看',
    previous: '上一个模组',
    next: '下一个模组',
    open: '查看模组',
    language: 'English',
    notFound: '页面不存在',
  },
  en: {
    lang: 'en',
    tagline: 'Game mods we make',
    intro: 'We make mods for Escape from Duckov, Probably Stolen, Terraria and The Binding of Isaac: Rebirth.',
    home: 'Home',
    mods: 'Mods',
    gallery: 'Gallery',
    about: 'About',
    popular: 'Most subscribed',
    subscriptions: 'Subscribers',
    favorites: 'Favorites',
    views: 'Views',
    statsDate: 'Statistics collected on',
    allMods: 'See all mods',
    games: 'Games',
    count: (n: number) => (n ? `${n} ${n === 1 ? 'mod' : 'mods'}` : 'In progress'),
    subscribe: 'Subscribe on Steam Workshop',
    published: 'Published',
    screenshots: 'Screenshots',
    galleryIntro: 'In-game screenshots of our mods. Select a picture to view it full screen, or its title to open the mod.',
    viewer: 'Picture viewer',
    enlarge: 'View full screen',
    zoom: 'Zoom',
    close: 'Close',
    previousImage: 'Previous',
    nextImage: 'Next',
    aboutBody: [
      'We make mods for the games we play and publish them on the Steam Workshop.',
      'The mod source repositories are private. The tools and specs we use to package and publish mods are public on GitHub.',
    ],
    qq: `QQ group: ${QQ_GROUPS.mods.number}`,
    qqGroup: 'QQ group',
    community: 'Join the community',
    joinQq: 'Join QQ group',
    joinDiscord: 'Join Discord',
    shelf: 'Mod shelf',
    shelfHint: 'Shelf of mod covers. Drag, or use the left and right arrow keys.',
    previous: 'Previous mod',
    next: 'Next mod',
    open: 'View mod',
    language: '中文',
    notFound: 'Page not found',
  },
} as const;

// Path of a page in a locale. `page` is the part after the locale prefix: '', 'mods/', 'mods/<id>/'.
export const href = (locale: Locale, page = '') => (locale === 'zh' ? `/${page}` : `/en/${page}`);

// getStaticPaths entries shared by every page under src/pages/[...lang]/.
export const localePaths = () =>
  LOCALES.map((locale) => ({ params: { lang: locale === 'zh' ? undefined : locale }, props: { locale } }));
