(function () {
  var root = document.documentElement;

  // 深浅主题切换
  var btn = document.getElementById('theme-toggle');
  if (btn) {
    var sync = function () { btn.textContent = root.dataset.theme === 'dark' ? '☀️' : '🌙'; };
    sync();
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      sync();
    });
  }

  // 列表页：关键词搜索 + 标签筛选
  var search = document.getElementById('search');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.post-card'));
  var tagButtons = Array.prototype.slice.call(document.querySelectorAll('#tag-filters .tag'));
  var empty = document.getElementById('empty');
  var activeTag = 'all';

  function apply() {
    var q = ((search && search.value) || '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var tags = (card.getAttribute('data-tags') || '').split(',');
      var text = (card.getAttribute('data-text') || '').toLowerCase();
      var ok = (activeTag === 'all' || tags.indexOf(activeTag) !== -1) &&
               (!q || text.indexOf(q) !== -1);
      card.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) empty.hidden = shown !== 0;
  }

  if (search) search.addEventListener('input', apply);
  tagButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      tagButtons.forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      activeTag = b.getAttribute('data-tag') || 'all';
      apply();
    });
  });
})();
