/**
 * 拆礼盒展示交互（无框星光手写信版）：
 * 零边框、零弹窗！点击树上礼盒或手势捏合时，树平滑左移让出右侧星空，
 * 礼盒在右上方轻盈掀盖，下方深空逐行浮现发光花体抬头与诗意祝福语。
 */

const KEY = 'xmas-gift-notes-v1';

const DEFAULTS = [
  {
    to: 'To：鱼丸',
    lines: ['圣诞快乐', '天天开心'],
  },
  {
    to: 'To：老朋友',
    lines: ['圣诞快乐', '一切都顺'],
  },
  {
    to: 'To：好朋友',
    lines: ['平平安安', '开开心心'],
  },
  {
    to: 'To：我的搭子',
    lines: ['吃好喝好', '想见就见'],
  },
  {
    to: 'To：亲爱的你',
    lines: ['圣诞快乐', '一直开心'],
  },
  {
    to: 'Merry Christmas',
    lines: ['圣诞快乐', '明年也一起过'],
  },
];

function load(n) {
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch { saved = []; }
  return Array.from({ length: n }, (_, i) => {
    const def = DEFAULTS[i % DEFAULTS.length];
    const s = saved[i];
    if (s && (s.title || s.msg)) {
      return {
        to: s.title || def.to,
        lines: s.msg ? String(s.msg).split(/\n|(?<=，|。|！)/).filter(Boolean) : def.lines,
        img: s.img,
      };
    }
    return def;
  });
}

export function createGiftUI(scene, canvas, els) {
  const total = scene.giftCount();
  const notes = load(total);
  let open = -1;
  let hideTimer = 0;

  function render() {
    const n = notes[open] || DEFAULTS[0];
    els.title.textContent = n.to;
    if (els.msg) {
      els.msg.innerHTML = '';
      (n.lines || []).forEach((line, idx) => {
        const p = document.createElement('span');
        p.className = 'gift__line';
        p.style.setProperty('--d', `${140 + idx * 140}ms`);
        p.textContent = line;
        els.msg.appendChild(p);
      });
    }
    if (els.img) {
      els.img.hidden = !n.img;
      if (n.img) els.img.src = n.img;
    }
  }

  function show(i) {
    clearTimeout(hideTimer);
    if (open >= 0) {
      els.card.classList.remove('is-on');
      scene.blurGift();
    }
    if (!scene.focusGift(i)) return;
    open = i;
    render();
    document.body.classList.add('is-gift-open');
    els.card.hidden = false;
    if (els.backdrop) els.backdrop.hidden = false;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        els.card.classList.add('is-on');
        if (els.backdrop) els.backdrop.classList.add('is-on');
      });
    });
  }

  function hide() {
    if (open < 0) return;
    document.body.classList.remove('is-gift-open');
    els.card.classList.remove('is-on');
    if (els.backdrop) els.backdrop.classList.remove('is-on');
    scene.blurGift();
    open = -1;
    hideTimer = setTimeout(() => {
      if (open < 0) {
        els.card.hidden = true;
        if (els.backdrop) els.backdrop.hidden = true;
      }
    }, 420);
  }

  function tryOpenAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const nx = ((clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((clientY - r.top) / r.height) * 2 - 1);
    const i = scene.pickGift(nx, ny);
    if (i < 0) return false;
    show(i);
    return true;
  }

  let turn = 0;
  function openNext() {
    if (open >= 0) {
      show((open + 1) % total);
      return;
    }
    show(turn++ % total);
  }

  if (els.close) els.close.addEventListener('click', hide);
  if (els.backdrop) els.backdrop.addEventListener('click', hide);
  if (els.nextBtn) els.nextBtn.addEventListener('click', (e) => { e.stopPropagation(); show((open + 1) % total); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });

  return { tryOpenAt, openNext, hide, get isOpen() { return open >= 0; } };
}
