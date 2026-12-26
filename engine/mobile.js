/* Compact navigation and settings for small screens. */
(function () {
  'use strict';
  var SE = window.SE, H = SE.hub, app = document.getElementById('app');
  var icons = {
    home: '<path d="M3 10l9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
    book: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1z"/><path d="M12 6v13"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
  }
  document.body.insertAdjacentHTML('beforeend',
    '<nav id="mobile-nav" aria-label="Phone navigation">' +
    '<button data-act="menu" data-mtab="home">' + icon('home') + '<span>Study</span></button>' +
    '<button data-act="lessons" data-mtab="lessons">' + icon('book') + '<span>Lessons</span></button>' +
    '<button data-mob="more" data-mtab="more">' + icon('more') + '<span>More</span></button></nav>');
  function more() {
    var appearanceOpen = !!app.querySelector('.mm-appearance[open]');
    H.halt(); H.scr('mobilemore');
    var cfg = SE.app.state().CFG, th = cfg.th || 'dark';
    var items = [
      ['packs', 'Courses', 'Switch or import a course'],
      ['plan', 'Study plan', 'Schedule your study time'],
      ['mocksetup', 'Exam practice', 'Take a timed mock'],
      ['saved', 'Saved', 'Review saved questions'],
      ['backup', 'Backup', 'Export or restore progress'],
      ['settings', 'Advanced settings', 'Study options']
    ];
    app.innerHTML = '<div class="mobile-more"><div class="mh-eyebrow">Study Arena</div><h1>More</h1>' +
      '<details class="mm-appearance"' + (appearanceOpen ? ' open' : '') + '><summary>Appearance</summary><div class="mm-segments">' +
      [['light','Light'],['dark','Dark'],['auto','Auto']].map(function (x) {
        return '<button data-act="themeset" data-th="' + x[0] + '" aria-pressed="' + (th === x[0]) + '">' + x[1] + '</button>';
      }).join('') + '</div><label class="mm-bright">Light theme warmth <input type="range" min="0" max="100" value="' +
      (cfg.dim == null ? 75 : +cfg.dim) + '" data-chg="dim"></label></details>' +
      '<div class="mm-list">' + items.map(function (x) {
        return '<button ' + (x[0] === 'focus' ? 'data-sa="home"' : 'data-act="' + x[0] + '"') + '><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span><i aria-hidden="true">›</i></button>';
      }).join('') + '</div></div>';
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-mob]');
    if (t && t.dataset.mob === 'more') { e.preventDefault(); more(); }
  });
  SE.mobile = { more: more };
})();
