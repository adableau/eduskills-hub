(() => {
  const $ = s => document.querySelector(s);
  const esc = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let domains = [], done = new Set(), view = 'orbit', currentNode = null;
  let storageAvailable = true;
  try { const stored = JSON.parse(localStorage.getItem('eduskills-planets-progress') || '[]'); if (Array.isArray(stored)) done = new Set(stored.filter(x => typeof x === 'string')); } catch { storageAvailable = false; }
  const nodes = d => d.stages.flatMap(s => s.nodes);
  const hours = ns => `${(ns.reduce((n, x) => n + x.minutes, 0) / 60).toFixed(1)} 小时`;
  const route = (d, s, n) => '#' + [d?.id, s?.id, n?.id].filter(Boolean).join('/');
  function save() {
    try { localStorage.setItem('eduskills-planets-progress', JSON.stringify([...done])); } catch { storageAvailable = false; }
  }
  function progress() {
    const all = domains.flatMap(nodes), count = all.filter(n => done.has(n.id)).length;
    $('#learningProgress').textContent = `已完成 ${count} / ${all.length} 个知识节点`;
    $('#learningBar').max = all.length;
    $('#learningBar').value = count;
    $('#storageNote').textContent = storageAvailable ? '进度仅保存在当前浏览器，由你手动标记，不代表能力认证。' : '浏览器存储不可用，本次进度仅在当前页面有效。';
  }
  function planet({title,description,color,url,count,time,level}, x, y) {
    return `<a class="planet" href="${url}" style="--planet-color:${color};left:${x}%;top:${y}%" data-description="${esc(description)}" data-count="${count}" data-time="${time}" data-level="${level}"><span class="planet-orb" aria-hidden="true"></span><strong>${esc(title)}</strong><small>${level} · ${count} 个节点</small></a>`;
  }
  function showPreview(target) {
    $('#planetPreview').innerHTML = `<p class="space-eyebrow">星球介绍</p><h3>${target.querySelector('strong').textContent}</h3><p>${esc(target.dataset.description)}</p><dl><dt>难度</dt><dd>${esc(target.dataset.level)}</dd><dt>知识节点</dt><dd>${target.dataset.count} 个</dd><dt>建议投入</dt><dd>${target.dataset.time}</dd></dl><p class="space-note">点击星球进入路径；键盘可用 Tab 浏览、Enter 进入。</p>`;
  }
  function overview() {
    currentNode = null;
    $('#planetBreadcrumb').innerHTML = '<span aria-current="page">全部星球</span>';
    $('#planetTitle').textContent = '选择你的学习入口';
    $('#planetDescription').textContent = '悬停或聚焦星球可预览。点击进入领域，再沿子星球探索知识、资源与实践。';
    const points = domains.map((_,i) => { const a = -Math.PI/2 + i*2*Math.PI/domains.length; return [50+32*Math.cos(a),50+38*Math.sin(a)]; });
    $('#planetMap').className = 'planet-map ' + (view === 'list' ? 'list-view' : '');
    $('#planetMap').innerHTML = `<div class="universe-center" aria-hidden="true"><span>✦</span><strong>学习星球</strong><small>从好奇走向实践</small></div><svg class="orbit-lines" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${points.map(([x,y])=>`<line x1="50" y1="50" x2="${x}" y2="${y}"/>`).join('')}</svg>` + domains.map((d,i) => planet({title:d.title,description:d.description,color:d.color,url:route(d),count:nodes(d).length,time:hours(nodes(d)),level:'入门 → 实践'},...points[i])).join('');
    $('#planetPreview').innerHTML = '<p class="space-eyebrow">每颗星球，都是学习入口</p><h3>从一个领域开始</h3><p>将鼠标移到星球上查看简介、难度、知识节点数量和预计时间。手机上直接点按星球进入路径，页面会展示同样的信息。</p><p class="space-note">路线由本站编辑，外部资料可能为英文。时间为建议估算，可按自己的基础跳过已掌握节点。</p>';
    $('#pathContent').innerHTML = '';
  }
  function render() {
    $('#planetSearch').value = '';
    $('#planetSearchResults').hidden = true;
    $('#planetSearchResults').innerHTML = '';
    const [did,sid,nid] = location.hash.slice(1).split('/');
    const d = domains.find(x => x.id === did);
    if (!d) { overview(); if (did) $('#planetDescription').textContent = '这个学习路径不存在，请从下方选择星球。'; progress(); return; }
    const s = d.stages.find(x => x.id === sid);
    const n = s?.nodes.find(x => x.id === nid);
    currentNode = n ? {d,s,n} : null;
    $('#planetBreadcrumb').innerHTML = `<a href="#">全部星球</a><span>/</span>${s ? `<a href="${route(d)}">${d.title}</a><span>/</span>` : ''}${n ? `<a href="${route(d,s)}">${s.title}</a><span>/</span>` : ''}<span aria-current="page">${n?.title || s?.title || d.title}</span>`;
    $('#planetTitle').textContent = n?.title || (s ? `${d.title} · ${s.title}` : d.title);
    $('#planetDescription').textContent = n?.goal || d.description;
    $('#planetMap').className = 'planet-map stage-map ' + (view === 'list' ? 'list-view' : '');
    const choices = s ? s.nodes.map(x => ({title:x.title,description:x.goal,color:d.color,url:route(d,s,x),count:1,time:`${x.minutes} 分钟`,level:s.level})) : d.stages.map(x => ({title:x.title,description:x.nodes.map(t=>t.title).join('、'),color:d.color,url:route(d,x),count:x.nodes.length,time:hours(x.nodes),level:x.level}));
    const positions = choices.length===3 ? [[20,50],[50,50],[80,50]] : [[30,50],[70,50]];
    $('#planetMap').innerHTML = '<svg class="orbit-lines" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M20 50 L80 50"/></svg>' + choices.map((x,i)=>planet(x,...positions[i])).join('');
    $('#planetPreview').innerHTML = `<p class="space-eyebrow">${s ? '子星球' : '领域路径'}</p><h3>${s?.title || d.title}</h3><p>${d.prerequisite}</p><dl><dt>难度</dt><dd>${s?.level || '入门 → 实践'}</dd><dt>知识节点</dt><dd>${s ? s.nodes.length : nodes(d).length} 个</dd><dt>建议投入</dt><dd>${hours(s ? s.nodes : nodes(d))}</dd></dl><p class="space-note">完成路径是学习起点，专业能力还需要更长期的课程、练习与反馈。</p>`;
    if (n) {
      const sequence = nodes(d), at = sequence.findIndex(x=>x.id===n.id), next = sequence[at+1];
      const preceding = sequence[at-1];
      $('#pathContent').innerHTML = `<article class="learning-detail"><p class="space-eyebrow">${s.title} · ${n.minutes} 分钟建议练习</p><h2>${n.title}</h2><p>${n.goal}</p><p class="space-note">建议先备：${preceding ? preceding.title : d.prerequisite}。可根据已有基础直接开始。</p><div class="learning-resource-grid"><section><h3>学习资料</h3><ul>${n.resources.map(r=>`<li><span>${esc(r.kind)}</span><a href="${esc(r.url)}" ${r.url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>${esc(r.title)} ↗</a>${r.author ? `<p class="space-note">UP主：${esc(r.author)} · ${esc(r.focus)}</p>` : ""}</li>`).join('')}</ul><p class="space-note">资料是选读入口，并非本站完整课程。论文可先阅读摘要和图示，再逐步研读正文。</p></section><section><h3>动手实践</h3><p>${n.project}</p><h3>如何检查</h3><p>提交你的成果，解释关键选择和依据，指出至少一个限制。可请教师或同伴反馈后再标记完成。</p></section></div><div class="space-actions"><button id="completeNode" class="space-button primary" aria-pressed="${done.has(n.id)}">${done.has(n.id)?'取消完成标记':'标记为已完成'}</button><button id="copyLearningPrompt" class="space-button">复制给智能体辅学</button>${next?`<a class="space-button" href="${route(d,d.stages.find(t=>t.nodes.includes(next)),next)}">下一知识点 →</a>`:`<a class="space-button" href="${route(d)}">返回领域路径</a>`}</div><p id="learningCopyStatus" role="status"></p><details><summary>查看辅学提示词</summary><textarea id="learningPrompt" readonly aria-label="辅学提示词"></textarea></details></article>`;
      $('#learningPrompt').value = `请作为我的学习伙伴，帮助我学习「${d.title} / ${n.title}」。\n学习目标：${n.goal}\n我的基础：[填写]\n本节实践：${n.project}\n资料：\n${n.resources.map(r=>r.title+'：'+new URL(r.url,location.href).href).join('\n')}\n\n先了解我的基础，用一个问题检查理解，再分步指导我完成实践。不要直接代做全部任务。请检查我的解释、指出误解，并用一道迁移题复核。如果无法访问资料，请说明限制，不要声称已经阅读。\n路径入口：${new URL('planets.html',location.href).href}${route(d,s,n)}`;
    } else {
      const stages = s ? [s] : d.stages;
      $('#pathContent').innerHTML = `<div class="path-stages">${stages.map((stage,i)=>`<section class="path-stage"><p class="space-eyebrow">${stage.level}</p><h2><a href="${route(d,stage)}">${stage.title} →</a></h2><ol>${stage.nodes.map(x=>`<li><a href="${route(d,stage,x)}"><strong>${done.has(x.id)?'✓ ':''}${x.title}</strong><span>${x.goal}</span><small>建议 ${x.minutes} 分钟 · 进入知识点 →</small></a></li>`).join('')}</ol></section>`).join('')}</div>`;
    }
    if (d.videos && !n && !s) {
      $('#pathContent').insertAdjacentHTML('afterbegin', `<section class="video-path"><p class="space-eyebrow">BILIBILI · 视频学习路径</p><h2>先看懂，再做出自己的教育 Skill</h2><p>按顺序观看这 3 个视频，再进入下方 6 个实践节点。学习目标是完成一个可复用的“课堂出口题”技能包。</p><div class="path-stages">${d.videos.map((v,i)=>`<article class="path-stage"><p class="space-eyebrow">0${i+1} · ${['入门概念','制作实战','迭代方法'][i]}</p><h3>${esc(v.title)}</h3><p class="space-note">UP主：${esc(v.author)}</p><p>${esc(v.focus)}</p><a class="space-button" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">去 B 站观看 ↗</a></article>`).join('')}</div><p class="space-note">${esc(d.videoNote)} 收录核对：${d.verifiedAt}。本站仅提供原视频超链接。</p><a class="space-button primary" href="${route(d,d.stages[0],d.stages[0].nodes[0])}">开始第一个实践节点 →</a></section>`);
    }
    progress();
  }
  $('#planetMap').addEventListener('pointerover', e => { const p=e.target.closest('.planet'); if(p) showPreview(p); });
  $('#planetMap').addEventListener('focusin', e => { const p=e.target.closest('.planet'); if(p) showPreview(p); });
  $('#viewPlanets').addEventListener('click', () => { view = view==='orbit'?'list':'orbit'; $('#viewPlanets').textContent=view==='orbit'?'切换列表视图':'切换星图视图'; render(); });
  $('#planetSearch').addEventListener('input', e => {
    const query=e.target.value.trim().toLowerCase(), results=$('#planetSearchResults');
    results.hidden=!query;
    const found=domains.flatMap(d=>d.stages.flatMap(s=>s.nodes.filter(n=>(d.title+n.title+n.goal).toLowerCase().includes(query)).map(n=>({d,s,n}))));
    results.innerHTML=query ? `<p role="status">找到 ${found.length} 个知识节点</p>`+found.map(({d,s,n})=>`<a href="${route(d,s,n)}">${d.title} / ${s.title} / ${n.title}</a>`).join('') : '';
  });
  $('#pathContent').addEventListener('click', async e => {
    if (!currentNode) return;
    if (e.target.id === 'completeNode') {
      const id=currentNode.n.id; done.has(id)?done.delete(id):done.add(id); save();
      e.target.textContent=done.has(id)?'取消完成标记':'标记为已完成'; e.target.setAttribute('aria-pressed',String(done.has(id))); progress();
    }
    if(e.target.id==='copyLearningPrompt') {
      try { await navigator.clipboard.writeText($('#learningPrompt').value); $('#learningCopyStatus').textContent='已复制，可粘贴给智能体。'; }
      catch { $('#learningPrompt').closest('details').open=true; $('#learningPrompt').focus(); $('#learningPrompt').select(); $('#learningCopyStatus').textContent='请手动复制已选中的提示词。'; }
    }
  });
  window.addEventListener('hashchange', () => { if(domains.length) { render(); $('#planetTitle').focus({preventScroll:true}); if(currentNode) $('#pathContent').scrollIntoView({block:'start'}); } });
  fetch('data/learning-planets.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(data=>{
    domains=data.domains; const valid=new Set(domains.flatMap(nodes).map(n=>n.id)); done=new Set([...done].filter(id=>valid.has(id)));
    $('#planetStats').textContent=`${domains.length} 个领域 · ${domains.reduce((n,d)=>n+d.stages.length,0)} 个子星球 · ${valid.size} 个知识节点`;
    render();
  }).catch(()=>{ $('#planetDescription').textContent='学习路径加载失败，请刷新页面重试。'; });
})();
