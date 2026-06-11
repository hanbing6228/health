(function initShell() {
  if (window.Capacitor?.isNativePlatform?.()) {
    document.body.classList.add('capacitor-native');
  } else if (window.matchMedia('(display-mode: standalone)').matches) {
    document.body.classList.add('standalone-pwa');
  }
  var back = document.getElementById('portalBack');
  if (back && /health-ios\.vercel\.app$/i.test(location.hostname)) {
    back.style.display = 'none';
  }
})();

function go(s) {
  document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
  document.getElementById('s-' + s).classList.add('active');
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.s === s));
  document.getElementById('scroll').scrollTop = 0;
}

function openReport(kind) {
  kind = kind || 'daily';
  document.querySelectorAll('.rtpl').forEach((el) => el.classList.remove('show'));
  document.getElementById('rep-' + kind).classList.add('show');
  document.getElementById('overlay').classList.add('show');
  document.querySelector('.report').scrollTop = 0;
  document.querySelector('#overlay').scrollTop = 0;
  if (kind === 'daily') drawChart('gchart2');
  if (kind === 'weekly') {
    drawRing();
    drawAGP();
    drawNof1();
  }
  if (kind === 'monthly') drawTrend();
}

function closeReport() {
  document.getElementById('overlay').classList.remove('show');
}

const day = [
  [0, 95], [90, 96], [120, 108], [135, 116], [165, 109], [180, 104], [240, 99], [270, 98], [300, 99], [315, 102],
  [375, 100], [390, 100], [412, 108], [430, 126], [442, 134], [470, 124], [490, 116], [540, 101], [600, 97], [660, 96],
  [720, 97], [750, 98], [775, 112], [800, 128], [820, 122], [860, 110], [900, 101], [960, 94], [1020, 92],
];
const T0 = 0;
const T1 = 1020;
const VMIN = 70;
const VMAX = 185;

function X(t, w, pad) {
  return pad + ((t - T0) / (T1 - T0)) * (w - 2 * pad);
}

function Y(v, h, pt, pb) {
  return pt + ((VMAX - v) / (VMAX - VMIN)) * (h - pt - pb);
}

function smooth(pts) {
  if (pts.length < 3) return 'M' + pts.map((p) => p.join(',')).join('L');
  let d = 'M' + pts[0][0] + ',' + pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += 'C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + p2[0] + ',' + p2[1];
  }
  return d;
}

function drawChart(id) {
  const svg = document.getElementById(id);
  if (!svg) return;
  const W = 340;
  const H = 168;
  const padL = 8;
  const padR = 8;
  const padT = 12;
  const padB = 20;
  const pts = day.map(([t, v]) => [X(t, W, padL), Y(v, H, padT, padB)]);
  const y140 = Y(140, H, padT, padB);
  const y70 = Y(70, H, padT, padB);
  let s = '';
  s += `<rect x="${padL}" y="${y140}" width="${W - padL - padR}" height="${y70 - y140}" fill="#e3f2ec" opacity=".55"/>`;
  s += `<line x1="${padL}" y1="${y140}" x2="${W - padR}" y2="${y140}" stroke="#dd9f57" stroke-width="1" stroke-dasharray="4 4" opacity=".7"/>`;
  const wx0 = X(403, W, padL);
  const wx1 = X(418, W, padL);
  s += `<rect x="${wx0}" y="${padT}" width="${wx1 - wx0}" height="${H - padT - padB}" fill="#3f9f86" opacity=".12"/>`;
  s += `<text x="${(wx0 + wx1) / 2}" y="${padT + 10}" font-size="9" fill="#3f9f86" font-weight="700" text-anchor="middle">走</text>`;
  const dline = smooth(pts);
  s += `<path d="${dline} L${pts[pts.length - 1][0]},${y70} L${pts[0][0]},${y70} Z" fill="#588ce3" opacity=".08"/>`;
  s += `<path d="${dline}" fill="none" stroke="#588ce3" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  const meals = [135, 270, 442, 800];
  meals.forEach((t) => {
    const x = X(t, W, padL);
    s += `<line x1="${x}" y1="${H - padB}" x2="${x}" y2="${H - padB + 4}" stroke="#93a3b8" stroke-width="1.5"/>`;
  });
  const peaks = [[135, 116], [442, 134], [800, 128]];
  peaks.forEach(([t, v]) => {
    const x = X(t, W, padL);
    const y = Y(v, H, padT, padB);
    const col = v < 140 ? '#3f9f86' : v < 180 ? '#dd9f57' : '#d57b6c';
    s += `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="${col}" stroke-width="2.6"/>`;
    s += `<text x="${x}" y="${y - 8}" class="peaktag" text-anchor="middle" fill="${col}">${v}</text>`;
  });
  [[0, '6:00'], [390, '12:30'], [750, '18:30'], [1020, '23:00']].forEach(([t, l]) => {
    s += `<text x="${X(t, W, padL)}" y="${H - 5}" font-size="9.5" fill="#93a3b8" font-weight="600" text-anchor="${t === 0 ? 'start' : t === 1020 ? 'end' : 'middle'}">${l}</text>`;
  });
  svg.innerHTML = s;
}

function drawRing() {
  const svg = document.getElementById('tirring');
  if (!svg) return;
  const segs = [[71, '#3f9f86'], [24, '#dd9f57'], [5, '#d57b6c']];
  const cx = 50;
  const cy = 50;
  const r = 38;
  const C = 2 * Math.PI * r;
  let off = 0;
  let s = '';
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eef2f7" stroke-width="11"/>`;
  segs.forEach(([p, c]) => {
    const len = (p / 100) * C;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 ${cx} ${cy})"/>`;
    off += len;
  });
  s += `<text x="50" y="47" text-anchor="middle" font-size="21" font-weight="900" fill="#1d2a3d" font-family="Noto Sans SC">71%</text>`;
  s += `<text x="50" y="62" text-anchor="middle" font-size="9" font-weight="700" fill="#93a3b8" font-family="Noto Sans SC">在范围</text>`;
  svg.innerHTML = s;
}

function drawAGP() {
  const svg = document.getElementById('agp');
  if (!svg) return;
  const W = 340;
  const H = 150;
  const padL = 8;
  const padR = 8;
  const padT = 10;
  const padB = 20;
  const vmin = 70;
  const vmax = 190;
  const D = [
    [0, 92, 100, 110], [2, 88, 96, 104], [4, 86, 94, 101], [6, 90, 99, 108], [7, 98, 110, 126], [8, 104, 120, 140],
    [9, 96, 108, 122], [10, 94, 103, 114], [11, 98, 108, 120], [12, 108, 124, 150], [13, 112, 130, 156], [14, 100, 116, 134],
    [15, 94, 105, 118], [16, 96, 106, 120], [17, 100, 112, 128], [18, 108, 122, 148], [19, 110, 126, 150], [20, 100, 114, 130],
    [21, 94, 104, 116], [22, 90, 99, 108], [23, 90, 98, 106], [24, 92, 100, 110],
  ];
  const Xh = (h) => padL + (h / 24) * (W - padL - padR);
  const Yv = (v) => padT + ((vmax - v) / (vmax - vmin)) * (H - padT - padB);
  const y140 = Yv(140);
  const y70 = Yv(70);
  let s = '';
  s += `<rect x="${padL}" y="${y140}" width="${W - padL - padR}" height="${y70 - y140}" fill="#e3f2ec" opacity=".45"/>`;
  s += `<line x1="${padL}" y1="${y140}" x2="${W - padR}" y2="${y140}" stroke="#dd9f57" stroke-width="1" stroke-dasharray="4 4" opacity=".7"/>`;
  let top = 'M';
  let bot = '';
  D.forEach((d) => {
    top += ` ${Xh(d[0])},${Yv(d[3])}`;
  });
  for (let i = D.length - 1; i >= 0; i--) {
    bot += ` ${Xh(D[i][0])},${Yv(D[i][1])}`;
  }
  s += `<path d="${top} L${bot} Z" fill="#588ce3" opacity=".18"/>`;
  const med = 'M' + D.map((d) => `${Xh(d[0])},${Yv(d[2])}`).join(' L');
  s += `<path d="${med}" fill="none" stroke="#3a6fc4" stroke-width="2.4" stroke-linecap="round"/>`;
  [[0, '0'], [6, '6'], [12, '12'], [18, '18'], [24, '24']].forEach(([h, l]) => {
    s += `<text x="${Xh(h)}" y="${H - 5}" font-size="9.5" fill="#93a3b8" font-weight="600" text-anchor="${h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}">${l}h</text>`;
  });
  svg.innerHTML = s;
}

function drawNof1() {
  const wrap = document.getElementById('nof1bars');
  if (!wrap) return;
  const data = [['走路 12min内', 136, '#3f9f86'], ['久坐', 154, '#dd9f57']];
  const maxH = 110;
  const base = 120;
  const span = 170 - 120;
  let h = '';
  data.forEach(([k, v, c]) => {
    const ph = Math.max(18, ((v - base) / span) * maxH);
    h += `<div class="nbar"><div class="bv" style="color:${c}">${v}</div><div class="bar" style="height:${ph}px;background:linear-gradient(180deg,${c},${c}cc)"></div><div class="bk">${k}</div></div>`;
  });
  wrap.innerHTML = h;
}

function drawTrend() {
  const svg = document.getElementById('trendrhr');
  if (!svg) return;
  const W = 340;
  const H = 140;
  const padL = 8;
  const padR = 8;
  const padT = 12;
  const padB = 20;
  const vmin = 54;
  const vmax = 66;
  const v = [62, 63, 62, 61, 62, 63, 62, 61, 62, 61, 62, 62, 61, 62, 60, 59, 58, 59, 58, 57, 58, 58, 57, 58, 57, 58, 57, 58, 57, 58];
  const Xi = (i) => padL + (i / (v.length - 1)) * (W - padL - padR);
  const Yv = (val) => padT + ((vmax - val) / (vmax - vmin)) * (H - padT - padB);
  let s = '';
  s += `<line x1="${Xi(0)}" y1="${Yv(61.8)}" x2="${Xi(13)}" y2="${Yv(61.8)}" stroke="#cddefc" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  s += `<line x1="${Xi(14)}" y1="${Yv(57.6)}" x2="${Xi(29)}" y2="${Yv(57.6)}" stroke="#cddefc" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  s += `<line x1="${Xi(13.5)}" y1="${padT}" x2="${Xi(13.5)}" y2="${H - padB}" stroke="#588ce3" stroke-width="1.5" stroke-dasharray="2 3" opacity=".6"/>`;
  const d = 'M' + v.map((val, i) => `${Xi(i)},${Yv(val)}`).join(' L');
  s += `<path d="${d}" fill="none" stroke="#3a6fc4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<circle cx="${Xi(13.5)}" cy="${Yv(59.7)}" r="4" fill="#588ce3"/>`;
  [[0, '5/1'], [13, '5/14'], [29, '5/31']].forEach(([i, l]) => {
    s += `<text x="${Xi(i)}" y="${H - 5}" font-size="9.5" fill="#93a3b8" font-weight="600" text-anchor="${i === 0 ? 'start' : i === 29 ? 'end' : 'middle'}">${l}</text>`;
  });
  s += `<text x="${Xi(6)}" y="${Yv(61.8) - 5}" font-size="9" fill="#93a3b8" font-weight="700" text-anchor="middle">~62</text>`;
  s += `<text x="${Xi(22)}" y="${Yv(57.6) - 5}" font-size="9" fill="#3f9f86" font-weight="700" text-anchor="middle">~58</text>`;
  svg.innerHTML = s;
}

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => go(tab.dataset.s));
});

drawChart('gchart');
