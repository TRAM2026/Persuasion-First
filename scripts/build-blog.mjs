// Regenerate blog/index.html from Amy's Medium RSS feed.
// Run at build/deploy time and on a daily schedule (see .github/workflows/blog.yml).
// Node 18+ (global fetch). No dependencies — Medium's feed is simple, parsed with small regexes.
//
//   node scripts/build-blog.mjs
//
// It rewrites only the block between <!-- ARTICLES:START --> and <!-- ARTICLES:END -->.
// If the feed can't be fetched or has no items, it leaves the "first articles are on their way" empty state.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const FEED = 'https://medium.com/feed/@amy_persuasion_first_ai';
const PROFILE = 'https://medium.com/@amy_persuasion_first_ai';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = join(ROOT, 'blog', 'index.html');

const esc = (s='') => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const stripTags = (s='') => s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
const pick = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}(?:[^>]*)>([\\s\\S]*?)</${tag}>`, 'i'));
  if(!m) return '';
  return m[1].replace(/^<!\[CDATA\[/,'').replace(/\]\]>$/,'').trim();
};
const fmtDate = (d) => { const t=new Date(d); return isNaN(t)?'' : t.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}); };

function excerpt(html){
  const text = stripTags(html);
  if(!text) return '';
  // first two sentences, capped
  const parts = text.split(/(?<=[.!?])\s+/).slice(0,2).join(' ');
  return parts.length > 220 ? parts.slice(0,217).trim()+'…' : parts;
}

function articleHtml(it, feature){
  const img = feature && it.image ? `<div class="lead-img"><img src="${esc(it.image)}" alt="${esc(it.title)}" loading="lazy"></div>` : '';
  return `      <article class="post${feature?' feature':''}">
        <div>
          <div class="meta">${esc(it.date)}</div>
          <h2><a class="read" style="border:none" href="${esc(it.link)}" target="_blank" rel="noopener">${esc(it.title)}</a></h2>
          ${it.excerpt?`<p class="excerpt">${esc(it.excerpt)}</p>`:''}
          <a class="read" href="${esc(it.link)}" target="_blank" rel="noopener">Read on Medium</a>
        </div>
        ${img}
      </article>`;
}

const EMPTY = `      <div class="empty">
        <p>The first articles are on their way.</p>
        <a class="read" href="${PROFILE}" target="_blank" rel="noopener">Follow on Medium</a>
      </div>`;

async function main(){
  let items = [];
  try{
    const res = await fetch(FEED, { headers:{ 'User-Agent':'persuasion-first-ai-blog-build' } });
    if(res.ok){
      const xml = await res.text();
      const blocks = xml.split(/<item>/i).slice(1).map(b => b.split(/<\/item>/i)[0]);
      items = blocks.map(b => {
        const content = pick(b,'content:encoded') || pick(b,'description');
        const imgMatch = content.match(/<img[^>]+src="([^"]+)"/i);
        return {
          title: stripTags(pick(b,'title')),
          link: (pick(b,'link').split('?')[0]) || PROFILE,
          date: fmtDate(pick(b,'pubDate')),
          excerpt: excerpt(content),
          image: imgMatch ? imgMatch[1] : ''
        };
      }).filter(it => it.title && it.link);
    } else {
      console.warn('Feed fetch failed:', res.status);
    }
  }catch(err){
    console.warn('Feed fetch error, keeping empty state:', err.message);
  }

  let inner;
  if(items.length === 0){
    inner = EMPTY;
  }else{
    inner = items.map((it,i) => articleHtml(it, i===0)).join('\n');
  }

  const html = await readFile(PAGE, 'utf8');
  const next = html.replace(
    /(<!-- ARTICLES:START[^>]*-->)[\s\S]*?(<!-- ARTICLES:END -->)/,
    `$1\n    <div class="articles" id="articles">\n${inner}\n    </div>\n    $2`
  );
  if(next !== html){ await writeFile(PAGE, next); console.log(`blog updated: ${items.length} article(s)`); }
  else { console.log('blog unchanged'); }
}

main();
