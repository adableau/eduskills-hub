const DATA_URL = 'data/skills.json';
const SKILL_HASH = '#skill-';
const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const nameOrder = new Intl.Collator('zh-CN');
const categoryButtons = document.querySelectorAll('#categoryGrid [data-category]');
const modal = $('#skillModal');
const modalContent = $('#modalContent');
const modalBackground = document.querySelectorAll('body > header, body > main, body > footer');

let skills = null;
let activeCategory = 'all';
let query = '';
let activeSkill = null;
let modalTrigger = null;

function normalizeSearch(value) {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

function searchFields(skill) {
  return [skill.name, skill.description, skill.categoryLabel, ...skill.tags];
}

function prepareSkill(skill) {
  const localized = { ...skill, ...skill.zh };
  const fields = [...searchFields(localized), ...searchFields(skill), skill.id, skill.category, skill.author];
  const searchText = fields.map(field => {
    const normalized = normalizeSearch(field);
    const compact = normalized.replace(/(?<=\p{Script=Han}) (?=[a-z0-9])|(?<=[a-z0-9]) (?=\p{Script=Han})/gu, '');
    return `${normalized}\n${compact}`;
  }).join('\n');
  return { ...skill, localized, searchText };
}

function card(skill) {
  const { name, description, categoryLabel, tags, time } = skill.localized;
  const id = escapeHTML(skill.id);
  return `
    <article class="skill-card">
      <div class="card-top">
        <span class="skill-symbol ${escapeHTML(skill.color)}">${escapeHTML(skill.icon)}</span>
        <span class="card-category">${escapeHTML(categoryLabel)}</span>
        <button class="bookmark" aria-label="复制技能链接" title="复制技能链接" data-copy="${id}">↗</button>
      </div>
      <button class="card-main" data-open="${id}">
        <h3>${escapeHTML(name)}</h3>
        <p>${escapeHTML(description)}</p>
      </button>
      <div class="tag-row">${tags.slice(0, 2).map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}</div>
      <div class="card-bottom">
        <span>${skill.source ? '第三方技能' : `◷ ${escapeHTML(time)}`}</span>
        <button data-open="${id}">查看详情 <b>→</b></button>
      </div>
    </article>`;
}

function render() {
  if (!skills) return;

  const normalizedQuery = normalizeSearch(query);
  const terms = normalizedQuery.split(' ').filter(Boolean);
  const results = skills.filter(skill =>
    (activeCategory === 'all' || skill.category === activeCategory) &&
    terms.every(term => skill.searchText.includes(term))
  );

  const sort = $('#sortSelect').value;
  if (sort === 'az') results.sort((a, b) => nameOrder.compare(a.localized.name, b.localized.name));
  else if (sort === 'newest') results.sort((a, b) => (b.added ?? b.updated).localeCompare(a.added ?? a.updated));
  else results.sort((a, b) => Number(b.featured) - Number(a.featured));

  $('#skillsGrid').innerHTML = results.map(card).join('');
  $('#skillsGrid').hidden = results.length === 0;
  $('#emptyState').hidden = results.length !== 0;
  $('#resultCount').textContent = `显示 ${results.length} 项，共 ${skills.length} 项技能`;
  $('#clearFilters').style.visibility = normalizedQuery || activeCategory !== 'all' ? 'visible' : 'hidden';
}

function setCategory(category) {
  activeCategory = category;
  categoryButtons.forEach(button => {
    const selected = button.dataset.category === category;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function applySearch(value, jumpToResults = false) {
  query = value;
  $('#filterSearch').value = value;
  $('#heroSearch').value = value;
  render();
  if (jumpToResults && value.trim()) $('#all-skills').scrollIntoView({ behavior: 'smooth' });
}

function openSkill(skill) {
  if (activeSkill === skill) return;
  activeSkill = skill;
  const { categoryLabel, level, name, description, tags, use, inputs, outputs, instructions } = skill.localized;
  const { source } = skill;
  const prompt = `请读取我提供的 ${skill.id} 技能文件夹及其中的 SKILL.md，按里面的说明完成下面的任务，并按需读取配套文件。如果缺少关键信息，请先向我确认。\n\n我的任务：[填写你的具体任务]`;
  const resourceDetails = source ? `
    <div class="instructions-head">
      <h3>使用提示</h3>
      <span>${escapeHTML(skill.license)}</span>
    </div>
    <p class="modal-description">${escapeHTML(source.note)}</p>
    <p class="modal-description">点击「使用技能」下载完整 ZIP。支持导入技能包的智能体可直接导入 ZIP；其他情况下，请解压后把整个技能文件夹交给智能体，并发送下方提示。</p>
    <pre class="instructions" id="agentPrompt">${escapeHTML(prompt)}</pre>
    <div class="modal-actions">
      <a class="btn btn-primary" href="downloads/skills/${encodeURIComponent(skill.id)}.zip" download>使用技能</a>
      <button class="btn btn-outline" id="copyAgentPrompt">复制使用提示</button>
      <span class="modal-author">原作者 ${escapeHTML(skill.author)} · 收录于 ${escapeHTML(skill.added)}</span>
    </div>` : `
    <div class="instructions-head"><h3>技能说明</h3><span>${escapeHTML(skill.license)}</span></div>
    <pre class="instructions">${escapeHTML(instructions)}</pre>
    <div class="modal-actions">
      <button class="btn btn-primary" id="copySkill">复制英文原文</button>
      <button class="btn btn-outline" id="downloadSkill">下载英文 .md</button>
      <span class="modal-author">作者 ${escapeHTML(skill.author)} · 更新于 ${escapeHTML(skill.updated)}</span>
    </div>`;
  modalContent.innerHTML = `
    <div class="modal-kicker">
      <span class="skill-symbol ${escapeHTML(skill.color)}">${escapeHTML(skill.icon)}</span>
      <span>${escapeHTML(categoryLabel)} · ${escapeHTML(level)}</span>
    </div>
    <h2 id="modalTitle">${escapeHTML(name)}</h2>
    <p class="modal-description">${escapeHTML(description)}</p>
    <div class="modal-tags">${tags.map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}</div>
    <div class="modal-meta">
      <div><small>适用场景</small><p>${escapeHTML(use)}</p></div>
      <div><small>所需输入</small><p>${escapeHTML(inputs)}</p></div>
      <div><small>预期输出</small><p>${escapeHTML(outputs)}</p></div>
    </div>
    ${resourceDetails}`;
  modal.hidden = false;
  document.body.classList.add('modal-open');
  modalBackground.forEach(element => { element.inert = true; });
  modal.querySelector('.skill-modal').scrollTop = 0;
  $('#modalClose').focus({ preventScroll: true });
}

function hideSkill() {
  if (!activeSkill) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  modalBackground.forEach(element => { element.inert = false; });
  activeSkill = null;
  const focusTarget = modalTrigger?.isConnected ? modalTrigger : $('#filterSearch');
  focusTarget.focus({ preventScroll: true });
  modalTrigger = null;
}

function syncSkillFromHash() {
  if (!skills) return;
  const id = location.hash.startsWith(SKILL_HASH) ? location.hash.slice(SKILL_HASH.length) : null;
  const skill = skills.find(item => item.id === id);
  if (skill) {
    openSkill(skill);
    return;
  }

  hideSkill();
  if (id !== null) showSkillLibrary();
}

function showSkillLibrary() {
  history.replaceState(null, '', '#all-skills');
  $('#all-skills').scrollIntoView();
}

function closeSkill() {
  if (history.state?.eduSkillsDetail) {
    history.back();
    return;
  }
  hideSkill();
  showSkillLibrary();
}

function download(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

async function init() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    skills = (await response.json()).map(prepareSkill);
    $('#skillCount').textContent = String(skills.length).padStart(2, '0');
    render();
    syncSkillFromHash();
  } catch {
    $('#resultCount').textContent = '技能目录加载失败，请刷新页面重试。';
  }
}

$('#categoryGrid').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  setCategory(button.dataset.category);
  render();
  $('#all-skills').scrollIntoView({ behavior: 'smooth' });
});

$('#skillsGrid').addEventListener('click', async event => {
  const trigger = event.target.closest('[data-open]');
  if (trigger) {
    modalTrigger = trigger;
    history.pushState({ eduSkillsDetail: true }, '', SKILL_HASH + trigger.dataset.open);
    syncSkillFromHash();
    return;
  }

  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const url = new URL(location.href);
  url.hash = SKILL_HASH + button.dataset.copy;
  const copied = await copyText(url.href);
  const status = copied ? '已复制链接' : '复制失败，请重试';
  button.textContent = copied ? '✓' : '!';
  button.title = status;
  button.setAttribute('aria-label', status);
  setTimeout(() => {
    button.textContent = '↗';
    button.title = '复制技能链接';
    button.setAttribute('aria-label', '复制技能链接');
  }, 1500);
});

$('#filterSearch').addEventListener('input', event => applySearch(event.target.value));
$('#heroSearchBtn').addEventListener('click', () => applySearch($('#heroSearch').value, true));
$('#heroSearch').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) applySearch(event.target.value, true);
});
$('#sortSelect').addEventListener('change', render);
$('#clearFilters').addEventListener('click', () => {
  setCategory('all');
  applySearch('');
  $('#filterSearch').focus({ preventScroll: true });
});
$('#resetSearch').addEventListener('click', () => $('#clearFilters').click());
document.querySelectorAll('[data-tag]').forEach(button => {
  button.addEventListener('click', () => applySearch(button.textContent.trim(), true));
});

$('#modalClose').addEventListener('click', closeSkill);
modal.addEventListener('click', event => {
  if (event.target === modal) closeSkill();
});
window.addEventListener('hashchange', syncSkillFromHash);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && activeSkill) closeSkill();
  if (event.key !== '/' || event.isComposing || event.ctrlKey || event.altKey || event.metaKey || activeSkill) return;
  if (event.target.closest('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  $('#heroSearch').focus();
});
modalContent.addEventListener('click', async event => {
  if (!activeSkill) return;
  const button = event.target;
  if (button.id === 'copyAgentPrompt') {
    const copied = await copyText($('#agentPrompt').textContent);
    button.textContent = copied ? '已复制 ✓' : '复制失败，请手动复制';
    setTimeout(() => { button.textContent = '复制使用提示'; }, 1500);
  }
  if (button.id === 'copySkill') {
    const copied = await copyText(activeSkill.instructions);
    button.textContent = copied ? '已复制 ✓' : '复制失败，请重试';
    setTimeout(() => { button.textContent = '复制英文原文'; }, 1500);
  }
  if (button.id === 'downloadSkill') download(activeSkill.instructions, `${activeSkill.id}-SKILL.md`);
});

$('#themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('eduskills-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});
if (localStorage.getItem('eduskills-theme') === 'dark') document.body.classList.add('dark');
$('#menuToggle').addEventListener('click', () => $('.main-nav').classList.toggle('nav-open'));
document.querySelectorAll('.main-nav a').forEach(link => {
  link.addEventListener('click', () => $('.main-nav').classList.remove('nav-open'));
});
$('#year').textContent = new Date().getFullYear();
init();
