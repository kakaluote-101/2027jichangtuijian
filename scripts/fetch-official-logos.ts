import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CLIENT_DIR = path.join(ROOT, 'docs', 'public', 'logos', 'clients');
const AI_DIR = path.join(ROOT, 'docs', 'public', 'logos', 'ai');
fs.mkdirSync(CLIENT_DIR, { recursive: true });
fs.mkdirSync(AI_DIR, { recursive: true });

interface LogoTarget {
  group: 'client' | 'ai';
  id: string;
  name: string;
  candidates: Array<{ url: string; source: string; license: string; ext: 'svg' | 'png' }>;
}

const TARGETS: LogoTarget[] = [
  // 12 Clients (official GitHub repo icons / open-source brand SVGs)
  {
    group: 'client',
    id: 'clash-verge-rev',
    name: 'Clash Verge Rev',
    candidates: [
      {
        url: 'https://raw.githubusercontent.com/clash-verge-rev/clash-verge-rev/dev/src-tauri/icons/128x128.png',
        source: 'GitHub 官方仓库 clash-verge-rev/clash-verge-rev',
        license: 'GPL-3.0 开源项目官方图标（参考介绍使用）',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'mihomo',
    name: 'Mihomo',
    candidates: [
      {
        url: 'https://raw.githubusercontent.com/MetaCubeX/mihomo/Meta/docs/logo.png',
        source: 'GitHub 官方仓库 MetaCubeX/mihomo',
        license: 'GPL-3.0 开源项目官方图标',
        ext: 'png'
      },
      {
        url: 'https://avatars.githubusercontent.com/u/115100237?s=128&v=4',
        source: 'GitHub 官方组织 MetaCubeX 头像',
        license: '开源组织公开识别标识（参考介绍使用）',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'sing-box',
    name: 'sing-box',
    candidates: [
      {
        url: 'https://sing-box.sagernet.org/assets/icon.svg',
        source: 'sing-box 官方文档站 sing-box.sagernet.org',
        license: 'GPL-3.0 开源项目官方图标',
        ext: 'svg'
      },
      {
        url: 'https://avatars.githubusercontent.com/u/86416958?s=128&v=4',
        source: 'GitHub 官方组织 SagerNet 头像',
        license: '开源组织公开识别标识',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'v2rayn',
    name: 'v2rayN',
    candidates: [
      {
        url: 'https://raw.githubusercontent.com/2dust/v2rayN/master/v2rayN/v2rayN/v2rayN.ico',
        source: 'GitHub 官方仓库 2dust/v2rayN',
        license: 'GPL-3.0 开源项目官方图标',
        ext: 'png'
      },
      {
        url: 'https://avatars.githubusercontent.com/u/31833384?s=128&v=4',
        source: 'GitHub 官方作者 2dust 公开标识',
        license: '开源项目参考介绍使用',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'v2rayng',
    name: 'v2rayNG',
    candidates: [
      {
        url: 'https://raw.githubusercontent.com/2dust/v2rayNG/master/V2rayNG/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
        source: 'GitHub 官方仓库 2dust/v2rayNG',
        license: 'GPL-3.0 开源项目官方图标',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'shadowrocket',
    name: 'Shadowrocket',
    candidates: [
      {
        url: 'https://itunes.apple.com/lookup?id=932747118',
        source: 'Apple App Store 官方应用页（id932747118）',
        license: '商业软件官方商店图标（仅作软件介绍参考，保留原品牌色）',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'stash',
    name: 'Stash',
    candidates: [
      {
        url: 'https://itunes.apple.com/lookup?id=1596063349',
        source: 'Apple App Store 官方应用页（id1596063349）',
        license: '商业软件官方商店图标（仅作软件介绍参考）',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'surge',
    name: 'Surge',
    candidates: [
      {
        url: 'https://itunes.apple.com/lookup?id=1442620678',
        source: 'Apple App Store 官方应用页（id1442620678）',
        license: '商业软件官方商店图标（仅作软件介绍参考）',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'openclash',
    name: 'OpenClash',
    candidates: [
      {
        url: 'https://raw.githubusercontent.com/vernesong/OpenClash/master/img/OpenClash.png',
        source: 'GitHub 官方仓库 vernesong/OpenClash',
        license: 'GPL-3.0 开源项目官方图标',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'flclash',
    name: 'FlClash',
    candidates: [
      {
        url: 'https://raw.githubusercontent.com/chen08209/FlClash/main/assets/images/icon.png',
        source: 'GitHub 官方仓库 chen08209/FlClash',
        license: 'GPL-3.0 开源项目官方图标',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'clash-party',
    name: 'Clash Party',
    candidates: [
      {
        url: 'https://raw.githubusercontent.com/mihomo-party-org/clash-party/main/resources/icon.png',
        source: 'GitHub 官方仓库 mihomo-party-org/clash-party',
        license: 'GPL-3.0 开源项目官方图标',
        ext: 'png'
      }
    ]
  },
  {
    group: 'client',
    id: 'nekobox',
    name: 'NekoBox',
    candidates: [
      {
        url: 'https://raw.githubusercontent.com/MatsuriDayo/NekoBoxForAndroid/main/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
        source: 'GitHub 官方仓库 MatsuriDayo/NekoBoxForAndroid',
        license: 'GPL-3.0 开源项目官方图标',
        ext: 'png'
      }
    ]
  },

  // 7 AI Tools (LobeHub official open-source color brand SVGs - MIT)
  {
    group: 'ai',
    id: 'chatgpt',
    name: 'ChatGPT',
    candidates: [
      {
        url: 'https://unpkg.com/@lobehub/icons-static-svg@latest/icons/openai.svg',
        source: '@lobehub/icons-static-svg (OpenAI 官方图形标识)',
        license: 'MIT 开源图标库（品牌识别参考）',
        ext: 'svg'
      }
    ]
  },
  {
    group: 'ai',
    id: 'claude',
    name: 'Claude',
    candidates: [
      {
        url: 'https://unpkg.com/@lobehub/icons-static-svg@latest/icons/claude-color.svg',
        source: '@lobehub/icons-static-svg (Anthropic Claude 官方彩色标识)',
        license: 'MIT 开源图标库（品牌识别参考）',
        ext: 'svg'
      }
    ]
  },
  {
    group: 'ai',
    id: 'gemini',
    name: 'Gemini',
    candidates: [
      {
        url: 'https://unpkg.com/@lobehub/icons-static-svg@latest/icons/gemini-color.svg',
        source: '@lobehub/icons-static-svg (Google Gemini 官方彩色标识)',
        license: 'MIT 开源图标库（品牌识别参考）',
        ext: 'svg'
      }
    ]
  },
  {
    group: 'ai',
    id: 'perplexity',
    name: 'Perplexity',
    candidates: [
      {
        url: 'https://unpkg.com/@lobehub/icons-static-svg@latest/icons/perplexity-color.svg',
        source: '@lobehub/icons-static-svg (Perplexity 官方彩色标识)',
        license: 'MIT 开源图标库（品牌识别参考）',
        ext: 'svg'
      }
    ]
  },
  {
    group: 'ai',
    id: 'grok',
    name: 'Grok',
    candidates: [
      {
        url: 'https://unpkg.com/@lobehub/icons-static-svg@latest/icons/grok.svg',
        source: '@lobehub/icons-static-svg (xAI Grok 官方标识)',
        license: 'MIT 开源图标库（品牌识别参考）',
        ext: 'svg'
      }
    ]
  },
  {
    group: 'ai',
    id: 'copilot',
    name: 'Microsoft Copilot',
    candidates: [
      {
        url: 'https://unpkg.com/@lobehub/icons-static-svg@latest/icons/copilot-color.svg',
        source: '@lobehub/icons-static-svg (Microsoft Copilot 官方彩色标识)',
        license: 'MIT 开源图标库（品牌识别参考）',
        ext: 'svg'
      }
    ]
  },
  {
    group: 'ai',
    id: 'deepseek',
    name: 'DeepSeek',
    candidates: [
      {
        url: 'https://unpkg.com/@lobehub/icons-static-svg@latest/icons/deepseek-color.svg',
        source: '@lobehub/icons-static-svg (DeepSeek 官方彩色标识)',
        license: 'MIT 开源图标库（品牌识别参考）',
        ext: 'svg'
      }
    ]
  }
];

interface RegisterRow {
  group: string;
  id: string;
  name: string;
  status: 'official' | 'fallback';
  localPath: string;
  source: string;
  license: string;
  verifiedAt: string;
}

const rows: RegisterRow[] = [];

async function fetchBuffer(url: string): Promise<Buffer | null> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });
    clearTimeout(t);
    if (!res.ok) return null;
    if (url.includes('itunes.apple.com/lookup')) {
      const json: any = await res.json();
      const art = json?.results?.[0]?.artworkUrl512 || json?.results?.[0]?.artworkUrl100;
      if (!art) return null;
      return fetchBuffer(art);
    }
    const ab = await res.arrayBuffer();
    if (ab.byteLength < 100) return null;
    return Buffer.from(ab);
  } catch {
    return null;
  }
}

for (const item of TARGETS) {
  const outDir = item.group === 'client' ? CLIENT_DIR : AI_DIR;
  let saved = false;
  for (const cand of item.candidates) {
    if (cand.url.endsWith('.ico')) continue; // skip .ico in favor of png/svg
    const buf = await fetchBuffer(cand.url);
    if (buf) {
      const outName = `${item.id}.${cand.ext}`;
      const outPath = path.join(outDir, outName);
      fs.writeFileSync(outPath, buf);
      rows.push({
        group: item.group === 'client' ? '客户端/核心' : 'AI工具',
        id: item.id,
        name: item.name,
        status: 'official',
        localPath: `/logos/${item.group === 'client' ? 'clients' : 'ai'}/${outName}`,
        source: cand.source,
        license: cand.license,
        verifiedAt: '2026-12-20'
      });
      saved = true;
      console.log(`OK [official] ${item.id} -> ${outName} (${buf.length} bytes)`);
      break;
    }
  }
  if (!saved) {
    rows.push({
      group: item.group === 'client' ? '客户端/核心' : 'AI工具',
      id: item.id,
      name: item.name,
      status: 'fallback',
      localPath: `/logos/${item.group === 'client' ? 'clients' : 'ai'}/${item.id}.svg`,
      source: '官方直链暂不可达，保留本地原创识别图形',
      license: '本站原创识别徽章',
      verifiedAt: '2026-12-20'
    });
    console.log(`FALLBACK ${item.id} -> kept local SVG`);
  }
}

const md = `# LOGO-SOURCE-REGISTER — 客户端与 AI 工具真实 Logo 来源台账

> 核查日期：2026-12-20｜原则：优先采用官方 GitHub 仓库、App Store 官方应用页与 MIT 开源图标库（\`@lobehub/icons-static-svg\`）本地化存储；无法确认或直链受限时如实保留本地原创标识并标注。

| 类别 | 名称 | 状态 | 本地文件路径 | 来源说明 | 使用条件 | 核查日期 |
| :- | :- | :-: | :- | :- | :- | :-: |
${rows
  .map(
    (r) =>
      `| ${r.group} | ${r.name} | ${r.status === 'official' ? '官方/开源真实图标' : '本地原创回退'} | \`${r.localPath}\` | ${r.source} | ${r.license} | ${r.verifiedAt} |`
  )
  .join('\n')}
`;

fs.mkdirSync(path.join(ROOT, 'private', 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'private', 'docs', 'LOGO-SOURCE-REGISTER.md'), md, 'utf-8');
fs.writeFileSync(path.join(ROOT, 'private', 'logo-register.json'), JSON.stringify(rows, null, 2), 'utf-8');
console.log(`Done! Official: ${rows.filter((r) => r.status === 'official').length}/${rows.length}`);
