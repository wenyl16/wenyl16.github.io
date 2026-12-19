'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const menu = $('#toggle');
const theme = $('#theme');
const query = $('#query');
const more = $('#more');
const chip = $('#topic-filter');
const list = $('#papers');
const firstPage = 5;
let chinese = false;
let type = 'all';
let topic = '';
let year = null;
let expanded = false;
const t = (en, zh) => chinese ? zh : en;

function remember(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#toggle use').setAttribute('href', open ? '#close' : '#menu');
  $('#navigation').classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('keydown', event => {
  if (event.key === 'Tab' && !event.shiftKey && menu.getAttribute('aria-expanded') === 'true') {
    event.preventDefault();
    $('#navigation a').focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
$('.masthead').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false);
});
function updateTheme() {
  const dark = root.dataset.theme === 'dark';
  theme.setAttribute('aria-pressed', String(dark));
  theme.setAttribute('aria-label', t('Dark mode', '深色模式'));
  $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--nav').trim();
}
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  remember('wen-theme', root.dataset.theme);
  updateTheme();
});

// Keep the section highlight aligned with the sticky navigation.
const navigation = $$('#navigation a').map(link => ({link, section: $(link.hash)}));
function highlight() {
  const threshold = $('.masthead').offsetHeight + 75;
  let current = navigation[0], lastTop = -Infinity;
  for (const entry of navigation) {
    const top = entry.section.getBoundingClientRect().top;
    if (top <= threshold && (top > lastTop + 2 || entry.link.hash === location.hash)) {
      current = entry;
      lastTop = top;
    }
  }
  if (window.scrollY + innerHeight >= root.scrollHeight - 2) {
    const selected = navigation.find(entry => entry.link.hash === location.hash);
    const bounds = selected?.section.getBoundingClientRect();
    const visible = selected && selected.link.hash !== '#about' &&
      bounds.top < innerHeight && bounds.bottom > $('.masthead').offsetHeight;
    current = visible ? selected : navigation[navigation.length - 1];
  }
  for (const {link} of navigation) {
    if (current.link === link) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let pending = false;
function scheduleHighlight() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { highlight(); pending = false; });
}
for (const event of ['scroll', 'resize', 'hashchange', 'load']) {
  window.addEventListener(event, scheduleHighlight, {passive: true});
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function icon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', '#' + id);
  svg.append(use);
  return svg;
}
function external(url, text) {
  const a = element('a', '', text);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

let toastTimer;
async function copyCitation(button, citation) {
  try {
    await navigator.clipboard.writeText(citation);
    button.replaceChildren(icon('check'));
    setTimeout(() => button.replaceChildren(icon('copy')), 1600);
    const toast = $('#notice');
    toast.textContent = t('Citation copied', '已复制引用');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.textContent = '', 1700);
  } catch {
    window.prompt(t('Copy this citation', '请复制这条引用'), citation);
  }
}
function publication(paper) {
  const {title, authors, venue} = chinese && paper.zh ? paper.zh : paper;
  const url = paper.url || 'https://doi.org/' + paper.doi;
  const details = paper.online ? t('Early access', '在线发表') : paper.details;
  const li = element('li', 'paper');
  const body = element('div', 'metadata');
  const heading = element('h3');
  const link = external(url, title);
  heading.append(link);
  const byline = element('p', 'authors');
  for (const part of authors.split(/(Y\.(?:-L\.)? Wen|文艺林)/)) {
    byline.append(part.endsWith(' Wen') || part === '文艺林' ? element('strong', '', part) : part);
  }
  const journal = element('p', 'journal');
  journal.append(element('cite', '', venue), ', ' + details + ', ' + paper.year + '.');
  if (paper.zh && !chinese) journal.append(' (in Chinese)');
  body.append(heading, byline, journal);
  if (paper.links) {
    const other = element('div', 'other');
    for (const [label,href] of Object.entries(paper.links)) other.append(external(href, label));
    body.append(other);
  }
  const tools = element('div', 'paper-tools');
  const source = external(url, paper.doi ? (paper.zh ? t('Article','原文') : 'DOI') : 'arXiv');
  source.title = paper.doi || url;
  source.setAttribute('aria-label', source.textContent + ' · ' + title);
  const copy = element('button');
  copy.type = 'button';
  copy.title = t('Copy citation', '复制引用');
  copy.setAttribute('aria-label', copy.title + ' · ' + title);
  copy.append(icon('copy'));
  const identifier = paper.doi ? 'doi: ' + paper.doi : url;
  const citation = authors + '. ' + title + '. ' + venue + ', ' + details + ', ' + paper.year + '. ' + identifier;
  copy.addEventListener('click', () => copyCitation(copy, citation));
  tools.append(source, copy);
  journal.append(tools);
  li.append(body);
  return li;
}

const years = [...new Set(papers.map(p=>p.year))].sort((a,b)=>a-b);
const bars = years.map(value => {
  const button = element('button');
  button.type = 'button';
  button.append(element('span','count'), element('span','column'), element('span','year',String(value)));
  button.addEventListener('click', () => {
    year = year === value ? null : value;
    expanded = false;
    showPapers();
  });
  $('#year-chart').append(button);
  return button;
});
$('#clear-year').addEventListener('click', () => {
  bars[years.indexOf(year)]?.focus({preventScroll:true});
  year = null;
  expanded = false;
  showPapers();
});

function showPapers() {
  const terms = query.value.toLowerCase().trim().split(/\s+/);
  const pool = papers.filter(p => {
    if (topic && !p.topics.includes(topic)) return false;
    const text = [p.title,p.authors,p.venue,p.doi,p.year,p.keywords,...Object.values(p.zh || {})].join(' ').toLowerCase();
    return terms.every(word => text.includes(word));
  });
  const filtered = pool.filter(p => type === 'all' || p.type === type);
  const counts = years.map(y => filtered.filter(p=>p.year===y).length);
  const peak = Math.max(1,...counts);
  $('#year-chart').setAttribute('aria-label', t('Publication year', '按年份筛选'));
  bars.forEach((bar,i) => {
    const n=counts[i], selected=year===years[i];
    bar.querySelector('.count').textContent=String(n);
    bar.style.setProperty('--height', (n/peak*62)+'px');
    bar.disabled = !n && !selected;
    bar.setAttribute('aria-pressed',String(selected));
    bar.setAttribute('aria-label', t(years[i]+', '+n+(n===1?' paper':' papers'),years[i]+' 年，共 '+n+' 项'));
  });
  $('#clear-year').hidden = year === null;
  const matches = filtered.filter(p=>!year || p.year===year);
  for (const button of $$('.types button')) {
    const kind = button.dataset.type;
    button.setAttribute('aria-pressed', String(kind === type));
    button.dataset.count = pool.filter(p=>(!year || p.year===year) && (kind==='all' || p.type===kind)).length;
  }
  chip.hidden = !topic;
  if (topic) {
    chip.querySelector('span').textContent = $('.topic[data-topic="' + topic + '"]').textContent;
    chip.title = t('Remove topic filter', '取消研究方向筛选');
  }
  $('#result-count').textContent = t(matches.length + ' results', '共 ' + matches.length + ' 项');
  $('#empty').hidden = matches.length > 0;
  list.replaceChildren(...(expanded ? matches : matches.slice(0, firstPage)).map(publication));
  more.hidden = matches.length <= firstPage;
  more.setAttribute('aria-expanded', String(expanded));
  more.querySelector('span').textContent = expanded ? t('Show fewer', '收起') :
    t('View all ' + matches.length + ' papers', '查看全部 ' + matches.length + ' 项');
  scheduleHighlight();
}
function resetPapers(newTopic = '') {
  type = 'all';
  year = null;
  query.value = '';
  topic = newTopic;
  expanded = false;
  showPapers();
}
for (const item of $$('.topic')) {
  item.addEventListener('click', () => resetPapers(item.dataset.topic));
}
$('#navigation a[href="#publications"]').addEventListener('click', () => resetPapers());
$('#empty button').addEventListener('click', () => { resetPapers(); query.focus(); });
chip.addEventListener('click', () => { topic = ''; expanded = false; showPapers(); query.focus({preventScroll:true}); });
for (const button of $$('.types button')) {
  button.addEventListener('click', () => { type = button.dataset.type; expanded = false; showPapers(); });
}
query.addEventListener('input', () => { expanded = false; showPapers(); });
more.addEventListener('click', () => {
  expanded = !expanded;
  showPapers();
  if (!expanded) {
    $('.types button[aria-pressed=true]').focus({preventScroll:true});
    $('#publications').scrollIntoView();
  }
  else list.children[firstPage].querySelector('a').focus({preventScroll:true});
});

const bilingual = $$('[data-zh]').map(node => [node, node.textContent]);
function setLanguage(zh) {
  chinese = zh;
  root.lang = t('en', 'zh-CN');
  document.title = t('Yilin Wen · 文艺林 | North China Electric Power University', '文艺林 · Yilin Wen | 华北电力大学');
  for (const [node, english] of bilingual) node.textContent = t(english, node.dataset.zh);
  for (const anchor of $$('[data-scholar]')) {
    const url = new URL(anchor.href);
    url.searchParams.set('hl', root.lang);
    anchor.href = url;
  }
  $('#language').setAttribute('aria-label', t('切换到中文','Switch to English'));
  menu.setAttribute('aria-label', t('Menu', '菜单'));
  $('#navigation').setAttribute('aria-label', t('Main navigation', '主导航'));
  $('.types').setAttribute('aria-label', t('Publication type', '论文类型'));
  query.placeholder = t('Search papers', '搜索论文、作者或年份');
  query.setAttribute('aria-label', query.placeholder);
  updateTheme();
  showPapers();
}
$('#language').addEventListener('click', () => {
  setLanguage(!chinese);
  remember('wen-language', root.lang);
});
let saved;
try { saved = localStorage.getItem('wen-language'); } catch {}
setLanguage(saved === 'zh-CN');
$('#library').hidden = false;
