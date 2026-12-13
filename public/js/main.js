(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav ---------- */
  var nav = document.getElementById('navbar');
  var menuBtn = document.getElementById('menuToggle');
  var menu = document.getElementById('mobileMenu');

  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Hero: the query types itself once, then the matches light up ---------- */
  var hero = document.querySelector('.hero');
  var input = document.getElementById('q');
  var fullQuery = input.value;
  var typing = null;

  function finishTyping() {
    if (typing) { clearInterval(typing); typing = null; }
    if (!input.value) input.value = fullQuery;
    hero.classList.add('is-ready');
  }

  if (reduceMotion) {
    finishTyping();
  } else {
    input.value = '';
    setTimeout(function () {
      var i = 0;
      typing = setInterval(function () {
        i += 1;
        input.value = fullQuery.slice(0, i);
        if (i >= fullQuery.length) finishTyping();
      }, 34);
    }, 350);
    setTimeout(finishTyping, 4000); // never leave the highlights hidden
  }
  input.addEventListener('focus', function () { if (typing) { input.value = fullQuery; finishTyping(); } });

  /* ---------- Ranking projects ---------- */
  var ROLES = {
    aiml:    { label: 'AI / ML engineer', terms: ['python', 'machine learning', 'embeddings', 'llm', 'computer vision', 'transformers', 'pytorch', 'scikit-learn', 'classification', 'evaluation'] },
    backend: { label: 'Backend engineer', terms: ['python', 'fastapi', 'postgresql', 'pydantic', 'rest api', 'pytest', 'docker', 'deployment', 'flask', 'node.js'] },
    search:  { label: 'Search and retrieval', terms: ['full-text search', 'vector search', 'embeddings', 'pgvector', 'ranking', 'evaluation', 'postgresql'] },
    llm:     { label: 'LLM and agents', terms: ['llm', 'tool calling', 'claude api', 'pydantic', 'embeddings', 'vector search', 'python'] },
    cv:      { label: 'Computer vision', terms: ['computer vision', 'mask r-cnn', 'transformers', 'pytorch', 'cuda', 'python'] },
    web:     { label: 'Full-stack web', terms: ['react', 'node.js', 'javascript', 'mongodb', 'rest api', 'fastapi', 'access control', 'docker', 'deployment'] },
    data:    { label: 'Data science', terms: ['python', 'pandas', 'data analysis', 'visualisation', 'machine learning', 'scikit-learn', 'classification', 'xgboost', 'evaluation'] }
  };

  // Words a visitor might type, mapped to the skill tags on each project.
  var SYNONYMS = {
    'python': ['python', 'py'],
    'fastapi': ['fastapi'],
    'postgresql': ['postgres', 'postgresql', 'sql', 'database', 'databases', 'db'],
    'pgvector': ['pgvector', 'hnsw'],
    'embeddings': ['embedding', 'embeddings', 'semantic', 'vector', 'vectors', 'ai', 'nlp'],
    'vector search': ['vector', 'vectors', 'semantic', 'similarity', 'hnsw', 'search', 'retrieval', 'rag'],
    'full-text search': ['keyword', 'full-text', 'fulltext', 'search', 'retrieval', 'information retrieval'],
    'ranking': ['ranking', 'rank', 'rerank', 're-rank', 'relevance', 'recommendation', 'recommender'],
    'evaluation': ['evaluation', 'eval', 'evals', 'metrics', 'benchmark', 'benchmarks', 'ndcg', 'recall', 'accuracy', 'measure', 'measured'],
    'pytest': ['pytest', 'test', 'tests', 'testing', 'tdd', 'quality'],
    'docker': ['docker', 'container', 'containers', 'devops', 'compose'],
    'deployment': ['deploy', 'deployment', 'deployed', 'production', 'cloud', 'hosting', 'ship', 'ships', 'mlops'],
    'llm': ['llm', 'llms', 'agent', 'agents', 'genai', 'gen ai', 'generative', 'chatbot', 'chat', 'conversational', 'ai'],
    'tool calling': ['tool', 'tools', 'tool calling', 'function calling', 'agent', 'agents', 'agentic'],
    'claude api': ['claude', 'anthropic', 'openai', 'gpt', 'llm api'],
    'pydantic': ['pydantic', 'validation', 'schema', 'schemas'],
    'rest api': ['api', 'apis', 'rest', 'backend', 'back-end', 'microservice', 'microservices'],
    'flask': ['flask', 'backend'],
    'react': ['react', 'frontend', 'front-end', 'mern', 'ui'],
    'node.js': ['node', 'nodejs', 'node.js', 'express', 'mern', 'backend'],
    'mongodb': ['mongo', 'mongodb', 'nosql', 'mern'],
    'javascript': ['javascript', 'js', 'web', 'frontend', 'front-end', 'full-stack', 'fullstack', 'full stack'],
    'access control': ['rbac', 'auth', 'authentication', 'access control', 'permissions'],
    'computer vision': ['vision', 'cv', 'image', 'images', 'camera', 'opencv', 'detection', 'segmentation', 'ai'],
    'transformers': ['transformer', 'transformers', 'huggingface', 'hugging face', 'captioning', 'nlp'],
    'mask r-cnn': ['mask r-cnn', 'maskrcnn', 'rcnn', 'r-cnn', 'segmentation', 'detection'],
    'pytorch': ['pytorch', 'torch', 'deep learning', 'neural', 'neural networks'],
    'cuda': ['cuda', 'gpu', 'gpus'],
    'machine learning': ['ml', 'machine learning', 'ai', 'model', 'models', 'predict', 'prediction', 'predictive'],
    'scikit-learn': ['sklearn', 'scikit', 'scikit-learn'],
    'classification': ['classification', 'classifier', 'svm', 'random forest'],
    'xgboost': ['xgboost', 'boosting', 'gradient boosting'],
    'security': ['security', 'intrusion', 'network', 'cyber', 'cybersecurity', 'anomaly'],
    'pandas': ['pandas', 'numpy', 'data'],
    'data analysis': ['analysis', 'analytics', 'analyst', 'data', 'insights', 'power bi', 'eda'],
    'visualisation': ['visualization', 'visualisation', 'charts', 'matplotlib', 'seaborn', 'dashboard', 'dashboards']
  };

  var list = document.getElementById('plist');
  var status = document.getElementById('rankStatus');
  var roleButtons = Array.prototype.slice.call(document.querySelectorAll('.roles button'));
  var items = Array.prototype.slice.call(list.children);
  var defaultStatus = status.textContent;

  var projects = items.map(function (el) {
    var tags = {};
    el.querySelectorAll('.ptags li').forEach(function (li) { tags[li.getAttribute('data-t')] = li; });
    return {
      el: el,
      order: Number(el.getAttribute('data-order')),
      tags: tags,
      why: el.querySelector('.pwhy'),
      rank: el.querySelector('.prank'),
      title: el.querySelector('h3').textContent.trim()
    };
  });

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function termsFromQuery(q) {
    var text = ' ' + q.toLowerCase().replace(/[^a-z0-9.+#\- ]+/g, ' ') + ' ';
    var found = [];
    Object.keys(SYNONYMS).forEach(function (term) {
      var hit = SYNONYMS[term].some(function (word) {
        return new RegExp('(^|[^a-z0-9])' + escapeRe(word) + '(?=[^a-z0-9]|$)').test(text);
      });
      if (hit) found.push(term);
    });
    return found;
  }

  function reorder(sorted) {
    var first = new Map();
    if (!reduceMotion) sorted.forEach(function (p) { first.set(p.el, p.el.getBoundingClientRect().top); });
    sorted.forEach(function (p, i) {
      list.appendChild(p.el);
      p.rank.textContent = String(i + 1);
    });
    if (reduceMotion || !Element.prototype.animate) return;
    sorted.forEach(function (p) {
      var dy = first.get(p.el) - p.el.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) return;
      p.el.animate(
        [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'translateY(0)' }],
        { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    });
  }

  function clearMatches() {
    projects.forEach(function (p) {
      p.el.classList.remove('is-hit', 'is-miss');
      Object.keys(p.tags).forEach(function (t) { p.tags[t].classList.remove('hit'); });
      p.why.hidden = true;
      p.why.textContent = '';
    });
  }

  function showWhy(p, text, share) {
    p.why.textContent = '';
    if (share > 0) {
      var meter = document.createElement('span');
      meter.className = 'meter';
      meter.setAttribute('aria-hidden', 'true');
      var fill = document.createElement('i');
      fill.style.width = Math.round(Math.min(1, share) * 100) + '%';
      meter.appendChild(fill);
      p.why.appendChild(meter);
    }
    var span = document.createElement('span');
    span.textContent = text;
    p.why.appendChild(span);
    p.why.hidden = false;
  }

  function rankBy(terms, isRole) {
    clearMatches();
    var scored = projects.map(function (p) {
      var matched = terms.filter(function (t) { return p.tags[t]; });
      return { p: p, matched: matched };
    });
    scored.sort(function (a, b) { return (b.matched.length - a.matched.length) || (a.p.order - b.p.order); });
    scored.forEach(function (s) {
      var p = s.p;
      if (s.matched.length) {
        p.el.classList.add('is-hit');
        var names = s.matched.map(function (t) { p.tags[t].classList.add('hit'); return p.tags[t].textContent; });
        var text = isRole
          ? 'Uses ' + s.matched.length + ' of ' + terms.length + ' core skills: ' + names.join(', ')
          : 'Matches ' + names.join(', ');
        showWhy(p, text, s.matched.length / terms.length);
      } else {
        p.el.classList.add('is-miss');
        showWhy(p, isRole ? 'No skills in common with this role' : 'Nothing in common with this search', 0);
      }
    });
    reorder(scored.map(function (s) { return s.p; }));
    return scored.filter(function (s) { return s.matched.length; }).length;
  }

  function resetOrder() {
    clearMatches();
    reorder(projects.slice().sort(function (a, b) { return a.order - b.order; }));
    status.textContent = defaultStatus;
  }

  function pressRole(key) {
    roleButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-role') === key)); });
  }

  roleButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-role');
      pressRole(key);
      if (key === 'all') { resetOrder(); return; }
      var role = ROLES[key];
      var hits = rankBy(role.terms, true);
      status.textContent = 'Ranked for ' + role.label + ': ' + hits + ' of ' + projects.length + ' projects use at least one of its ' + role.terms.length + ' core skills.';
    });
  });

  document.getElementById('heroSearch').addEventListener('submit', function (e) {
    e.preventDefault();
    finishTyping();
    var q = input.value.trim();
    pressRole(null);
    var terms = q ? termsFromQuery(q) : [];
    status.textContent = '';
    if (!terms.length) {
      resetOrder();
      pressRole('all');
      status.textContent = q
        ? 'Nothing in my projects matches “' + q + '”. Try Python, search, LLM, vision or React.'
        : 'Type a role or a skill, such as backend, LLM agents or computer vision.';
    } else {
      var hits = rankBy(terms, false);
      status.textContent = 'Ranked for “' + q + '”: ' + hits + ' of ' + projects.length + ' projects match.';
    }
    document.getElementById('projects').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- Chart tooltips (hover and keyboard focus) ---------- */
  var tip = document.getElementById('tip');

  function showTip(el) {
    var anchor = el.querySelector('.bar-val') || el;
    var r = anchor.getBoundingClientRect();
    tip.textContent = el.getAttribute('data-tip');
    tip.hidden = false;
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var x = r.left + r.width / 2 - tw / 2;
    x = Math.max(8, Math.min(x, window.innerWidth - tw - 8));
    var y = r.top - th - 8;
    if (y < 72) y = r.bottom + 8;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }
  function hideTip() { tip.hidden = true; }

  document.querySelectorAll('.chart [data-tip]').forEach(function (el) {
    el.addEventListener('pointerenter', function () { showTip(el); });
    el.addEventListener('pointerleave', hideTip);
    el.addEventListener('focus', function () { showTip(el); });
    el.addEventListener('blur', hideTip);
  });
  window.addEventListener('scroll', hideTip, { passive: true });
})();
