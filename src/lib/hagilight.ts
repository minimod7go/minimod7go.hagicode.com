// What this site changes in HagiLight's shared links. Everything else is HagiCode's default.
import type { SiteLinksOptions } from '@hagicode/hagilight-core/links';
import { GITHUB_URL, type Locale } from './site';

const REPO_URL = `${GITHUB_URL}/minimod7go.hagicode.com`;

export const hagilightLinks = (locale: Locale): SiteLinksOptions => ({
  siteId: 'minimod7go',
  overrides: {
    // "Home" would read as this site's own home page.
    home: { label: 'HagiCode' },
    github: { href: GITHUB_URL },
    issueFeedback: { href: `${REPO_URL}/issues`, label: locale === 'zh' ? '问题反馈' : 'Report an issue' },
  },
  // HagiCode's QQ group; this site shows its own group number above the footer.
  removeLinks: { community: ['qqGroup'] },
});
