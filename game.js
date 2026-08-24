(() => {
  const WAN = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const WINDS = [
    { v: "e", g: "東", cap: "E" },
    { v: "s", g: "南", cap: "S" },
    { v: "w", g: "西", cap: "W" },
    { v: "n", g: "北", cap: "N" },
  ];
  const FLOWERS = ["梅", "蘭", "竹", "菊"];
  const SEASONS = ["春", "夏", "秋", "冬"];

  const el = {
    prompt: document.getElementById("prompt-ui"),
    name: document.getElementById("player-name"),
    start: document.getElementById("btn-start"),
    greet: document.getElementById("greet"),
    tiles: document.getElementById("stat-tiles"),
    moves: document.getElementById("stat-moves"),
    time: document.getElementById("stat-time"),
    score: document.getElementById("stat-score"),
    board: document.getElementById("board"),
    wrap: document.getElementById("board-wrap"),
    toast: document.getElementById("toast"),
    help: document.getElementById("help"),
    end: document.getElementById("end"),
    endTitle: document.getElementById("end-title"),
    endText: document.getElementById("end-text"),
    hint: document.getElementById("btn-hint"),
    undo: document.getElementById("btn-undo"),
    shuffle: document.getElementById("btn-shuffle"),
    helpBtn: document.getElementById("btn-help"),
    helpClose: document.getElementById("btn-help-close"),
    neu: document.getElementById("btn-new"),
    again: document.getElementById("btn-again"),
    menu: document.getElementById("btn-menu"),
  };

  const state = {
    tiles: [],
    selected: null,
    history: [],
    score: 0,
    matches: 0,
    seconds: 0,
    timer: null,
    lastMatchAt: 0,
    layout: "turtle",
    player: "",
    over: false,
  };

  function range(from, to, step = 2) {
    const out = [];
    for (let n = from; n <= to; n += step) out.push(n);
    return out;
  }

  function pushGrid(list, z, xs, ys) {
    for (const y of ys) for (const x of xs) list.push({ x, y, z });
  }

  const LAYOUTS = {
    turtle() {
      const p = [];
      const rows = [
        [0, range(2, 24)],
        [2, range(6, 20)],
        [4, range(4, 22)],
        [6, range(2, 24)],
        [8, range(2, 24)],
        [10, range(4, 22)],
        [12, range(6, 20)],
        [14, range(2, 24)],
      ];
      for (const [y, xs] of rows) for (const x of xs) p.push({ x, y, z: 0 });
      p.push({ x: 0, y: 7, z: 0 }, { x: 26, y: 7, z: 0 }, { x: 28, y: 7, z: 0 });
      pushGrid(p, 1, range(8, 18), range(2, 12));
      pushGrid(p, 2, range(10, 16), range(4, 10));
      pushGrid(p, 3, range(12, 14), range(6, 8));
      p.push({ x: 13, y: 7, z: 4 });
      return p;
    },
    pyramid() {
      const p = [];
      pushGrid(p, 0, range(2, 16), range(0, 14));
      pushGrid(p, 1, range(4, 14), range(2, 12));
      pushGrid(p, 2, range(6, 12), range(4, 10));
      pushGrid(p, 3, range(8, 10), range(6, 8));
      return p;
    },
    garden() {
      const p = [];
      pushGrid(p, 0, range(2, 12), range(2, 12));
      pushGrid(p, 1, range(4, 10), range(4, 10));
      pushGrid(p, 2, range(6, 8), range(6, 8));
      return p;
    },
  };

  function fullSet() {
    const tiles = [];
    let id = 0;
    const add = (kind, value, match, copies, extra = {}) => {
      for (let i = 0; i < copies; i += 1) {
        tiles.push({ id: id++, kind, value, match, ...extra });
      }
    };
    for (let n = 1; n <= 9; n += 1) {
      add("dots", n, `dots-${n}`, 4);
      add("bamboo", n, `bamboo-${n}`, 4);
      add("chars", n, `chars-${n}`, 4, { glyph: WAN[n - 1] });
    }
    for (const w of WINDS) add("wind", w.v, `wind-${w.v}`, 4, { glyph: w.g, cap: w.cap });
    add("dragon", "zhong", "dragon-zhong", 4, { glyph: "中" });
    add("dragon", "fa", "dragon-fa", 4, { glyph: "發" });
    add("dragon", "bai", "dragon-bai", 4, { glyph: "白" });
    FLOWERS.forEach((g, i) => add("flower", i, "flower", 1, { glyph: g }));
    SEASONS.forEach((g, i) => add("season", i, "season", 1, { glyph: g }));
    return tiles;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pairsFrom(faces) {
    const by = new Map();
    for (const f of faces) {
      const list = by.get(f.match) ?? [];
      list.push(f);
      by.set(f.match, list);
    }
    const pairs = [];
    for (const list of by.values()) {
      for (let i = 0; i + 1 < list.length; i += 2) pairs.push([list[i], list[i + 1]]);
    }
    return shuffle(pairs);
  }

  function overlaps(a, b) {
    return a.x < b.x + 2 && a.x + 2 > b.x && a.y < b.y + 2 && a.y + 2 > b.y;
  }

  function yOverlap(a, b) {
    return a.y < b.y + 2 && a.y + 2 > b.y;
  }

  function isFreeAmong(tile, live) {
    for (const o of live) {
      if (o === tile) continue;
      if (o.z > tile.z && overlaps(o, tile)) return false;
    }
    let left = false;
    let right = false;
    for (const o of live) {
      if (o === tile || o.z !== tile.z || !yOverlap(o, tile)) continue;
      if (o.x + 2 === tile.x) left = true;
      if (tile.x + 2 === o.x) right = true;
    }
    return !(left && right);
  }

  function liveTiles() {
    return state.tiles.filter((t) => !t.removed);
  }

  function isFree(tile) {
    return !tile.removed && isFreeAmong(tile, liveTiles());
  }

  function deal(layoutName) {
    const slots = LAYOUTS[layoutName]();
    const needed = slots.length;
    if (needed % 2 !== 0) throw new Error("layout must be even");
    const faces = pairsFrom(fullSet()).slice(0, needed / 2).flat();

    for (let attempt = 0; attempt < 80; attempt += 1) {
      const remaining = slots.map((s, i) => ({ ...s, i, open: true }));
      const assigned = new Array(slots.length);
      const pairBag = pairsFrom(faces.slice());
      let ok = true;
      for (const pair of pairBag) {
        const free = remaining.filter((s) => s.open && isFreeAmong(s, remaining.filter((r) => r.open)));
        if (free.length < 2) {
          ok = false;
          break;
        }
        shuffle(free);
        const a = free[0];
        const b = free[1];
        a.open = false;
        b.open = false;
        assigned[a.i] = pair[0];
        assigned[b.i] = pair[1];
      }
      if (ok) {
        return slots.map((slot, i) => ({
          ...slot,
          ...assigned[i],
          removed: false,
          key: `${slot.z}-${slot.x}-${slot.y}-${i}`,
        }));
      }
    }

    const leftover = shuffle(faces.slice());
    return slots.map((slot, i) => ({
      ...slot,
      ...leftover[i],
      removed: false,
      key: `${slot.z}-${slot.x}-${slot.y}-${i}`,
    }));
  }

  function pipMap(n) {
    const cells = [
      [],
      [4],
      [0, 8],
      [0, 4, 8],
      [0, 2, 6, 8],
      [0, 2, 4, 6, 8],
      [0, 2, 3, 5, 6, 8],
      [0, 2, 3, 4, 5, 6, 8],
      [0, 1, 2, 3, 5, 6, 7, 8],
      [0, 1, 2, 3, 4, 5, 6, 7, 8],
    ][n];
    const color = n === 1 ? "green" : n === 5 ? "blue" : "";
    return `<div class="pips" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr)">${
      Array.from({ length: 9 }, (_, i) => (
        cells.includes(i) ? `<span class="pip ${color}"></span>` : "<span></span>"
      )).join("")
    }</div>`;
  }

  function bambooFace(n) {
    if (n === 1) {
      return `<span class="han mark-lg" style="color:#1f7a38">竹</span>`;
    }
    const sticks = Array.from({ length: n }, () => {
      const h = 22 + (n < 5 ? 12 : 4);
      return `<span class="stick" style="height:${h}px"></span>`;
    }).join("");
    return `<div class="bamboos">${sticks}</div>`;
  }

  function faceHTML(tile) {
    switch (tile.kind) {
      case "dots":
        return `${pipMap(tile.value)}<span class="caption">${tile.value}</span>`;
      case "bamboo":
        return `${bambooFace(tile.value)}<span class="caption">${tile.value}</span>`;
      case "chars":
        return `<div><div class="han mark-lg">${tile.glyph}</div><div class="suit">萬</div></div>`;
      case "wind":
        return `<div class="han mark-lg wind">${tile.glyph}</div><span class="caption">${tile.cap}</span>`;
      case "dragon":
        if (tile.value === "zhong") return `<div class="han mark-lg dragon-red">中</div>`;
        if (tile.value === "fa") return `<div class="han mark-lg dragon-green">發</div>`;
        return `<div class="dragon-white"></div>`;
      case "flower":
        return `<div class="han mark-md flower">${tile.glyph}</div><span class="caption">花</span>`;
      case "season":
        return `<div class="han mark-md season">${tile.glyph}</div><span class="caption">季</span>`;
      default:
        return "";
    }
  }

  function layoutMetrics(tiles) {
    const tw = readSize("--tile-w");
    const th = readSize("--tile-h");
    const ux = tw / 2;
    const uy = th / 2;
    let minL = Infinity;
    let minT = Infinity;
    let maxR = -Infinity;
    let maxB = -Infinity;
    for (const t of tiles) {
      const left = t.x * ux + t.z * 6;
      const top = t.y * uy - t.z * 7;
      minL = Math.min(minL, left);
      minT = Math.min(minT, top);
      maxR = Math.max(maxR, left + tw);
      maxB = Math.max(maxB, top + th);
    }
    return { tw, th, ux, uy, minL, minT, width: maxR - minL + 24, height: maxB - minT + 24 };
  }

  function readSize(name) {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  }

  function render() {
    const live = liveTiles();
    const m = layoutMetrics(state.tiles.length ? state.tiles : [{ x: 0, y: 0, z: 0 }]);
    el.board.style.width = `${m.width}px`;
    el.board.style.height = `${m.height}px`;
    el.board.innerHTML = "";

    const sorted = state.tiles.slice().sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
    for (const tile of sorted) {
      if (tile.removed && !tile.animating) continue;
      const node = document.createElement("button");
      node.type = "button";
      node.className = "tile";
      node.dataset.key = tile.key;
      const free = isFreeAmong(tile, live);
      node.classList.add(free ? "free" : "blocked");
      if (state.selected && state.selected.key === tile.key) node.classList.add("selected");
      if (tile.hint) node.classList.add("hint");
      if (tile.animating) node.classList.add("removing");
      const left = tile.x * m.ux + tile.z * 6 - m.minL + 12;
      const top = tile.y * m.uy - tile.z * 7 - m.minT + 12;
      node.style.left = `${left}px`;
      node.style.top = `${top}px`;
      node.style.zIndex = String(tile.z * 200 + tile.y * 4 + tile.x);
      node.innerHTML = `<span class="face">${faceHTML(tile)}</span>`;
      node.setAttribute("aria-label", `${tile.kind} ${tile.value}`);
      node.disabled = !free || state.over;
      node.addEventListener("click", () => onTile(tile));
      el.board.appendChild(node);
    }
    fitBoard();
    updateStats();
  }

  function fitBoard() {
    const box = el.wrap.getBoundingClientRect();
    const bw = el.board.offsetWidth || 1;
    const bh = el.board.offsetHeight || 1;
    const scale = Math.min(box.width / bw, box.height / bh, 1.2);
    el.board.style.transform = `scale(${scale})`;
  }

  function updateStats() {
    const left = liveTiles().length;
    el.tiles.textContent = String(left);
    el.moves.textContent = String(state.matches);
    el.score.textContent = String(state.score);
    el.time.textContent = formatTime(state.seconds);
    el.undo.disabled = state.history.length === 0 || state.over;
  }

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function beep(freq, dur = 0.08, type = "sine", gain = 0.05) {
    try {
      const ctx = beep.ctx || (beep.ctx = new AudioContext());
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.value = gain;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.stop(ctx.currentTime + dur);
    } catch {
      /* audio optional */
    }
  }

  function toast(text) {
    el.toast.hidden = false;
    el.toast.textContent = text;
    clearTimeout(toast.tid);
    toast.tid = setTimeout(() => {
      el.toast.hidden = true;
    }, 2200);
  }

  function onTile(tile) {
    if (state.over || !isFree(tile)) return;
    clearHints();
    if (!state.selected) {
      state.selected = tile;
      beep(520, 0.05);
      render();
      return;
    }
    if (state.selected.key === tile.key) {
      state.selected = null;
      render();
      return;
    }
    if (state.selected.match === tile.match) {
      matchPair(state.selected, tile);
    } else {
      beep(160, 0.1, "square", 0.03);
      state.selected = tile;
      render();
    }
  }

  function matchPair(a, b) {
    const now = Date.now();
    const combo = now - state.lastMatchAt < 4000 && state.matches > 0;
    state.lastMatchAt = now;
    state.history.push({ a: a.key, b: b.key });
    a.animating = true;
    b.animating = true;
    state.selected = null;
    state.matches += 1;
    state.score += combo ? 160 : 100;
    beep(660, 0.07);
    setTimeout(() => beep(880, 0.09), 70);
    render();
    setTimeout(() => {
      a.removed = true;
      b.removed = true;
      a.animating = false;
      b.animating = false;
      render();
      afterMove();
    }, 260);
  }

  function afterMove() {
    if (liveTiles().length === 0) {
      finish(true);
      return;
    }
    if (findPair() === null) {
      toast("Sem jogadas livres — embaralha ou desfaz");
    }
  }

  function findPair() {
    const free = liveTiles().filter(isFree);
    for (let i = 0; i < free.length; i += 1) {
      for (let j = i + 1; j < free.length; j += 1) {
        if (free[i].match === free[j].match) return [free[i], free[j]];
      }
    }
    return null;
  }

  function clearHints() {
    for (const t of state.tiles) t.hint = false;
  }

  function hint() {
    clearHints();
    const pair = findPair();
    if (!pair) {
      toast("Não há pares livres");
      beep(140, 0.12, "square", 0.03);
      return;
    }
    pair[0].hint = true;
    pair[1].hint = true;
    beep(740, 0.08);
    render();
  }

  function undo() {
    const last = state.history.pop();
    if (!last) return;
    for (const t of state.tiles) {
      if (t.key === last.a || t.key === last.b) {
        t.removed = false;
        t.animating = false;
      }
    }
    state.selected = null;
    state.matches = Math.max(0, state.matches - 1);
    state.score = Math.max(0, state.score - 100);
    clearHints();
    render();
  }

  function shuffleRemaining() {
    const leftover = liveTiles();
    if (leftover.length < 2) return;
    const faces = leftover.map((t) => ({
      id: t.id, kind: t.kind, value: t.value, match: t.match, glyph: t.glyph, cap: t.cap,
    }));
    const slots = leftover.map((t) => ({ x: t.x, y: t.y, z: t.z, key: t.key }));
    const next = (() => {
      for (let attempt = 0; attempt < 60; attempt += 1) {
        const remaining = slots.map((s, i) => ({ ...s, i, open: true }));
        const assigned = new Array(slots.length);
        const pairBag = pairsFrom(faces.slice());
        let ok = true;
        for (const pair of pairBag) {
          const free = remaining.filter((s) => s.open && isFreeAmong(s, remaining.filter((r) => r.open)));
          if (free.length < 2) {
            ok = false;
            break;
          }
          shuffle(free);
          remaining[free[0].i].open = false;
          remaining[free[1].i].open = false;
          assigned[free[0].i] = pair[0];
          assigned[free[1].i] = pair[1];
        }
        if (ok) return assigned;
      }
      return shuffle(faces.slice());
    })();
    leftover.forEach((tile, i) => {
      Object.assign(tile, next[i], { removed: false, hint: false });
    });
    state.selected = null;
    state.score = Math.max(0, state.score - 40);
    toast("Peças embaralhadas");
    render();
    if (findPair() === null) toast("Ainda sem jogadas — tenta outra vez");
  }

  function startTimer() {
    stopTimer();
    state.timer = setInterval(() => {
      if (state.over) return;
      state.seconds += 1;
      el.time.textContent = formatTime(state.seconds);
    }, 1000);
  }

  function stopTimer() {
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
  }

  function finish(won) {
    state.over = true;
    stopTimer();
    if (won) {
      const bonus = Math.max(0, 400 - state.seconds);
      state.score += bonus;
      updateStats();
      el.endTitle.textContent = "Vitória";
      el.endText.textContent = `${hello()} A baleia está orgulhosa. ${state.matches} pares em ${formatTime(state.seconds)} · ${state.score} pontos.`;
      beep(523, 0.12);
      setTimeout(() => beep(659, 0.12), 120);
      setTimeout(() => beep(784, 0.22), 240);
    } else {
      el.endTitle.textContent = "Fim da ronda";
      el.endText.textContent = "Sem mais jogadas. Podes embaralhar ou começar de novo.";
    }
    el.end.hidden = false;
    render();
  }

  function hello() {
    return state.player ? `${state.player}, conseguiste!` : "Conseguiste!";
  }

  function newRound(fromMenu) {
    el.end.hidden = true;
    state.tiles = deal(state.layout);
    for (let i = 0; i < 8 && findPair() === null; i += 1) {
      state.tiles = deal(state.layout);
    }
    state.selected = null;
    state.history = [];
    state.score = 0;
    state.matches = 0;
    state.seconds = 0;
    state.lastMatchAt = 0;
    state.over = false;
    if (fromMenu) el.prompt.hidden = true;
    el.greet.textContent = state.player ? `Boa sorte, ${state.player}` : "Boa sorte";
    startTimer();
    render();
  }

  function openMenu() {
    stopTimer();
    el.end.hidden = true;
    el.prompt.hidden = false;
    el.name.focus();
  }

  function startFromPrompt() {
    const name = el.name.value.trim();
    state.player = name;
    try { localStorage.setItem("mahjong-player", name); } catch { /* ignore */ }
    const picked = document.querySelector('input[name="layout"]:checked');
    state.layout = picked ? picked.value : "turtle";
    newRound(true);
    beep(490, 0.08);
  }

  el.start.addEventListener("click", startFromPrompt);
  el.name.addEventListener("keydown", (e) => {
    if (e.key === "Enter") startFromPrompt();
  });
  el.hint.addEventListener("click", hint);
  el.undo.addEventListener("click", undo);
  el.shuffle.addEventListener("click", shuffleRemaining);
  el.helpBtn.addEventListener("click", () => { el.help.hidden = false; });
  el.helpClose.addEventListener("click", () => { el.help.hidden = true; });
  el.neu.addEventListener("click", openMenu);
  el.again.addEventListener("click", () => newRound(true));
  el.menu.addEventListener("click", openMenu);

  document.addEventListener("keydown", (e) => {
    if (!el.prompt.hidden && e.key === "Enter" && document.activeElement === el.name) return;
    if (e.key === "h" || e.key === "H") hint();
    if (e.key === "z" || e.key === "Z") undo();
    if (e.key === "Escape") {
      state.selected = null;
      el.help.hidden = true;
      render();
    }
  });

  window.addEventListener("resize", fitBoard);

  try {
    const saved = localStorage.getItem("mahjong-player");
    if (saved) el.name.value = saved;
  } catch { /* ignore */ }

  el.name.focus();
})();
