/* global exploring, concept, $, asset, esc, seed, go, history, matchMedia */
// The prototype loads this after the classic script in index.html.
if (exploring) {
  const hybrid = concept === 'hybrid';
  document.body.classList.add(concept, ...(hybrid ? ['finder'] : []));
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'directions.css';
  document.head.append(css);
  const names = {
    finder: 'Finder',
    edition: 'Editions',
    pair: 'Proof',
    hybrid: 'Grain & Light',
  };
  let mode = hybrid ? 'finder' : concept;
  document.title = names[concept] + ' · Grain & Light';
  const root = document.createElement('div');
  root.id = 'directions';
  $('#discover-page').prepend(root);
  const heading = $('.screen-heading');
  heading.querySelector('h1').textContent = 'All recipes';
  heading.insertAdjacentHTML(
    'afterbegin',
    '<button class="tool" id="back" aria-label="Back to ' +
      names[concept] +
      '">←</button>',
  );
  const browse = on => {
    root.hidden = on;
    for (const el of [...root.parentElement.children].slice(1)) el.hidden = !on;
    window.scrollTo(0, 0);
  };
  $('#back').onclick = () => {
    if (hybrid && history.state?.view === 'search') history.back();
    else {
      browse(false);
      root.querySelector('[data-search]').focus();
    }
  };
  browse(false);
  const search =
    '<button class="tool" data-search aria-label="Search all recipes"><svg class="icon"><use href="#i-search"/></svg></button>';
  const count = i => String(i + 1).padStart(2, '0');
  const img = r =>
    '<img draggable="false" src="' +
    asset(r.frame) +
    '" alt="' +
    esc(r.name) +
    '">';
  const open = (r, body, cls = '') =>
    `<button class="${cls}" data-recipe="${r.id}" aria-label="Open ${esc(
      r.name,
    )} recipe">${body}</button>`;
  const byline = r => `<b>${r.name}</b><span>${r.sim} · ${r.credit}</span>`;
  const arrow =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  const step = (dir, label) =>
    `<button data-step="${dir}" aria-label="${label}" class="tool">${arrow}</button>`;
  let index = 0,
    side = 1;
  const roll = [seed[4], seed[0], seed[1], seed[2], seed[3], seed[5]];
  const picks = [0, 1];
  const mast = (name, action = '') =>
    `<div class="mast"><h1>${name}</h1>${action}${search}</div>`;
  const stories = [
    [
      'Side',
      'streets',
      'Sunlit walls, quiet cafés and the last of the afternoon light.',
      0,
      2,
    ],
    [
      'After',
      'hours',
      'From the deep green of a doorway to the blue of the night market.',
      4,
      1,
    ],
    [
      'Soft',
      'shade',
      'Open shadows and faded blues in the cool of the garden.',
      3,
      5,
    ],
  ];
  function finder() {
    const r = roll[index];
    return `${
      hybrid
        ? mast(
            'Grain &amp; Light',
            '<button class="mode" data-mode-switch>Compare</button>',
          )
        : mast('<i></i> Finder', '<small>X-M5 · Demo</small>')
    }
    <div class="frame-stage">${open(
      r,
      img(r) +
        '<span class="marks" aria-hidden="true"></span><span class="framecount">' +
        count(index) +
        ' / 06</span><span class="caption">' +
        byline(r) +
        arrow +
        '</span>',
      'view',
    )}</div>
    <div class="rail">${roll
      .map(
        (item, i) =>
          `<button data-frame="${i}" aria-label="Preview ${
            item.name
          }" aria-pressed="${i === index}">${img(item)}</button>`,
      )
      .join('')}</div>
    <div class="transport">${step(
      -1,
      'Previous frame',
    )}<input aria-label="Browse frames" aria-valuetext="${
      r.name
    }" type="range" min="0" max="5" value="${index}">${step(
      1,
      'Next frame',
    )}</div>`;
  }
  function edition() {
    const [a, b, intro, i, j] = stories[index],
      r = seed[i],
      second = seed[j];
    return `<div class="mast"><h1>Grain &amp; Light</h1>${search}</div>
    <div class="issue"><small>Edition ${count(index)} / 03</small>${step(
      -1,
      'Previous edition',
    )}${step(1, 'Next edition')}</div>
    <article><h2>${a} <em>${b}</em></h2>
    <div class="author">Demo series by <strong>${r.credit}</strong></div>
    ${open(r, img(r) + '<span>' + r.name + arrow + '</span>', 'cover')}
    <div class="spread"><div><p>${intro}</p><small>Two recipes</small></div>
    ${open(
      second,
      img(second) + '<span>' + second.name + arrow + '</span>',
      'cover',
    )}</div></article>`;
  }
  function pair() {
    const rows = picks.map(i => seed[i]);
    const keys = Object.keys(rows[0].settings).filter(
      k => rows[0].settings[k] !== rows[1].settings[k],
    );
    return `${
      hybrid
        ? mast(
            'Compare',
            '<button class="mode" data-mode-switch>Back to Finder</button>',
          )
        : mast('Proof<span>.</span>', '<small>Demo</small>')
    }
    <div class="duo">${rows
      .map(
        (r, i) => `<div class="slot ${side === i ? 'active' : ''}">${open(
          r,
          img(r) + '<span>' + r.name + arrow + '</span>',
          'proofPhoto',
        )}
    <button class="letter" data-side="${i}" aria-label="Change sample ${
          i ? 'B' : 'A'
        }" aria-pressed="${side === i}">${i ? 'B' : 'A'}</button></div>`,
      )
      .join('')}</div>
    <div class="selectline"><b>Change ${
      side ? 'B' : 'A'
    }</b><span>Different sample photos</span></div>
    <div class="rail">${seed
      .map(
        (r, i) =>
          `<button data-frame="${i}" ${
            picks[1 - side] === i ? 'disabled' : ''
          } aria-pressed="${picks[side] === i}" aria-label="Choose ${
            r.name
          }">${img(r)}</button>`,
      )
      .join('')}</div>
    <table><caption>Recipe setting differences</caption><thead><tr><th>A</th><th>Setting</th><th>B</th></tr></thead><tbody>${keys
      .map(
        k =>
          `<tr><td>${rows[0].settings[k]}</td><th>${k}</th><td>${rows[1].settings[k]}</td></tr>`,
      )
      .join('')}</tbody></table>`;
  }
  const draw = () => {
    document.body.classList.toggle('pair', mode === 'pair');
    root.innerHTML = { finder, edition, pair }[mode]();
  };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotion.addEventListener('change', event => {
    if (event.matches && hybrid) {
      for (const animation of root.getAnimations({ subtree: true }))
        animation.cancel();
    }
  });
  if (hybrid) {
    history.replaceState({ view: 'finder' }, '');
    window.addEventListener('popstate', event => {
      const previousMode = mode;
      const view = event.state?.view;
      mode =
        view === 'pair' || event.state?.from === 'pair' ? 'pair' : 'finder';
      go('discover');
      draw();
      browse(view === 'search');
      if (view === 'search') {
        if ($('#search').hidden) $('#search-toggle').click();
        else $('#search').focus();
      } else {
        if (previousMode !== mode) animatePanel();
        root
          .querySelector(
            previousMode === mode ? '[data-search]' : '[data-mode-switch]',
          )
          .focus();
      }
    });
  }
  function animate(selector, frames, duration = 260) {
    if (!hybrid || reducedMotion.matches) return;
    root.querySelector(selector)?.animate(frames, {
      duration,
      easing: 'cubic-bezier(.2,.75,.22,1)',
    });
  }
  function animateFrame(direction) {
    animate(
      '.view img',
      [
        {
          opacity: 0.4,
          transform: `translateX(${direction * 18}px) scale(1.06)`,
        },
        { opacity: 1, transform: 'translateX(0) scale(1)' },
      ],
      320,
    );
    animate('.caption', [
      { opacity: 0, transform: 'translateY(10px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ]);
    animate('.marks', [
      { opacity: 0.4, transform: 'translate(-50%,-50%) scale(1.32)' },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' },
    ]);
  }
  function animatePanel() {
    animate(
      mode === 'pair' ? '.duo' : '.frame-stage',
      [
        { opacity: 0.35, transform: 'translateY(14px) scale(.985)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      340,
    );
  }
  const advance = n => {
    const len = mode === 'finder' ? roll.length : stories.length;
    index = (index + n + len) % len;
    draw();
    animateFrame(n);
  };
  draw();
  root.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('modeSwitch' in d) {
      if (mode === 'pair' && history.state?.view === 'pair') {
        history.back();
        return;
      }
      mode = mode === 'finder' ? 'pair' : 'finder';
      if (mode === 'pair') {
        history.pushState({ view: 'pair' }, '');
        const current = seed.indexOf(roll[index]);
        if (picks[0] !== current) {
          if (picks[1] === current) picks[1] = picks[0];
          picks[0] = current;
        }
        side = 1;
      }
      draw();
      window.scrollTo(0, 0);
      animatePanel();
      root.querySelector('[data-mode-switch]').focus({ preventScroll: true });
      return;
    }
    if ('search' in d) {
      if (hybrid) history.pushState({ view: 'search', from: mode }, '');
      browse(true);
      if ($('#search').hidden) $('#search-toggle').click();
      else $('#search').focus();
      return;
    }
    if ('step' in d) advance(+d.step);
    else if ('side' in d) {
      side = +d.side;
      draw();
    } else if ('frame' in d) {
      const next = Number(d.frame);
      if (mode === 'pair') {
        if (picks[side] === next) return;
        picks[side] = next;
        draw();
        animate('.slot.active .proofPhoto img', [
          { opacity: 0.3, transform: 'scale(1.07)' },
          { opacity: 1, transform: 'scale(1)' },
        ]);
        animate('tbody', [{ opacity: 0.25 }, { opacity: 1 }]);
      } else {
        const direction = Math.sign(next - index);
        if (!direction) return;
        index = next;
        draw();
        animateFrame(direction);
      }
    } else return;
    root
      .querySelector(
        'button[' +
          b.getAttributeNames().find(n => n.startsWith('data-')) +
          '="' +
          Object.values(d)[0] +
          '"]',
      )
      ?.focus({ preventScroll: true });
  };
  root.oninput = e => {
    if (e.target.type !== 'range') return;
    const nextIndex = Number(e.target.value);
    const direction = Math.sign(nextIndex - index);
    index = nextIndex;
    e.target.setAttribute('aria-valuetext', roll[index].name);
    const next = document.createElement('template');
    next.innerHTML = finder();
    for (const selector of ['.view', '.rail'])
      root
        .querySelector(selector)
        .replaceWith(next.content.querySelector(selector));
    if (direction) animateFrame(direction);
  };
  let touch;
  root.addEventListener(
    'touchstart',
    e => {
      touch = e.target.closest('.view,article') ? e.touches[0] : null;
    },
    { passive: true },
  );
  root.addEventListener('touchcancel', () => {
    touch = null;
  });
  root.addEventListener(
    'touchend',
    e => {
      if (!touch) return;
      const dx = touch.clientX - e.changedTouches[0].clientX,
        dy = touch.clientY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (e.cancelable) e.preventDefault();
        advance(Math.sign(dx));
      }
      touch = null;
    },
    { passive: false },
  );
  $('.foot').innerHTML =
    'Sample photos and fictional recipes · <a href="compare.html" target="_top">Compare designs</a>';
}
