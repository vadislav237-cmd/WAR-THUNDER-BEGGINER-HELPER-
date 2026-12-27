/* ==========================================================================
   Броня-сим — песочница бронепробития (страница armor-sim.html)
   Упрощённая учебная модель. Без библиотек и внешних зависимостей.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Утилиты ---------- */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORAGE_KEY = 'wt-armor-sim-best-v1';
  const MAX_LAYERS = 3;

  const plural = (n, forms) => {
    const n10 = Math.abs(n) % 10;
    const n100 = Math.abs(n) % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  };
  /* Язык: статичная разметка переводится через WT_I18N, строки рендера — через tr(ru, en). */
  const i18n = window.WT_I18N;
  const lang = () => (i18n ? i18n.getLang() : 'ru');
  const tr = (ru, en) => (lang() === 'en' ? en : ru);
  const isEn = () => lang() === 'en';
  const counts = (n, ruOne, ruFew, ruMany, enOne, enMany) => (
    isEn() ? (n === 1 ? enOne : enMany) : plural(n, [ruOne, ruFew, ruMany])
  );

  const fmtInt = (value) => (i18n ? i18n.fmtInt(value) : Math.round(value).toLocaleString('ru-RU'));
  const fmtDeg = (value) => (i18n ? i18n.fmtDeg(value) : `${Number(Number(value).toFixed(1)).toLocaleString('ru-RU')}°`);
  const meters = (value) => (isEn() ? `${fmtInt(value)} m` : `${fmtInt(value)} м`);
  const millimetres = (value) => (isEn() ? `${fmtInt(value)} mm` : `${fmtInt(value)} мм`);
  const mps = (value) => (isEn() ? `${fmtInt(value)} m/s` : `${fmtInt(value)} м/с`);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const cloneLayers = (layers) => layers.map((layer) => ({ ...layer }));

  const ICON = {
    remove: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };

  /* ---------- Справочники ---------- */

  /* Названия и описания — геттеры: они всегда отдают текст на текущем языке. */
  const MATERIALS = {
    steel: {
      get label() { return tr('Сталь', 'Steel'); },
      get full() { return tr('гомогенная сталь', 'homogeneous steel'); },
      get short() { return tr('сталь', 'steel'); },
      k: 1.0,
      get kText() { return tr('1,0', '1.0'); }
    },
    alu: {
      get label() { return tr('Алюминий', 'Aluminium'); },
      get full() { return tr('алюминиевая броня', 'aluminium armour'); },
      get short() { return tr('алюминий', 'aluminium'); },
      k: 0.6,
      get kText() { return tr('0,6', '0.6'); }
    },
    comp: {
      get label() { return tr('Композит', 'Composite'); },
      get full() { return tr('композит', 'composite'); },
      get short() { return tr('композит', 'composite'); },
      k: 0.8,
      get kText() { return tr('0,8', '0.8'); }
    }
  };
  const MATERIAL_ORDER = ['steel', 'alu', 'comp'];

  const NATIONS = {
    usa: { get label() { return tr('США', 'USA'); }, get full() { return tr('США', 'USA'); } },
    ussr: { get label() { return tr('СССР / Россия', 'USSR / Russia'); }, get full() { return tr('СССР / Россия', 'USSR / Russia'); } },
    germany: { get label() { return tr('Германия', 'Germany'); }, get full() { return tr('Германия', 'Germany'); } }
  };
  const TYPES = {
    ap: {
      get label() { return tr('ББ', 'AP'); },
      get full() { return tr('калиберный бронебойный', 'full-calibre armour-piercing'); },
      cls: 'sim-type--ap'
    },
    apfsds: {
      get label() { return tr('ОБПС', 'APFSDS'); },
      get full() { return tr('оперённый подкалиберный', 'fin-stabilised sub-calibre'); },
      cls: 'sim-type--apfsds'
    }
  };

  /* Значения игровые, округлённые по открытым оценкам; для наглядности, не для расчётов. */
  const ROUNDS = [
    {
      id: 'm82', nation: 'usa', name: 'M82', type: 'ap', caliber: 90,
      get full() { return tr('90-мм M82', '90 mm M82'); },
      p0: 170, p2000: 125, v0: 810, v2000: 640, norm: 5, ric: 66, ovAngle: 5,
      get core() { return tr('стальной сердечник с наконечником', 'capped steel core'); }
    },
    {
      id: 'm829a2', nation: 'usa', name: 'M829A2', type: 'apfsds', caliber: 120,
      get full() { return tr('120-мм M829A2', '120 mm M829A2'); },
      p0: 700, p2000: 580, v0: 1680, v2000: 1510, norm: 1.5, ric: 73, ovAngle: 3,
      get core() { return tr('обеднённый уран', 'depleted uranium'); }
    },
    {
      id: 'br471', nation: 'ussr', type: 'ap', caliber: 122,
      get name() { return tr('БР-471Б', 'BR-471B'); },
      get full() { return tr('122-мм БР-471Б', '122 mm BR-471B'); },
      p0: 165, p2000: 120, v0: 800, v2000: 640, norm: 4, ric: 65, ovAngle: 5,
      get core() { return tr('стальной сердечник', 'steel core'); }
    },
    {
      id: '3bm42', nation: 'ussr', type: 'apfsds', caliber: 125,
      get name() { return tr('3БМ42', '3BM42'); },
      get full() { return tr('125-мм 3БМ42 «Манго»', '125 mm 3BM42 “Mango”'); },
      p0: 540, p2000: 450, v0: 1700, v2000: 1500, norm: 2, ric: 72, ovAngle: 3,
      get core() { return tr('вольфрамовый сплав', 'tungsten alloy'); }
    },
    {
      id: 'pzgr39', nation: 'germany', name: 'PzGr. 39', type: 'ap', caliber: 88,
      get full() { return tr('88-мм PzGr. 39', '88 mm PzGr. 39'); },
      p0: 175, p2000: 130, v0: 810, v2000: 650, norm: 6, ric: 67, ovAngle: 5,
      get core() { return tr('стальной сердечник с баллистическим наконечником', 'steel core with a ballistic cap'); }
    },
    {
      id: 'dm53', nation: 'germany', name: 'DM53', type: 'apfsds', caliber: 120,
      get full() { return tr('120-мм DM53', '120 mm DM53'); },
      p0: 760, p2000: 640, v0: 1750, v2000: 1600, norm: 1.5, ric: 73, ovAngle: 3,
      get core() { return tr('вольфрамовый сплав', 'tungsten alloy'); }
    }
  ];

  const PRESETS = [
    { id: 'apc', get name() { return tr('БТР', 'APC'); }, layers: [{ material: 'steel', thickness: 20, angle: 30 }, { material: 'alu', thickness: 40, angle: 20 }] },
    { id: 'medium', get name() { return tr('Средний танк', 'Medium tank'); }, layers: [{ material: 'steel', thickness: 80, angle: 55 }] },
    { id: 't72', get name() { return tr('ВЛД Т-72', 'T-72 upper glacis'); }, layers: [{ material: 'steel', thickness: 80, angle: 68 }, { material: 'steel', thickness: 20, angle: 60 }] },
    { id: 'heavy', get name() { return tr('Тяжёлый ОБТ', 'Heavy MBT'); }, layers: [{ material: 'steel', thickness: 170, angle: 68 }, { material: 'steel', thickness: 30, angle: 60 }] },
    { id: 'combo', get name() { return tr('Комбинированная', 'Composite'); }, layers: [{ material: 'steel', thickness: 40, angle: 60 }, { material: 'alu', thickness: 160, angle: 55 }, { material: 'steel', thickness: 80, angle: 65 }] }
  ];
  const DEFAULT_LAYERS = cloneLayers(PRESETS[2].layers);

  const TRIALS = [
    {
      id: 'slope',
      get title() { return tr('Сквозь наклон', 'Through the slope'); },
      get text() {
        return tr(
          'Преграда — <b>100 мм стали под 60°</b>, дистанция — <b>1500 м</b>. Калиберный ББ здесь не справляется: выбери снаряд, который пробьёт лист.',
          'The target is <b>100 mm of steel at 60°</b>, range <b>1500 m</b>. Full-calibre AP can’t handle it here: pick a shell that will punch through the plate.'
        );
      },
      target: [{ material: 'steel', thickness: 100, angle: 60 }],
      distance: 1500,
      round: null,
      nations: null,
      angleEditable: false,
      goal: 'penetrate',
      get success() {
        return tr(
          'В точку! На 1500 м калиберному ББ не хватает, а оперённый подкалиберный ОБПС пробивает наклон.',
          'Spot on! At 1500 m full-calibre AP falls short, while fin-stabilised APFSDS punches through the slope.'
        );
      },
      get failHint() {
        return tr(
          'Калиберному ББ не хватает: на 60° приведённая броня почти вдвое больше толщины. Попробуй ОБПС.',
          'Full-calibre AP falls short: at 60° the effective armour is almost twice the plate thickness. Try APFSDS.'
        );
      }
    },
    {
      id: 'heavy',
      get title() { return tr('Лоб тяжёлого ОБТ', 'Heavy MBT front'); },
      get text() {
        return tr(
          'Два листа: <b>170 мм стали под 68°</b> и <b>30 мм под 60°</b>. Дистанция — <b>2000 м</b>. Найди снаряд, у которого хватит запаса пробития.',
          'Two plates: <b>170 mm of steel at 68°</b> and <b>30 mm at 60°</b>. Range: <b>2000 m</b>. Find a shell with enough penetration left.'
        );
      },
      target: [{ material: 'steel', thickness: 170, angle: 68 }, { material: 'steel', thickness: 30, angle: 60 }],
      distance: 2000,
      round: null,
      nations: null,
      angleEditable: false,
      goal: 'penetrate',
      get success() {
        return tr(
          'Отлично! 3БМ42 «Манго» на 2000 м не дотянул, а M829A2 и DM53 пробивают такую преграду.',
          'Excellent! 3BM42 “Mango” falls short at 2000 m, while M829A2 and DM53 penetrate this target.'
        );
      },
      get failHint() {
        return tr(
          'Нужен снаряд с наибольшим пробитием на 2000 м: обрати внимание на оперённые подкалиберные ОБПС.',
          'You need the shell with the highest penetration at 2000 m: look at the fin-stabilised APFSDS rounds.'
        );
      }
    },
    {
      id: 'range',
      get title() { return tr('Предел дальности', 'Maximum range'); },
      get text() {
        return tr(
          'Преграда — <b>205 мм стали под 65°</b>, снаряд — <b>125-мм 3БМ42 «Манго»</b>. Найди самую большую дистанцию (шаг 100 м), с которой он ещё пробьёт лист.',
          'The target is <b>205 mm of steel at 65°</b> and the shell is the <b>125 mm 3BM42 “Mango”</b>. Find the greatest range (100 m steps) at which it still penetrates the plate.'
        );
      },
      target: [{ material: 'steel', thickness: 205, angle: 65 }],
      distance: null,
      startDistance: 800,
      round: '3bm42',
      nations: null,
      angleEditable: false,
      goal: 'maxDistance',
      optimal: 1900,
      get success() {
        return tr(
          'Точно! 1900 м — предел для 3БМ42 по 205 мм стали под 65°. На 2000 м не хватает всего пары миллиметров.',
          'Exactly! 1900 m is the limit for 3BM42 against 205 mm of steel at 65°. At 2000 m it is just a couple of millimetres short.'
        );
      },
      get failHint() {
        return tr('Слишком далеко — попробуй дистанцию поближе.', 'Too far — try a shorter range.');
      }
    },
    {
      id: 'ricochet',
      get title() { return tr('Рикошет', 'Ricochet'); },
      get text() {
        return tr(
          'Лист — <b>60 мм стали</b>, снаряд — <b>122-мм БР-471Б</b>, дистанция — <b>800 м</b>. Меняй только наклон листа: добейся, чтобы снаряд срикошетил.',
          'The plate is <b>60 mm of steel</b>, the shell is the <b>122 mm BR-471B</b>, range <b>800 m</b>. Change only the plate angle: make the shell ricochet.'
        );
      },
      target: [{ material: 'steel', thickness: 60, angle: 60 }],
      distance: 800,
      round: 'br471',
      nations: null,
      angleEditable: true,
      goal: 'ricochet',
      get success() {
        return tr(
          'Есть рикошет! При 69° эффективный угол встречи достигает 65° — порога для БР-471Б. Дальше наклонять не обязательно.',
          'Ricochet! At 69° the effective impact angle reaches 65°, the threshold for BR-471B. You don’t need to angle it any further.'
        );
      },
      get failHint() {
        return tr('Нужен именно рикошет: увеличь наклон листа.', 'You need an actual ricochet: increase the plate angle.');
      }
    },
    {
      id: 'combo',
      get title() { return tr('Комбинированная броня', 'Composite armour'); },
      get text() {
        return tr(
          'Три листа: <b>40 мм стали под 60°</b>, <b>160 мм алюминия под 55°</b> и <b>80 мм стали под 65°</b>. Дистанция — <b>1500 м</b>, в испытании доступен только германский арсенал.',
          'Three plates: <b>40 mm of steel at 60°</b>, <b>160 mm of aluminium at 55°</b> and <b>80 mm of steel at 65°</b>. Range <b>1500 m</b>; only the German arsenal is available in this trial.'
        );
      },
      target: [{ material: 'steel', thickness: 40, angle: 60 }, { material: 'alu', thickness: 160, angle: 55 }, { material: 'steel', thickness: 80, angle: 65 }],
      distance: 1500,
      round: null,
      nations: ['germany'],
      angleEditable: false,
      goal: 'penetrate',
      get success() {
        return tr(
          'Готово! DM53 с запасом проходит сталь, алюминий и снова сталь, а 88-мм PzGr. 39 безнадёжно застревает.',
          'Done! DM53 comfortably passes steel, aluminium and steel again, while the 88 mm PzGr. 39 gets hopelessly stuck.'
        );
      },
      get failHint() {
        return tr(
          'В германском арсенале есть снаряд помощнее — переключись на ОБПС.',
          'The German arsenal has a more powerful shell — switch to APFSDS.'
        );
      }
    }
  ];

  const MAX_SCORE = TRIALS.length * 100;
  const RANKS = [
    { min: 470, get title() { return tr('Бронебойщик', 'Armour Piercer'); } },
    { min: 370, get title() { return tr('Наводчик', 'Gunner'); } },
    { min: 250, get title() { return tr('Стажёр', 'Trainee'); } },
    { min: 0, get title() { return tr('Новобранец', 'Rookie'); } }
  ];
  const rankFor = (score) => RANKS.find((rank) => score >= rank.min) || RANKS[RANKS.length - 1];
  const solveCost = (fails) => Math.max(40, 100 - 20 * fails);

  /* ---------- Ссылки на DOM ---------- */

  const root = $('[data-sim]');
  if (!root) return;

  const els = {
    shell: root,
    modeButtons: $$('.sim-mode', root),
    trialsBadge: $('[data-trials-badge]', root),
    statSandbox: $('[data-stat-sandbox]', root),
    statTrials: $$('[data-stat-trials]', root),
    statShots: $('[data-stat-shots]', root),
    statTask: $('[data-stat-task]', root),
    statScore: $('[data-stat-score]', root),
    statBest: $('[data-stat-best]', root),

    taskPanel: $('[data-task-panel]', root),
    taskKicker: $('[data-task-kicker]', root),
    taskDots: $('[data-task-dots]', root),
    taskTitle: $('[data-task-title]', root),
    taskText: $('[data-task-text]', root),
    taskFeedback: $('[data-task-feedback]', root),
    taskNext: $('[data-task-next]', root),

    stage: $('[data-stage]', root),
    canvas: $('[data-canvas]', root),
    verdict: $('[data-verdict]', root),
    verdictTitle: $('[data-verdict-title]', root),
    verdictSub: $('[data-verdict-sub]', root),
    canvasChip: $('[data-canvas-chip]', root),

    summary: $('[data-summary]', root),
    fireBtn: $('[data-fire]', root),
    fireLabel: $('[data-fire-label]', root),
    result: $('[data-result]', root),

    nations: $$('.sim-nation', root),
    rounds: $('[data-rounds]', root),
    roundCard: $('[data-round-card]', root),
    roundMeta: $('[data-round-meta]', root),
    roundLock: $('[data-round-lock]', root),

    distance: $('#sim-distance'),
    distanceOutput: $('[data-distance-output]', root),
    distanceHint: $('[data-distance-hint]', root),
    distanceLock: $('[data-distance-lock]', root),

    presets: $('[data-presets]', root),
    layers: $('[data-layers]', root),
    addLayer: $('[data-add-layer]', root),
    layerCount: $('[data-layer-count]', root),
    targetReset: $('[data-target-reset]', root),
    targetLock: $('[data-target-lock]', root),

    toast: $('#toast')
  };

  /* ---------- Состояние ---------- */

  const sandbox = {
    nation: 'usa',
    roundId: 'm829a2',
    distance: 800,
    layers: cloneLayers(DEFAULT_LAYERS),
    shots: 0
  };

  const trials = {
    index: 0,
    fails: 0,
    score: 0,
    completed: false,
    awaitingNext: false,
    results: [],
    feedback: '',
    feedbackType: '',
    summaryShown: false
  };

  const state = {
    mode: 'sandbox',
    trialSetup: null,
    trialsStarted: false,
    lastShot: null,
    animating: false,
    animToken: 0,
    best: null
  };

  const readBest = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const value = Number(raw);
      return Number.isFinite(value) && value > 0 ? Math.min(MAX_SCORE, Math.round(value)) : null;
    } catch (error) {
      return null;
    }
  };
  const writeBest = (value) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(value));
    } catch (error) {
      /* Приватный режим или запрет localStorage — рекорд просто не сохранится */
    }
  };
  state.best = readBest();

  let toastTimer = null;
  const showToast = (message) => {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove('is-visible'), 3200);
  };

  /* ---------- Доступ к данным ---------- */

  const roundById = (id) => ROUNDS.find((round) => round.id === id) || ROUNDS[0];
  const nationRounds = (nation) => ROUNDS.filter((round) => round.nation === nation);
  /* Танк на сцене зависит от нации и типа снаряда: ББ — «классика», ОБПС — современные ОБТ. */
  const SIM_TANKS = window.WT_SIM_TANKS || null;
  const tankFor = (round) => (SIM_TANKS ? SIM_TANKS.get(round.nation, round.type) : null);
  const tankName = (round) => {
    const tank = tankFor(round);
    return tank ? tr(tank.ru, tank.en) : '';
  };
  const isTrialsMode = () => state.mode === 'trials';
  const currentTrial = () => (isTrialsMode() && !trials.completed ? TRIALS[trials.index] : null);

  const getSetup = () => (isTrialsMode() ? state.trialSetup : sandbox);

  const createTrialSetup = (trial) => {
    let nation;
    let roundId;
    if (trial.round) {
      roundId = trial.round;
      nation = roundById(roundId).nation;
    } else if (trial.nations && trial.nations.length) {
      nation = trial.nations[0];
      const pool = nationRounds(nation);
      roundId = (pool.find((round) => round.type === 'ap') || pool[0]).id;
    } else {
      nation = 'usa';
      roundId = 'm82';
    }
    return {
      nation,
      roundId,
      distance: trial.distance != null ? trial.distance : (trial.startDistance || 800),
      layers: cloneLayers(trial.target)
    };
  };

  const getLocks = () => {
    const all = isTrialsMode() && (trials.awaitingNext || trials.completed);
    const trial = currentTrial();
    if (!trial) {
      return {
        all,
        nations: all,
        allowedNations: null,
        roundLocked: all,
        distanceLocked: all,
        targetLocked: all,
        angleLocked: all
      };
    }
    return {
      all,
      nations: all || Boolean(trial.round) || Boolean(trial.nations && trial.nations.length),
      allowedNations: trial.nations || null,
      roundLocked: all || Boolean(trial.round),
      distanceLocked: all || trial.distance != null,
      targetLocked: all || !trial.angleEditable,
      angleLocked: all || !trial.angleEditable
    };
  };

  const sameLayers = (a, b) => a.length === b.length && a.every((layer, index) => (
    layer.material === b[index].material
    && Number(layer.thickness) === Number(b[index].thickness)
    && Number(layer.angle) === Number(b[index].angle)
  ));

  /* ---------- Расчёт ---------- */

  const penetrationAt = (round, distance) => {
    const t = clamp(distance, 0, 2000) / 2000;
    return round.p0 + (round.p2000 - round.p0) * t;
  };

  const velocityAt = (round, distance) => {
    const t = clamp(distance, 0, 2000) / 2000;
    return round.v0 + (round.v2000 - round.v0) * t;
  };

  const layerResistance = (round, layer) => {
    const material = MATERIALS[layer.material] || MATERIALS.steel;
    const overmatch = layer.thickness < 0.35 * round.caliber;
    const norm = round.norm + (overmatch ? round.ovAngle : 0);
    const thetaEff = Math.max(0, layer.angle - norm);
    const threshold = round.ric + (overmatch ? 6 : 0);
    const ricochet = thetaEff >= threshold - 1e-9;
    const resistance = (layer.thickness * material.k) / Math.cos((thetaEff * Math.PI) / 180);
    return {
      material, overmatch, norm, thetaEff, threshold, ricochet, resistance,
      overmatchAngle: overmatch ? round.ovAngle : 0
    };
  };

  const computeShot = (round, distance, layers) => {
    const penetration = penetrationAt(round, distance);
    const velocity = velocityAt(round, distance);
    let budget = penetration;
    const reports = [];
    let outcome = 'penetrated';

    for (let index = 0; index < layers.length; index += 1) {
      const layer = { ...layers[index] };
      const calc = layerResistance(round, layer);
      const item = {
        index,
        layer,
        calc,
        before: budget,
        after: budget,
        status: 'penetrated',
        ratio: 1,
        short: 0,
        vBefore: velocity * Math.sqrt(Math.max(0, budget / penetration)),
        vAfter: 0
      };

      if (calc.ricochet) {
        item.status = 'ricochet';
        item.ratio = 0;
        item.vAfter = item.vBefore;
        reports.push(item);
        outcome = 'ricochet';
        budget = 0;
        break;
      }

      if (budget + 1e-9 >= calc.resistance) {
        item.after = Math.max(0, budget - calc.resistance);
        item.vAfter = velocity * Math.sqrt(Math.max(0, item.after / penetration));
        reports.push(item);
        budget = item.after;
      } else {
        item.status = 'stopped';
        item.short = calc.resistance - budget;
        item.ratio = calc.resistance > 0 ? clamp(budget / calc.resistance, 0, 1) : 0;
        item.after = 0;
        item.vAfter = 0;
        reports.push(item);
        outcome = 'stopped';
        budget = 0;
        break;
      }
    }

    const last = reports[reports.length - 1];
    return {
      round,
      distance,
      layers: cloneLayers(layers),
      penetration,
      velocity,
      reports,
      outcome,
      stopIndex: outcome === 'penetrated' ? -1 : reports.length - 1,
      remaining: outcome === 'penetrated' ? budget : 0,
      residualVelocity: outcome === 'penetrated' && last ? last.vAfter : (outcome === 'ricochet' && last ? last.vBefore : 0),
      short: outcome === 'stopped' && last ? last.short : 0,
      thetaEff: outcome === 'ricochet' && last ? last.calc.thetaEff : null
    };
  };

  const evaluateTrial = (trial, shot, setup, failsSoFar) => {
    const ok = shot.outcome === 'penetrated' && (trial.goal !== 'ricochet') && (
      trial.goal !== 'maxDistance' || setup.distance >= trial.optimal
    );
    const ricochetOk = trial.goal === 'ricochet' && shot.outcome === 'ricochet';
    const success = trial.goal === 'ricochet' ? ricochetOk : ok;

    if (success) {
      const points = solveCost(failsSoFar);
      return {
        ok: true,
        points,
        /* Текст собирается в момент показа, чтобы переключение языка не оставляло старую локаль. */
        message: () => tr(
          `${trial.success} +${points} ${plural(points, ['очко', 'очка', 'очков'])}.`,
          `${trial.success} +${points} ${points === 1 ? 'point' : 'points'}.`
        )
      };
    }

    let message;
    if (trial.goal === 'ricochet') {
      if (shot.outcome === 'ricochet') {
        message = () => trial.success;
      } else if (shot.outcome === 'penetrated' && shot.reports[0]) {
        const item = shot.reports[0];
        message = () => tr(
          `Пока пробитие: при наклоне ${fmtDeg(item.layer.angle)} эффективный угол ${fmtDeg(item.calc.thetaEff)} ниже порога ${fmtDeg(item.calc.threshold)}, а приведённая броня ${millimetres(item.calc.resistance)} меньше запаса ${millimetres(shot.penetration)}. Увеличь наклон.`,
          `Still a penetration: at ${fmtDeg(item.layer.angle)} of slope the effective angle ${fmtDeg(item.calc.thetaEff)} is below the ${fmtDeg(item.calc.threshold)} threshold, and the effective armour of ${millimetres(item.calc.resistance)} is less than the ${millimetres(shot.penetration)} penetration budget. Increase the angle.`
        );
      } else {
        message = () => tr(
          'Снаряд не пробил, но и не срикошетил — нужен именно рикошет. Добавь наклона: эффективный угол встречи должен дойти до порога.',
          'The shell didn’t penetrate, but it didn’t ricochet either — you need an actual ricochet. Add more angle: the effective impact angle must reach the threshold.'
        );
      }
    } else if (trial.goal === 'maxDistance') {
      if (shot.outcome === 'penetrated') {
        message = () => tr(
          `Пробило, но запас ещё есть: осталось ${millimetres(shot.remaining)}. Увеличь дистанцию (шаг 100 м) и попробуй снова.`,
          `It penetrated, but there’s still margin left: ${millimetres(shot.remaining)} remaining. Increase the range (100 m steps) and try again.`
        );
      } else if (shot.outcome === 'stopped') {
        message = () => tr(
          `Слишком далеко: не хватило ${millimetres(shot.short)}. Попробуй дистанцию поближе.`,
          `Too far: ${millimetres(shot.short)} short. Try a shorter range.`
        );
      } else {
        message = () => tr(
          'На таком угле случился рикошет — для этого испытания он не подходит.',
          'That angle caused a ricochet, which doesn’t count for this trial.'
        );
      }
    } else if (shot.outcome === 'stopped') {
      const item = shot.reports[shot.stopIndex];
      message = () => tr(
        `${trial.failHint} Не хватило ${millimetres(shot.short)} на листе №${item.index + 1} (приведённая броня ${millimetres(item.calc.resistance)}).`,
        `${trial.failHint} ${millimetres(shot.short)} short on plate ${item.index + 1} (effective armour ${millimetres(item.calc.resistance)}).`
      );
    } else if (shot.outcome === 'ricochet') {
      message = () => tr(
        `${trial.failHint} На листе №${shot.reports.length} случился рикошет.`,
        `${trial.failHint} The shell ricocheted off plate ${shot.reports.length}.`
      );
    } else {
      message = () => trial.failHint;
    }

    return { ok: false, points: 0, message };
  };

  /* ---------- Отрисовка: верхняя панель ---------- */

  const solvedCount = () => trials.results.filter((points) => typeof points === 'number').length;

  const renderModes = () => {
    els.modeButtons.forEach((button) => {
      const active = button.dataset.mode === state.mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (els.trialsBadge) els.trialsBadge.textContent = `${solvedCount()} / ${TRIALS.length}`;
  };

  const renderStats = () => {
    const inTrials = isTrialsMode();
    if (els.statSandbox) els.statSandbox.hidden = inTrials;
    els.statTrials.forEach((node) => { node.hidden = !inTrials; });
    if (els.statShots) els.statShots.textContent = String(sandbox.shots);
    if (els.statTask) {
      els.statTask.textContent = trials.completed ? tr('готово', 'done') : `${Math.min(trials.index + 1, TRIALS.length)} / ${TRIALS.length}`;
    }
    if (els.statScore) els.statScore.textContent = String(trials.score);
    if (els.statBest) els.statBest.textContent = state.best == null ? '—' : String(state.best);
  };

  /* ---------- Отрисовка: задание испытания ---------- */

  const renderTaskPanel = () => {
    const panel = els.taskPanel;
    if (!isTrialsMode()) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    panel.classList.toggle('is-success', Boolean(trials.awaitingNext && !trials.completed));
    panel.classList.toggle('is-summary', trials.completed);
    els.taskDots.innerHTML = TRIALS.map((trial, index) => {
      const done = typeof trials.results[index] === 'number';
      const current = !trials.completed && index === trials.index;
      return `<span class="${done ? 'is-done' : (current ? 'is-current' : '')}"></span>`;
    }).join('');

    els.taskFeedback.classList.remove('is-success', 'is-fail');

    if (trials.completed) {
      const rank = rankFor(trials.score);
      els.taskKicker.textContent = tr('Испытания пройдены', 'Trials complete');
      els.taskTitle.textContent = tr(`Звание: ${rank.title}`, `Rank: ${rank.title}`);
      els.taskText.innerHTML = tr(
        `Ты набрал <b>${trials.score} из ${MAX_SCORE}</b> очков. Лучший результат: <b>${state.best == null ? trials.score : state.best} из ${MAX_SCORE}</b>. За каждую ошибку стоимость задачи падает на 20 очков, но не ниже 40 — пройди испытания заново, чтобы улучшить счёт.`,
        `You scored <b>${trials.score} out of ${MAX_SCORE}</b> points. Best result: <b>${state.best == null ? trials.score : state.best} out of ${MAX_SCORE}</b>. Each mistake lowers a task’s value by 20 points, but never below 40 — replay the trials to improve your score.`
      );
      if (trials.feedback) {
        els.taskFeedback.textContent = trials.feedback();
        els.taskFeedback.classList.add(trials.feedbackType === 'fail' ? 'is-fail' : 'is-success');
      } else {
        els.taskFeedback.textContent = '';
      }
      els.taskNext.hidden = false;
      els.taskNext.textContent = tr('Пройти заново', 'Play again');
      return;
    }

    const trial = TRIALS[trials.index];
    els.taskKicker.textContent = tr(`Испытание ${trials.index + 1} из ${TRIALS.length}`, `Trial ${trials.index + 1} of ${TRIALS.length}`);
    els.taskTitle.textContent = trial.title;
    els.taskText.innerHTML = trial.text;
    if (trials.feedback) {
      els.taskFeedback.textContent = trials.feedback();
      els.taskFeedback.classList.add(trials.feedbackType === 'success' ? 'is-success' : 'is-fail');
    } else {
      els.taskFeedback.textContent = '';
    }
    els.taskNext.hidden = !trials.awaitingNext;
    els.taskNext.textContent = trials.index === TRIALS.length - 1 ? tr('К итогам', 'See results') : tr('Следующая задача', 'Next task');
  };

  /* ---------- Отрисовка: снаряд ---------- */

  const renderNations = () => {
    const locks = getLocks();
    const setup = getSetup();
    els.nations.forEach((button) => {
      const nation = button.dataset.nation;
      const allowed = !locks.allowedNations || locks.allowedNations.includes(nation);
      button.disabled = locks.nations && (!allowed || locks.all);
      button.classList.toggle('is-active', nation === setup.nation);
      button.setAttribute('aria-pressed', nation === setup.nation ? 'true' : 'false');
    });
  };

  const renderRounds = () => {
    const setup = getSetup();
    const locks = getLocks();
    const pool = nationRounds(setup.nation);
    els.rounds.innerHTML = pool.map((round) => {
      const active = round.id === setup.roundId;
      const type = TYPES[round.type];
      const disabled = locks.roundLocked;
      return `
        <button class="sim-round-btn${active ? ' is-active' : ''}" type="button" data-round="${round.id}" aria-pressed="${active ? 'true' : 'false'}"${disabled ? ' disabled' : ''}>
          <span class="sim-round-btn__name">${round.name}</span>
          <span class="sim-round-btn__sub"><span class="sim-type ${type.cls}">${type.label}</span>${tr(`${round.caliber} мм`, `${round.caliber} mm`)}</span>
        </button>`;
    }).join('');
  };

  const renderRoundCard = () => {
    const setup = getSetup();
    const round = roundById(setup.roundId);
    const type = TYPES[round.type];
    const penetration = penetrationAt(round, setup.distance);
    const velocity = velocityAt(round, setup.distance);
    els.roundMeta.textContent = `${NATIONS[round.nation].full} · ${type.label}`;
    els.roundCard.innerHTML = `
      <div>
        <span class="sim-round-card__title">${round.full} — ${type.full}</span>
        <span class="sim-round-card__meta">${tr(`Сердечник: ${round.core}.`, `Core: ${round.core}.`)}</span>
      </div>
      <div class="sim-round-card__now">
        <span>${tr(`Пробитие на ${meters(setup.distance)}`, `Penetration at ${meters(setup.distance)}`)}</span>
        <strong>${millimetres(penetration)}</strong>
      </div>
      <div class="sim-round-card__stats">
        <div><span>${tr('На 0 м', 'At 0 m')}</span><strong>${millimetres(round.p0)}</strong></div>
        <div><span>${tr('На 2000 м', 'At 2000 m')}</span><strong>${millimetres(round.p2000)}</strong></div>
        <div><span>${tr('Скорость', 'Velocity')}</span><strong>${fmtInt(velocity)}<small>${tr('м/с', 'm/s')}</small></strong></div>
      </div>
      <div class="sim-round-card__facts">
        <span>${tr(`Калибр ${round.caliber} мм`, `Calibre ${round.caliber} mm`)}</span>
        <span>${tr(`Нормализация ${fmtDeg(round.norm)}`, `Normalisation ${fmtDeg(round.norm)}`)}</span>
        <span>${tr(`Рикошет с ${round.ric}°`, `Ricochet from ${round.ric}°`)}</span>
        <span>${tr(`Танк: ${tankName(round)}`, `Tank: ${tankName(round)}`)}</span>
      </div>`;
  };

  const syncRoundButtons = () => {
    const setup = getSetup();
    $$('.sim-round-btn', els.rounds).forEach((button) => {
      const active = button.dataset.round === setup.roundId;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };

  /* ---------- Отрисовка: дистанция ---------- */

  const fillPercent = (value, min, max) => `${((value - min) / (max - min)) * 100}%`;

  const renderDistance = () => {
    const setup = getSetup();
    const locks = getLocks();
    els.distance.value = String(setup.distance);
    els.distance.disabled = locks.distanceLocked;
    els.distance.style.setProperty('--fill', fillPercent(setup.distance, 100, 2000));
    els.distanceOutput.textContent = meters(setup.distance);
    const trial = currentTrial();
    if (isTrialsMode() && trials.awaitingNext) {
      els.distanceLock.hidden = false;
      els.distanceLock.textContent = tr(
        'Задача решена — нажми «Следующая задача», чтобы продолжить.',
        'Task solved — press “Next task” to continue.'
      );
    } else if (isTrialsMode() && trials.completed) {
      els.distanceLock.hidden = false;
      els.distanceLock.textContent = tr(
        'Испытания пройдены — нажми «Пройти заново», чтобы менять настройки.',
        'Trials complete — press “Play again” to change the settings.'
      );
    } else if (isTrialsMode() && trial && trial.distance != null) {
      els.distanceLock.hidden = false;
      els.distanceLock.textContent = tr(
        `В испытании дистанция зафиксирована: ${meters(trial.distance)}.`,
        `The range is fixed in this trial: ${meters(trial.distance)}.`
      );
    } else {
      els.distanceLock.hidden = true;
      els.distanceLock.textContent = '';
    }
  };

  const renderDistanceHint = () => {
    const setup = getSetup();
    const round = roundById(setup.roundId);
    const penetration = penetrationAt(round, setup.distance);
    const loss = Math.round((1 - penetration / round.p0) * 100);
    const lossText = loss > 0
      ? tr(` По сравнению с 0 м запас меньше на <b>${loss}%</b>.`, ` Compared with 0 m, the budget is down by <b>${loss}%</b>.`)
      : '';
    els.distanceHint.innerHTML = tr(
      `На ${meters(setup.distance)} в запасе <strong>${millimetres(penetration)}</strong> пробития.${lossText}`,
      `At ${meters(setup.distance)} you have <strong>${millimetres(penetration)}</strong> of penetration.${lossText}`
    );
    els.canvasChip.textContent = meters(setup.distance);
  };

  /* ---------- Отрисовка: цель ---------- */

  const layerSummaryHTML = (round, layer) => {
    const calc = layerResistance(round, layer);
    const theta = layer.angle > 0 ? `${tr('θ<sub>эфф</sub>', 'θ<sub>eff</sub>')} ${fmtDeg(calc.thetaEff)} → ` : '';
    const tags = [];
    if (calc.overmatch) tags.push(`<span class="sim-ov">${tr('переагрегация', 'overmatch')}</span>`);
    if (calc.ricochet) tags.push(`<span class="sim-rico">${tr('рикошет', 'ricochet')}</span>`);
    const tail = tags.length ? ` · ${tags.join(' · ')}` : '';
    return tr(
      `Приведённая броня: ${theta}<strong>${millimetres(calc.resistance)}</strong>${tail}`,
      `Effective armour: ${theta}<strong>${millimetres(calc.resistance)}</strong>${tail}`
    );
  };

  const renderPresets = () => {
    const trialMode = isTrialsMode();
    els.presets.hidden = trialMode;
    if (trialMode) return;
    const setup = getSetup();
    els.presets.innerHTML = PRESETS.map((preset) => {
      const active = sameLayers(setup.layers, preset.layers);
      return `<button class="sim-preset${active ? ' is-active' : ''}" type="button" data-preset="${preset.id}" aria-pressed="${active ? 'true' : 'false'}">${preset.name}</button>`;
    }).join('');
  };

  const renderLayers = () => {
    const setup = getSetup();
    const round = roundById(setup.roundId);
    const locks = getLocks();
    const trialMode = isTrialsMode();

    els.presets.hidden = trialMode;
    els.targetReset.hidden = trialMode;
    els.targetReset.disabled = locks.all;
    els.addLayer.hidden = trialMode;
    els.addLayer.disabled = locks.all || setup.layers.length >= MAX_LAYERS;
    els.layerCount.textContent = `${setup.layers.length} / ${MAX_LAYERS}`;

    // В испытании без режима «только наклон» управление листами скрываем совсем
    const trial = currentTrial();
    const showFields = !trialMode || Boolean(trial && trial.angleEditable);

    els.layers.innerHTML = setup.layers.map((layer, index) => {
      const material = MATERIALS[layer.material] || MATERIALS.steel;
      const materialDisabled = locks.targetLocked || trialMode;
      const thicknessDisabled = locks.targetLocked || trialMode;
      const angleDisabled = locks.angleLocked;
      const canRemove = !trialMode && setup.layers.length > 1 && !locks.all;

      const materialField = showFields ? `
        <div class="sim-field">
          <div class="sim-field__top"><label for="sim-layer-${index}-mat">${tr('Материал', 'Material')}</label></div>
          <select class="sim-select" id="sim-layer-${index}-mat" data-layer-field="material" data-layer-index="${index}"${materialDisabled ? ' disabled' : ''}>
            ${MATERIAL_ORDER.map((key) => `<option value="${key}"${key === layer.material ? ' selected' : ''}>${tr(`${MATERIALS[key].label} · стойкость ${MATERIALS[key].kText}`, `${MATERIALS[key].label} · resistance ${MATERIALS[key].kText}`)}</option>`).join('')}
          </select>
        </div>` : '';

      const thicknessField = showFields ? `
        <div class="sim-field">
          <div class="sim-field__top">
            <label for="sim-layer-${index}-thick">${tr('Толщина', 'Thickness')}</label>
            <output for="sim-layer-${index}-thick" data-layer-out="thickness" data-layer-index="${index}">${millimetres(layer.thickness)}</output>
          </div>
          <input class="sim-range__input" type="range" id="sim-layer-${index}-thick" min="10" max="300" step="5" value="${layer.thickness}" data-layer-field="thickness" data-layer-index="${index}" style="--fill:${fillPercent(layer.thickness, 10, 300)}"${thicknessDisabled ? ' disabled' : ''}>
        </div>` : '';

      const lockedLayer = !showFields;
      const angleField = showFields ? `
        <div class="sim-field">
          <div class="sim-field__top">
            <label for="sim-layer-${index}-angle">${tr('Наклон от вертикали', 'Slope from vertical')}</label>
            <output for="sim-layer-${index}-angle" data-layer-out="angle" data-layer-index="${index}">${fmtInt(layer.angle)}°</output>
          </div>
          <input class="sim-range__input" type="range" id="sim-layer-${index}-angle" min="0" max="75" step="1" value="${layer.angle}" data-layer-field="angle" data-layer-index="${index}" style="--fill:${fillPercent(layer.angle, 0, 75)}"${angleDisabled ? ' disabled' : ''}>
        </div>` : '';

      // В испытаниях не показываем живой расчёт, чтобы не подсказывать ответ до выстрела
      const summaryHTML = trialMode
        ? layerStaticSummary(layer)
        : layerSummaryHTML(round, layer);
      const lockedSummary = `<p class="sim-layer__summary" data-layer-summary="${index}">${summaryHTML}</p>`;

      return `
        <div class="sim-layer${lockedLayer ? ' is-locked' : ''}" data-layer-index="${index}">
          <div class="sim-layer__head">
            <span class="sim-layer__num" aria-hidden="true">${index + 1}</span>
            <span class="sim-layer__title">${tr(`Лист ${index + 1}`, `Plate ${index + 1}`)}</span>
            ${canRemove ? `<button class="sim-layer__remove" type="button" data-remove-layer="${index}" aria-label="${tr(`Удалить лист ${index + 1}`, `Remove plate ${index + 1}`)}">${ICON.remove}</button>` : ''}
          </div>
          ${materialField}
          ${thicknessField}
          ${angleField}
          ${lockedSummary}
        </div>`;
    }).join('');
  };

  const layerStaticSummary = (layer) => {
    const material = MATERIALS[layer.material] || MATERIALS.steel;
    return tr(
      `<strong>${millimetres(layer.thickness)}</strong> · ${material.short} · наклон ${fmtInt(layer.angle)}°`,
      `<strong>${millimetres(layer.thickness)}</strong> · ${material.short} · slope ${fmtInt(layer.angle)}°`
    );
  };

  const renderLayerSummaries = () => {
    const setup = getSetup();
    const round = roundById(setup.roundId);
    const trialMode = isTrialsMode();
    setup.layers.forEach((layer, index) => {
      const node = $(`[data-layer-summary="${index}"]`, els.layers);
      if (node) node.innerHTML = trialMode ? layerStaticSummary(layer) : layerSummaryHTML(round, layer);
    });
  };

  const renderLockNotes = () => {
    const trial = currentTrial();
    const hideRound = () => {
      els.roundLock.hidden = true;
      els.roundLock.textContent = '';
    };
    const hideTarget = () => {
      els.targetLock.hidden = true;
      els.targetLock.textContent = '';
    };

    if (isTrialsMode() && trials.awaitingNext) {
      els.roundLock.hidden = false;
      els.roundLock.textContent = tr(
        'Задача решена — настройки зафиксированы до следующей задачи.',
        'Task solved — settings are locked until the next task.'
      );
      els.targetLock.hidden = false;
      els.targetLock.textContent = tr('Задача решена — нажми «Следующая задача».', 'Task solved — press “Next task”.');
      return;
    }

    if (isTrialsMode() && trials.completed) {
      els.roundLock.hidden = false;
      els.roundLock.textContent = tr(
        'Испытания пройдены. Нажми «Пройти заново», чтобы улучшить результат.',
        'Trials complete. Press “Play again” to improve your result.'
      );
      els.targetLock.hidden = false;
      els.targetLock.textContent = tr(
        'Испытания пройдены — цель больше не меняется.',
        'Trials complete — the target no longer changes.'
      );
      return;
    }

    if (isTrialsMode() && trial) {
      if (trial.round) {
        els.roundLock.hidden = false;
        els.roundLock.textContent = tr(
          `В испытании снаряд зафиксирован: ${roundById(trial.round).full}.`,
          `The shell is fixed in this trial: ${roundById(trial.round).full}.`
        );
      } else if (trial.nations && trial.nations.length) {
        els.roundLock.hidden = false;
        els.roundLock.textContent = tr(
          `В испытании доступен только один арсенал — ${NATIONS[trial.nations[0]].label}.`,
          `Only one arsenal is available in this trial — ${NATIONS[trial.nations[0]].label}.`
        );
      } else {
        hideRound();
      }
      els.targetLock.hidden = false;
      els.targetLock.textContent = trial.angleEditable
        ? tr(
          'Цель зафиксирована: в этом испытании меняется только наклон листа.',
          'The target is locked: only the plate angle can be changed in this trial.'
        )
        : tr('Цель зафиксирована условиями испытания.', 'The target is fixed by the trial conditions.');
      return;
    }

    hideRound();
    hideTarget();
  };

  /* ---------- Отрисовка: сводка и кнопка выстрела ---------- */

  const renderSummary = () => {
    const setup = getSetup();
    const round = roundById(setup.roundId);
    const count = setup.layers.length;
    const penetration = penetrationAt(round, setup.distance);
    els.summary.innerHTML = tr(
      `<strong>${round.full}</strong> · ${meters(setup.distance)} · ${count} ${plural(count, ['лист', 'листа', 'листов'])} · <b>${millimetres(penetration)}</b> пробития`,
      `<strong>${round.full}</strong> · ${meters(setup.distance)} · ${count} ${count === 1 ? 'plate' : 'plates'} · <b>${millimetres(penetration)}</b> penetration`
    );
  };

  const isFireLocked = () => isTrialsMode() && (trials.awaitingNext || trials.completed);

  const updateFireButton = () => {
    const locked = isFireLocked();
    els.fireBtn.disabled = state.animating || locked;
    if (locked) {
      els.fireLabel.textContent = trials.completed ? tr('Испытания пройдены', 'Trials complete') : tr('Задача решена', 'Task solved');
    } else {
      els.fireLabel.textContent = tr('Выстрел', 'Fire');
    }
  };

  /* ---------- Отрисовка: результат словами ---------- */

  const layerTitle = (round, layer) => {
    const material = MATERIALS[layer.material] || MATERIALS.steel;
    return tr(
      `Лист ${round} · ${material.short} · ${millimetres(layer.thickness)} · ${fmtInt(layer.angle)}°`,
      `Plate ${round} · ${material.short} · ${millimetres(layer.thickness)} · ${fmtInt(layer.angle)}°`
    );
  };

  const renderResultIdle = () => {
    els.result.className = 'sim-result';
    const inTrials = isTrialsMode();
    const solved = inTrials && trials.awaitingNext;
    const done = inTrials && trials.completed;
    const heading = done
      ? tr('Испытания пройдены', 'Trials complete')
      : (solved ? tr('Задача решена', 'Task solved') : (inTrials ? tr('Ждём выстрела', 'Waiting for your shot') : tr('Как играть', 'How to play')));
    let text = tr(
      'Выбери снаряд, настрой дистанцию и броню, затем нажми «Выстрел». Расчёт мгновенный, а разбор покажет, что случилось с каждым листом.',
      'Pick a shell, set the range and armour, then press “Fire”. The calculation is instant, and the breakdown shows what happened to each plate.'
    );
    if (done) {
      text = tr(
        'Итог и звание — в панели задания. Нажми «Пройти заново», чтобы улучшить счёт, или вернись в песочницу и поэкспериментируй со снарядами и бронёй.',
        'Your result and rank are in the task panel. Press “Play again” to improve your score, or go back to the sandbox and experiment with shells and armour.'
      );
    } else if (solved) {
      text = tr(
        'Условие выполнено. Нажми «Следующая задача» в панели задания, чтобы продолжить, или «К итогам», если это была последняя задача.',
        'Condition met. Press “Next task” in the task panel to continue, or “See results” if that was the last task.'
      );
    } else if (inTrials) {
      text = tr(
        'Выполни условие задания и нажми «Выстрел» — покажем разбор по каждому листу.',
        'Meet the task condition and press “Fire” — we’ll show a breakdown for every plate.'
      );
    }
    els.result.innerHTML = `
      <div class="sim-empty">
        <h3>${heading}</h3>
        <p>${text}</p>
        <ol class="sim-empty__steps">
          <li><span aria-hidden="true">1</span><strong>${tr('Снаряд', 'Shell')}</strong><small>${tr('арсенал, тип и пробитие', 'arsenal, type and penetration')}</small></li>
          <li><span aria-hidden="true">2</span><strong>${tr('Цель и дистанция', 'Target and range')}</strong><small>${tr('листы, толщина, наклон', 'plates, thickness, slope')}</small></li>
          <li><span aria-hidden="true">3</span><strong>${tr('Выстрел', 'Fire')}</strong><small>${tr('пробитие, рикошет или нет', 'penetration, ricochet or neither')}</small></li>
        </ol>
      </div>`;
  };

  const renderResult = (shot) => {
    const { round, reports, outcome } = shot;
    const totalResistance = reports.reduce((sum, item) => sum + (item.status === 'ricochet' ? 0 : item.calc.resistance), 0);
    const badgeText = tr(
      { penetrated: 'Пробитие', stopped: 'Не пробил', ricochet: 'Рикошет' }[outcome],
      { penetrated: 'Penetration', stopped: 'No penetration', ricochet: 'Ricochet' }[outcome]
    );
    const last = reports[reports.length - 1];

    let lead;
    if (outcome === 'penetrated') {
      const wordRu = shot.layers.length === 1
        ? 'лист'
        : `все ${shot.layers.length} ${plural(shot.layers.length, ['лист', 'листа', 'листов'])}`;
      const wordEn = shot.layers.length === 1 ? 'the plate' : `all ${shot.layers.length} plates`;
      lead = tr(
        `Снаряд <strong>${round.full}</strong> пробил ${wordRu}: в запасе осталось <strong>${millimetres(shot.remaining)}</strong> пробития, скорость после цели — <strong>${mps(shot.residualVelocity)}</strong>.`,
        `The <strong>${round.full}</strong> shell penetrated ${wordEn}: <strong>${millimetres(shot.remaining)}</strong> of penetration left, velocity after the target — <strong>${mps(shot.residualVelocity)}</strong>.`
      );
    } else if (outcome === 'stopped') {
      const passed = shot.stopIndex;
      const tailRu = `застрял в листе №${shot.stopIndex + 1}: не хватило <strong>${millimetres(shot.short)}</strong> приведённой брони.`;
      const tailEn = `got stuck in plate ${shot.stopIndex + 1}: <strong>${millimetres(shot.short)}</strong> of effective armour short.`;
      lead = tr(
        passed > 0
          ? `Снаряд <strong>${round.full}</strong> прошёл ${passed} ${plural(passed, ['лист', 'листа', 'листов'])}, но ${tailRu}`
          : `Снаряд <strong>${round.full}</strong> ${tailRu}`,
        passed > 0
          ? `The <strong>${round.full}</strong> shell passed ${passed} ${passed === 1 ? 'plate' : 'plates'}, but ${tailEn}`
          : `The <strong>${round.full}</strong> shell ${tailEn}`
      );
    } else {
      lead = tr(
        `На листе №${reports.length} угол встречи достиг порога: снаряд <strong>${round.full}</strong> срикошетил и ушёл в сторону.`,
        `On plate ${reports.length} the impact angle reached the threshold: the <strong>${round.full}</strong> shell ricocheted and glanced away.`
      );
    }

    let statsHTML;
    if (outcome === 'penetrated') {
      statsHTML = `
        <div><span>${tr('Пробитие на дистанции', 'Penetration at range')}</span><strong>${millimetres(shot.penetration)}</strong></div>
        <div><span>${tr('Преграда целиком', 'Target total')}</span><strong>${millimetres(totalResistance)}</strong></div>
        <div><span>${tr('Остаток пробития', 'Penetration left')}</span><strong>${millimetres(shot.remaining)}</strong></div>
        <div><span>${tr('Скорость после цели', 'Velocity after target')}</span><strong>${mps(shot.residualVelocity)}</strong></div>`;
    } else if (outcome === 'stopped') {
      statsHTML = `
        <div><span>${tr('Пробитие на дистанции', 'Penetration at range')}</span><strong>${millimetres(shot.penetration)}</strong></div>
        <div><span>${tr('Преграда целиком', 'Target total')}</span><strong>${millimetres(totalResistance)}</strong></div>
        <div><span>${tr('Не хватило', 'Short by')}</span><strong>${millimetres(shot.short)}</strong></div>
        <div><span>${tr('Скорость после цели', 'Velocity after target')}</span><strong>${mps(0)}</strong><small>${tr('снаряд застрял', 'shell stuck')}</small></div>`;
    } else {
      statsHTML = `
        <div><span>${tr('Пробитие на дистанции', 'Penetration at range')}</span><strong>${millimetres(shot.penetration)}</strong></div>
        <div><span>${tr('Угол встречи', 'Impact angle')}</span><strong>${fmtDeg(last.calc.thetaEff)}</strong><small>${tr('порог', 'threshold')} ${fmtDeg(last.calc.threshold)}</small></div>
        <div><span>${tr('Наклон листа', 'Plate slope')}</span><strong>${fmtInt(last.layer.angle)}°</strong><small>${tr('нормализация', 'normalisation')} ${fmtDeg(last.calc.norm)}</small></div>
        <div><span>${tr('Скорость у цели', 'Velocity at target')}</span><strong>${mps(last.vBefore)}</strong><small>${tr('ушёл в сторону', 'glanced away')}</small></div>`;
    }

    const reportHTML = reports.map((item) => {
      const { layer, calc } = item;
      const statusText = tr(
        { penetrated: 'пробит', stopped: 'не пробит', ricochet: 'рикошет' }[item.status],
        { penetrated: 'penetrated', stopped: 'not penetrated', ricochet: 'ricochet' }[item.status]
      );
      let text;
      const thetaLabel = tr('θ<sub>эфф</sub>', 'θ<sub>eff</sub>');
      if (item.status === 'penetrated') {
        text = tr(
          `Приведённая броня <b>${millimetres(calc.resistance)}</b> (${thetaLabel} ${fmtDeg(calc.thetaEff)}). Остаток пробития: <b>${fmtInt(item.before)} → ${fmtInt(item.after)} мм</b>; скорость: <b>${fmtInt(item.vBefore)} → ${fmtInt(item.vAfter)} м/с</b>.`,
          `Effective armour <b>${millimetres(calc.resistance)}</b> (${thetaLabel} ${fmtDeg(calc.thetaEff)}). Penetration left: <b>${fmtInt(item.before)} → ${fmtInt(item.after)} mm</b>; velocity: <b>${fmtInt(item.vBefore)} → ${fmtInt(item.vAfter)} m/s</b>.`
        );
      } else if (item.status === 'stopped') {
        text = tr(
          `Приведённая броня <b>${millimetres(calc.resistance)}</b> (${thetaLabel} ${fmtDeg(calc.thetaEff)}). Запас был ${millimetres(item.before)} — не хватило <b>${millimetres(item.short)}</b>, снаряд застрял внутри листа.`,
          `Effective armour <b>${millimetres(calc.resistance)}</b> (${thetaLabel} ${fmtDeg(calc.thetaEff)}). The budget was ${millimetres(item.before)} — <b>${millimetres(item.short)}</b> short, so the shell got stuck inside the plate.`
        );
      } else {
        text = tr(
          `Эффективный угол встречи <b>${fmtDeg(calc.thetaEff)}</b> достиг порога <b>${fmtDeg(calc.threshold)}</b> (наклон ${fmtInt(layer.angle)}° минус нормализация ${fmtDeg(calc.norm)}). Снаряд ушёл в сторону.`,
          `The effective impact angle <b>${fmtDeg(calc.thetaEff)}</b> reached the <b>${fmtDeg(calc.threshold)}</b> threshold (slope ${fmtInt(layer.angle)}° minus normalisation ${fmtDeg(calc.norm)}). The shell glanced away.`
        );
      }
      if (calc.overmatch) {
        text += ' ' + tr(
          `<span class="sim-overmatch">Тонкий лист: переагрегация дала +${fmtDeg(calc.overmatchAngle)} к нормализации и +6° к порогу рикошета.</span>`,
          `<span class="sim-overmatch">Thin plate: overmatch added +${fmtDeg(calc.overmatchAngle)} to normalisation and +6° to the ricochet threshold.</span>`
        );
      }
      return `
        <li class="sim-report__item is-${item.status}">
          <span class="sim-report__num">${item.index + 1}</span>
          <div class="sim-report__body">
            <div class="sim-report__top">
              <strong>${layerTitle(item.index + 1, layer)}</strong>
              <span class="sim-report__status">${statusText}</span>
            </div>
            <div class="sim-report__bar" aria-hidden="true"><span style="width:${Math.round(item.ratio * 100)}%"></span></div>
            <p class="sim-report__text">${text}</p>
          </div>
        </li>`;
    }).join('');

    let note;
    if (outcome === 'penetrated') {
      const share = shot.remaining / shot.penetration;
      if (share > 0.35) {
        note = tr(
          '<strong>Запас ещё большой.</strong> Попробуй увеличить дистанцию, добавить лист или наклонить его сильнее.',
          '<strong>Plenty of margin left.</strong> Try increasing the range, adding a plate or angling it more.'
        );
      } else if (share > 0.12) {
        note = tr(
          `<strong>Прошло с запасом ${millimetres(shot.remaining)}.</strong> Можно усложнить цель: дальше или круче.`,
          `<strong>Penetrated with ${millimetres(shot.remaining)} to spare.</strong> You can make the target harder: farther or steeper.`
        );
      } else {
        note = tr(
          `<strong>На пределе!</strong> Осталось всего ${millimetres(shot.remaining)} пробития — ещё немного, и снаряд бы застрял.`,
          `<strong>On the edge!</strong> Only ${millimetres(shot.remaining)} of penetration left — a little more and the shell would have stuck.`
        );
      }
    } else if (outcome === 'stopped') {
      note = tr(
        `<strong>Не хватило ${millimetres(shot.short)}.</strong> Варианты: снаряд с большим пробитием, меньшая дистанция или меньший наклон листа.`,
        `<strong>${millimetres(shot.short)} short.</strong> Options: a shell with more penetration, a shorter range or a smaller plate angle.`
      );
    } else {
      note = tr(
        '<strong>Сработал порог рикошета.</strong> Уменьши наклон листа или возьми снаряд с большей нормализацией — например, калиберный ББ.',
        '<strong>The ricochet threshold kicked in.</strong> Reduce the plate angle or take a shell with more normalisation — full-calibre AP, for example.'
      );
    }

    els.result.className = `sim-result is-${outcome}`;
    els.result.innerHTML = `
      <div class="sim-result__head">
        <span class="sim-badge sim-badge--${outcome}">${badgeText}</span>
        <p class="sim-result__lead">${lead}</p>
      </div>
      <div class="sim-result__stats">${statsHTML}</div>
      <ol class="sim-report" aria-label="${tr('Разбор по листам', 'Plate-by-plate breakdown')}">${reportHTML}</ol>
      <p class="sim-result__note">${note}</p>`;
  };

  const updateHud = (shot) => {
    if (!shot) {
      els.verdict.dataset.state = 'idle';
      if (isTrialsMode() && trials.completed) {
        els.verdictTitle.textContent = tr('Испытания пройдены', 'Trials complete');
        els.verdictSub.textContent = tr('Итог — в панели задания', 'Result — in the task panel');
      } else if (isTrialsMode() && trials.awaitingNext) {
        els.verdictTitle.textContent = tr('Задача решена', 'Task solved');
        els.verdictSub.textContent = tr('Нажми «Следующая задача»', 'Press “Next task”');
      } else {
        els.verdictTitle.textContent = tr('Готов к выстрелу', 'Ready to fire');
        els.verdictSub.textContent = isTrialsMode()
          ? tr('Выполни условие и нажми «Выстрел»', 'Meet the condition and press “Fire”')
          : tr('Настрой цель и снаряд', 'Set up the target and shell');
      }
      return;
    }
    const { outcome } = shot;
    els.verdict.dataset.state = outcome;
    if (outcome === 'penetrated') {
      els.verdictTitle.textContent = tr('Пробитие', 'Penetration');
      els.verdictSub.textContent = tr(
        `Остаток скорости ${mps(shot.residualVelocity)} · запас ${millimetres(shot.remaining)}`,
        `Velocity left ${mps(shot.residualVelocity)} · ${millimetres(shot.remaining)} remaining`
      );
    } else if (outcome === 'stopped') {
      els.verdictTitle.textContent = tr('Не пробил', 'No penetration');
      els.verdictSub.textContent = tr(
        `Застрял в листе №${shot.stopIndex + 1} · не хватило ${millimetres(shot.short)}`,
        `Stuck in plate ${shot.stopIndex + 1} · ${millimetres(shot.short)} short`
      );
    } else {
      els.verdictTitle.textContent = tr('Рикошет', 'Ricochet');
      els.verdictSub.textContent = tr(
        `Угол встречи ${fmtDeg(shot.thetaEff)} достиг порога`,
        `Impact angle ${fmtDeg(shot.thetaEff)} reached the threshold`
      );
    }
  };

  /* ---------- Сцена: геометрия ---------- */

  const SHOT_Y = 246;
  const MUZZLE_X = 184;
  const PLATE_HALF_HEIGHT = { 1: 116, 2: 108, 3: 100 };
  const PLATE_CENTERS = { 1: [608], 2: [562, 660], 3: [518, 598, 678] };
  const outcomeLabel = () => tr(
    { penetrated: 'Пробитие', stopped: 'Не пробил', ricochet: 'Рикошет' },
    { penetrated: 'Penetration', stopped: 'No penetration', ricochet: 'Ricochet' }
  );
  const PLATE_STROKE = { steel: '#95acb8', alu: '#d5e1e5', comp: '#70c9cc' };

  const sceneGeometry = (layers) => {
    const count = clamp(layers.length, 1, MAX_LAYERS);
    const halfH = PLATE_HALF_HEIGHT[count];
    const centers = PLATE_CENTERS[count];
    return layers.map((layer, index) => {
      const key = MATERIALS[layer.material] ? layer.material : 'steel';
      const material = MATERIALS[key];
      const angle = clamp(Number(layer.angle) || 0, 0, 75);
      const thickness = clamp(Number(layer.thickness) || 0, 0, 300);
      const rad = (angle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const baseHalfW = clamp(4 + thickness * 0.06, 5, 22);
      // Горизонтальный «пробег» луча внутри листа ограничен 46 px, чтобы три листа помещались на схеме
      const halfW = Math.min(baseHalfW, 23 * cos);
      const cx = centers[index] || centers[centers.length - 1];
      const traverseHalf = halfW / cos;
      return {
        index, key, material, cx, cy: SHOT_Y, angle, thickness, halfW, halfH, rad, cos, sin,
        entryX: cx - traverseHalf,
        exitX: cx + traverseHalf,
        topX: cx + sin * halfH,
        topY: SHOT_Y - cos * halfH
      };
    });
  };

  // Точки пути снаряда: дуло → входы и выходы листов → остановка / отскок / вылет
  const pathForShot = (shot, geo) => {
    const points = [{ x: MUZZLE_X, y: SHOT_Y }];
    if (!shot) {
      points.push({ x: geo[0].entryX, y: SHOT_Y });
      return points;
    }
    let prevX = MUZZLE_X;
    shot.reports.forEach((item) => {
      const plate = geo[item.index] || geo[geo.length - 1];
      points.push({ x: plate.entryX, y: SHOT_Y });
      if (item.status === 'penetrated') {
        points.push({ x: plate.exitX, y: SHOT_Y });
        prevX = plate.exitX;
      } else if (item.status === 'stopped') {
        const stopX = plate.entryX + (plate.exitX - plate.entryX) * clamp(item.ratio, 0, 1);
        points.push({ x: stopX, y: SHOT_Y, stop: true });
        prevX = stopX;
      } else {
        const bounceX = -Math.cos(2 * plate.rad);
        const bounceY = -Math.sin(2 * plate.rad);
        const endX = clamp(plate.entryX + bounceX * 124, 300, 786);
        const endY = clamp(SHOT_Y + bounceY * 124, 62, SHOT_Y - 24);
        points.push({ x: endX, y: endY, ricochet: true });
      }
    });
    if (shot.outcome === 'penetrated') {
      points.push({ x: clamp(prevX + 90, 0, 788), y: SHOT_Y });
    }
    return points;
  };

  const pointsAttr = (points, upto) => points
    .slice(0, upto == null ? points.length : upto)
    .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join(' ');

  const shellMarkup = (attrs) => `
    <g ${attrs}>
      <circle r="17" fill="url(#sim-glow)"/>
      <path d="M15 0 L-8 -3.5 L-13 0 L-8 3.5 Z" fill="#fff4dd" stroke="#ffb45c" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M-25 0 H-11" stroke="#ffb45c" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    </g>`;

  const sceneDefs = () => `
    <defs>
      <pattern id="sim-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="rgba(147,178,193,.11)" stroke-width="1"/>
      </pattern>
      <radialGradient id="sim-ambient" cx="56%" cy="52%" r="58%">
        <stop offset="0" stop-color="#3d8ea3" stop-opacity=".24"/>
        <stop offset="1" stop-color="#3d8ea3" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="sim-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#ffe3b4" stop-opacity=".95"/>
        <stop offset=".38" stop-color="#ffb45c" stop-opacity=".55"/>
        <stop offset="1" stop-color="#ffb45c" stop-opacity="0"/>
      </radialGradient>
      <marker id="sim-arrow-penetrated" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
        <path d="M0 0 10 5 0 10Z" fill="#7fe0ae"/>
      </marker>
      <marker id="sim-arrow-stopped" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
        <path d="M0 0 10 5 0 10Z" fill="#ff9a7d"/>
      </marker>
      <marker id="sim-arrow-ricochet" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
        <path d="M0 0 10 5 0 10Z" fill="#ffb45c"/>
      </marker>
      <pattern id="sim-pat-steel" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <rect width="9" height="9" fill="#24343e"/>
        <rect width="9" height="2.8" fill="#354b58"/>
        <rect y="4.6" width="9" height="1" fill="#526b79" opacity=".55"/>
      </pattern>
      <pattern id="sim-pat-alu" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <rect width="9" height="9" fill="#586a73"/>
        <rect width="9" height="2.8" fill="#7e929b"/>
        <rect y="4.6" width="9" height="1" fill="#b7c7cd" opacity=".6"/>
      </pattern>
      <pattern id="sim-pat-comp" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <rect width="9" height="9" fill="#1c4a50"/>
        <rect width="9" height="2.8" fill="#2c6c71"/>
        <rect y="4.6" width="9" height="1" fill="#62b5b9" opacity=".55"/>
      </pattern>
    </defs>`;

  const plateMarkup = (plate) => {
    const badgeX = clamp(plate.topX + 9, 496, 787);
    const badgeY = clamp(plate.topY - 5, 60, 372);
    return `
      <g class="sim-plate" data-material="${plate.key}">
        <rect x="${(-plate.halfW).toFixed(2)}" y="${(-plate.halfH).toFixed(2)}" width="${(plate.halfW * 2).toFixed(2)}" height="${plate.halfH * 2}" rx="${Math.min(5, plate.halfW).toFixed(2)}"
          transform="translate(${plate.cx} ${SHOT_Y}) rotate(${plate.angle})"
          fill="url(#sim-pat-${plate.key})" stroke="${PLATE_STROKE[plate.key]}" stroke-width="1.5"/>
        <g class="sim-plate__badge" transform="translate(${badgeX.toFixed(1)} ${badgeY.toFixed(1)})">
          <circle r="10.5" fill="#0c151b" stroke="#ffb45c" stroke-opacity=".75" stroke-width="1.3"/>
          <text x="0" y="0.5" text-anchor="middle" dominant-baseline="central">${plate.index + 1}</text>
        </g>
      </g>`;
  };

  const burstRays = (cx, cy, count, inner, outer, offset) => {
    const rays = [];
    for (let i = 0; i < count; i += 1) {
      const angle = ((offset + (360 / count) * i) * Math.PI) / 180;
      const r1 = inner;
      const r2 = outer * (i % 2 === 0 ? 1 : 0.72);
      rays.push(`<line x1="${(cx + Math.cos(angle) * r1).toFixed(1)}" y1="${(cy + Math.sin(angle) * r1).toFixed(1)}" x2="${(cx + Math.cos(angle) * r2).toFixed(1)}" y2="${(cy + Math.sin(angle) * r2).toFixed(1)}"/>`);
    }
    return rays.join('');
  };

  const impactMarkup = (shot, geo) => {
    if (!shot) return '';
    const out = [];
    shot.reports.forEach((item) => {
      const plate = geo[item.index] || geo[geo.length - 1];
      if (item.status === 'penetrated') {
        out.push(`<ellipse cx="${plate.cx}" cy="${SHOT_Y}" rx="${Math.max(5, plate.halfW / plate.cos).toFixed(1)}" ry="3" fill="#ffcf8a" opacity=".42"/>`);
        out.push(`<circle cx="${plate.cx}" cy="${SHOT_Y}" r="4" fill="#ffe8c4"/>`);
        out.push(`<circle class="sim-burst-ring" cx="${plate.cx}" cy="${SHOT_Y}" r="10" fill="none" stroke="#ffd08c" stroke-width="1.6"/>`);
      } else if (item.status === 'stopped') {
        const stopX = plate.entryX + (plate.exitX - plate.entryX) * clamp(item.ratio, 0, 1);
        out.push(`<circle cx="${stopX.toFixed(1)}" cy="${SHOT_Y}" r="26" fill="url(#sim-glow)"/>`);
        out.push(`<g class="sim-sparks" stroke="#ffd08c" stroke-width="2" stroke-linecap="round">${burstRays(stopX, SHOT_Y, 8, 12, 27, -110)}</g>`);
        out.push(`<circle class="sim-burst-ring" cx="${stopX.toFixed(1)}" cy="${SHOT_Y}" r="12" fill="none" stroke="#ff9a7d" stroke-width="1.8"/>`);
        out.push(shellMarkup(`class="sim-shell sim-shell--stuck" transform="translate(${stopX.toFixed(1)} ${SHOT_Y})"`));
      } else {
        out.push(`<circle cx="${plate.entryX.toFixed(1)}" cy="${SHOT_Y}" r="26" fill="url(#sim-glow)"/>`);
        out.push(`<g class="sim-sparks" stroke="#ffd08c" stroke-width="2" stroke-linecap="round">${burstRays(plate.entryX, SHOT_Y, 7, 9, 25, -150)}</g>`);
        out.push(`<circle class="sim-burst-ring" cx="${plate.entryX.toFixed(1)}" cy="${SHOT_Y}" r="11" fill="none" stroke="#ffb45c" stroke-width="1.8"/>`);
      }
    });
    return out.join('');
  };

  const sceneDescription = (shot, geo, round, distance, phase) => {
    const layersRu = geo.map((plate) => `${plate.material.full} ${millimetres(plate.thickness)}, наклон ${fmtInt(plate.angle)}°`).join('; ');
    const layersEn = geo.map((plate) => `${plate.material.full} ${millimetres(plate.thickness)}, slope ${fmtInt(plate.angle)}°`).join('; ');
    const tank = tankName(round);
    const intro = tank
      ? tr(
        `Схема выстрела: танк ${tank} слева, ${geo.length} ${plural(geo.length, ['лист', 'листа', 'листов'])} брони справа (${layersRu}).`,
        `Shot diagram: ${tank} on the left, ${geo.length} armour ${geo.length === 1 ? 'plate' : 'plates'} on the right (${layersEn}).`
      )
      : tr(
        `Схема выстрела: орудие слева, ${geo.length} ${plural(geo.length, ['лист', 'листа', 'листов'])} брони справа (${layersRu}).`,
        `Shot diagram: the gun is on the left, ${geo.length} armour ${geo.length === 1 ? 'plate' : 'plates'} on the right (${layersEn}).`
      );
    if (!shot) return tr(`${intro} Дистанция ${meters(distance)}, снаряд ${round.full}.`, `${intro} Range ${meters(distance)}, shell ${round.full}.`);
    if (phase === 'flight') {
      return tr(
        `${intro} Снаряд ${round.full} летит к цели на дистанцию ${meters(distance)}.`,
        `${intro} The ${round.full} shell is flying towards the target at ${meters(distance)}.`
      );
    }
    if (shot.outcome === 'penetrated') {
      return tr(
        `${intro} Снаряд ${round.full} пробил все листы и вышел за преграду; остаток пробития ${millimetres(shot.remaining)}.`,
        `${intro} The ${round.full} shell penetrated every plate and exited behind the target; ${millimetres(shot.remaining)} of penetration left.`
      );
    }
    if (shot.outcome === 'stopped') {
      return tr(
        `${intro} Снаряд ${round.full} застрял в листе №${shot.stopIndex + 1}; не хватило ${millimetres(shot.short)} приведённой брони.`,
        `${intro} The ${round.full} shell got stuck in plate ${shot.stopIndex + 1}; ${millimetres(shot.short)} of effective armour short.`
      );
    }
    return tr(
      `${intro} Снаряд ${round.full} срикошетил от листа №${shot.reports.length} и ушёл в сторону.`,
      `${intro} The ${round.full} shell ricocheted off plate ${shot.reports.length} and glanced away.`
    );
  };

  const renderScene = (shot, phase = 'idle') => {
    const setup = getSetup();
    const layers = shot ? shot.layers : setup.layers;
    const geo = sceneGeometry(layers);
    const distance = shot ? shot.distance : setup.distance;
    const round = shot ? shot.round : roundById(setup.roundId);
    const points = pathForShot(shot, geo);
    const fullPath = pointsAttr(points);
    const tracerColor = shot ? { penetrated: '#7fe0ae', stopped: '#ff9a7d', ricochet: '#ffb45c' }[shot.outcome] : '#ffb45c';
    const labelX = ((MUZZLE_X + geo[0].entryX) / 2).toFixed(1);
    const isFinal = phase === 'final' && Boolean(shot);
    const title = isFinal
      ? tr(`Схема выстрела: ${outcomeLabel()[shot.outcome].toLowerCase()}`, `Shot diagram: ${outcomeLabel()[shot.outcome].toLowerCase()}`)
      : tr('Схема выстрела', 'Shot diagram');

    const parts = [];
    parts.push(`<title id="sim-canvas-title">${title}</title>`);
    parts.push(`<desc id="sim-canvas-desc">${sceneDescription(shot, geo, round, distance, phase)}</desc>`);
    parts.push(sceneDefs());
    parts.push('<rect width="800" height="420" fill="#0b141a"/>');
    parts.push('<rect width="800" height="420" fill="url(#sim-grid)"/>');
    parts.push('<ellipse cx="470" cy="230" rx="350" ry="170" fill="url(#sim-ambient)"/>');

    if (!isFinal) {
      parts.push(`<line x1="${MUZZLE_X}" y1="${SHOT_Y}" x2="${geo[0].entryX.toFixed(1)}" y2="${SHOT_Y}" stroke="rgba(255,180,92,.3)" stroke-width="1.4" stroke-dasharray="3 7" stroke-linecap="round"/>`);
    }
    parts.push(`<text class="sim-svg-label" x="${labelX}" y="${SHOT_Y - 13}" text-anchor="middle">${meters(distance)}</text>`);
    if (SIM_TANKS) {
      parts.push(SIM_TANKS.markup(round.nation, round.type));
      parts.push(`<text class="sim-tank-label" x="14" y="172">${tankName(round)}</text>`);
      parts.push(`<text class="sim-tank-sub" x="14" y="188">${NATIONS[round.nation].label} · ${TYPES[round.type].label}</text>`);
    }
    parts.push(geo.map((plate) => plateMarkup(plate)).join(''));

    if (isFinal) {
      const isRicochet = shot.outcome === 'ricochet';
      parts.push(impactMarkup(shot, geo));
      parts.push(`<polyline class="sim-tracer sim-tracer--${shot.outcome}" points="${fullPath}" fill="none" stroke="${tracerColor}" stroke-width="${isRicochet ? 2.6 : 2.2}" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#sim-arrow-${shot.outcome})"/>`);
    } else if (phase === 'flight') {
      parts.push(`<polyline id="sim-flight-trail" points="${MUZZLE_X},${SHOT_Y}" fill="none" stroke="${tracerColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`);
      parts.push(shellMarkup(`id="sim-projectile" class="sim-shell" transform="translate(${MUZZLE_X} ${SHOT_Y})"`));
    } else {
      parts.push(`<circle cx="${geo[0].entryX.toFixed(1)}" cy="${SHOT_Y}" r="5" fill="none" stroke="rgba(255,180,92,.55)" stroke-width="1.4" stroke-dasharray="3 3"/>`);
    }

    els.canvas.innerHTML = parts.join('');
    els.canvas.dataset.outcome = shot ? shot.outcome : 'idle';
    els.canvas.dataset.phase = phase;
  };

  /* ---------- Анимация полёта ---------- */

  const runFlight = (shot, token, onDone) => {
    const geo = sceneGeometry(shot.layers);
    const points = pathForShot(shot, geo);
    const trail = $('#sim-flight-trail', els.canvas);
    const shell = $('#sim-projectile', els.canvas);

    const segments = [];
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1];
      const b = points[i];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const special = Boolean(b.stop || b.ricochet);
      let duration = Math.max(special ? 160 : 55, length * 1.45);
      if (b.stop) duration *= 1.15;
      segments.push({ a, b, duration, easeOut: Boolean(b.stop) });
    }
    const total = segments.reduce((sum, segment) => sum + segment.duration, 0);
    const started = window.performance.now();

    const frame = (now) => {
      if (token !== state.animToken) return;
      const elapsed = now - started;
      let remaining = elapsed;
      let current = segments[segments.length - 1];
      for (let i = 0; i < segments.length; i += 1) {
        if (remaining <= segments[i].duration || i === segments.length - 1) {
          current = segments[i];
          break;
        }
        remaining -= segments[i].duration;
      }
      const t = clamp(remaining / current.duration, 0, 1);
      const eased = current.easeOut ? 1 - Math.pow(1 - t, 2) : t;
      const x = current.a.x + (current.b.x - current.a.x) * eased;
      const y = current.a.y + (current.b.y - current.a.y) * eased;
      const index = points.indexOf(current.b);
      const trailPoints = points.slice(0, index).map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`);
      trailPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      if (trail) trail.setAttribute('points', trailPoints.join(' '));
      if (shell) {
        const deg = (Math.atan2(current.b.y - current.a.y, current.b.x - current.a.x) * 180) / Math.PI;
        shell.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg.toFixed(1)})`);
      }
      if (elapsed >= total) {
        onDone();
        return;
      }
      window.requestAnimationFrame(frame);
    };
    window.requestAnimationFrame(frame);
  };

  /* ---------- Логика: выстрел, смена настроек, испытания ---------- */

  const cancelAnimation = () => {
    state.animToken += 1;
    state.animating = false;
  };

  const clearResultForChange = () => {
    cancelAnimation();
    state.lastShot = null;
    updateHud(null);
    renderResultIdle();
    updateFireButton();
    if (isTrialsMode() && !trials.awaitingNext && !trials.completed && (trials.feedback || trials.feedbackType)) {
      trials.feedback = null;
      trials.feedbackType = '';
      renderTaskPanel();
    }
  };

  const syncPresets = () => {
    if (isTrialsMode()) {
      els.presets.hidden = true;
      return;
    }
    const setup = getSetup();
    $$('.sim-preset', els.presets).forEach((button) => {
      const preset = PRESETS.find((item) => item.id === button.dataset.preset);
      const active = Boolean(preset && sameLayers(setup.layers, preset.layers));
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };

  const refreshDerived = ({ rebuildLayers = false, rebuildRounds = false } = {}) => {
    const setup = getSetup();
    const locks = getLocks();
    const trialMode = isTrialsMode();

    clearResultForChange();

    els.presets.hidden = trialMode;
    els.targetReset.hidden = trialMode;
    els.targetReset.disabled = locks.all;
    els.addLayer.hidden = trialMode;
    els.addLayer.disabled = locks.all || setup.layers.length >= MAX_LAYERS;
    els.layerCount.textContent = `${setup.layers.length} / ${MAX_LAYERS}`;

    if (rebuildRounds) {
      renderNations();
      renderRounds();
    } else {
      syncRoundButtons();
    }

    if (rebuildLayers) renderLayers();
    else renderLayerSummaries();

    if (trialMode) els.presets.hidden = true;
    else syncPresets();

    renderRoundCard();
    renderDistance();
    renderDistanceHint();
    renderLockNotes();
    renderSummary();
    renderStats();
    renderScene(null, 'idle');
    updateFireButton();
  };

  const renderAll = () => {
    cancelAnimation();
    state.lastShot = null;
    renderModes();
    renderStats();
    renderTaskPanel();
    renderNations();
    renderRounds();
    renderRoundCard();
    renderDistance();
    renderDistanceHint();
    renderPresets();
    renderLayers();
    renderLockNotes();
    renderSummary();
    renderScene(null, 'idle');
    updateHud(null);
    renderResultIdle();
    updateFireButton();
  };

  const syncTrialLockedControls = () => {
    renderNations();
    renderRounds();
    renderDistance();
    renderRoundCard();
    renderDistanceHint();
    renderLayers();
    renderLockNotes();
    renderSummary();
    updateFireButton();
  };

  const resetTrialsRun = () => {
    trials.index = 0;
    trials.fails = 0;
    trials.score = 0;
    trials.completed = false;
    trials.awaitingNext = false;
    trials.results = [];
    trials.feedback = '';
    trials.feedbackType = '';
    trials.summaryShown = false;
    state.trialSetup = createTrialSetup(TRIALS[0]);
    state.trialsStarted = true;
  };

  const finalizeShot = (shot, token) => {
    if (token !== state.animToken || state.lastShot !== shot) return;
    state.animating = false;
    state.lastShot = shot;
    renderScene(shot, 'final');
    updateHud(shot);
    renderResult(shot);
    if (isTrialsMode()) handleTrialShot(shot);
    updateFireButton();
  };

  const fireShot = () => {
    if (state.animating || isFireLocked()) return;
    const setup = getSetup();
    const round = roundById(setup.roundId);
    const shot = computeShot(round, setup.distance, cloneLayers(setup.layers));

    if (!isTrialsMode()) {
      sandbox.shots += 1;
      renderStats();
    } else if (trials.feedback) {
      trials.feedback = null;
      trials.feedbackType = '';
      renderTaskPanel();
    }

    const token = ++state.animToken;
    state.lastShot = shot;
    state.animating = !reduceMotion;

    els.verdict.dataset.state = 'idle';
    els.verdictTitle.textContent = tr('Снаряд в полёте', 'Shell in flight');
    els.verdictSub.textContent = `${round.full} · ${meters(setup.distance)}`;
    els.result.className = 'sim-result';
    els.result.innerHTML = `
      <div class="sim-empty sim-empty--pending">
        <h3>${tr('Снаряд в полёте', 'Shell in flight')}</h3>
        <p>${tr(
          `<strong>${round.full}</strong> идёт к цели на ${meters(setup.distance)}. Ещё мгновение — и покажем разбор по листам.`,
          `<strong>${round.full}</strong> is on its way to the target at ${meters(setup.distance)}. One moment — and we’ll show the plate-by-plate breakdown.`
        )}</p>
      </div>`;

    renderScene(shot, 'flight');
    updateFireButton();

    if (reduceMotion) {
      finalizeShot(shot, token);
      return;
    }
    runFlight(shot, token, () => finalizeShot(shot, token));
  };

  const handleTrialShot = (shot) => {
    const trial = currentTrial();
    if (!trial) return;
    const evaluation = evaluateTrial(trial, shot, state.trialSetup, trials.fails);

    if (evaluation.ok) {
      trials.results[trials.index] = evaluation.points;
      trials.score += evaluation.points;
      trials.awaitingNext = true;
      trials.feedback = evaluation.message;
      trials.feedbackType = 'success';
    } else {
      trials.fails += 1;
      trials.feedback = evaluation.message;
      trials.feedbackType = 'fail';
    }

    renderModes();
    renderStats();
    renderTaskPanel();
    if (trials.awaitingNext) syncTrialLockedControls();
    updateFireButton();
  };

  const finishTrials = () => {
    if (!isTrialsMode() || trials.completed) return;
    const previousBest = state.best;
    const isRecord = previousBest == null || trials.score > previousBest;

    trials.completed = true;
    trials.awaitingNext = false;
    if (isRecord) {
      state.best = trials.score;
      writeBest(trials.score);
    }

    if (previousBest == null) {
      trials.feedback = () => tr(
        `Первый результат: ${trials.score} из ${MAX_SCORE}. Теперь есть что улучшать!`,
        `First result: ${trials.score} out of ${MAX_SCORE}. Now there’s something to improve!`
      );
      trials.feedbackType = 'success';
    } else if (isRecord) {
      trials.feedback = () => tr(
        `Новый рекорд: ${trials.score} из ${MAX_SCORE}!`,
        `New best score: ${trials.score} out of ${MAX_SCORE}!`
      );
      trials.feedbackType = 'success';
    } else {
      trials.feedback = () => tr(
        `Рекорд ${previousBest} устоял. Нажми «Пройти заново», чтобы попробовать ещё раз.`,
        `The record of ${previousBest} still stands. Press “Play again” to give it another go.`
      );
      trials.feedbackType = 'fail';
    }

    renderModes();
    renderStats();
    renderTaskPanel();
    syncTrialLockedControls();
    if (isRecord && previousBest != null) {
      showToast(tr(`Новый рекорд: ${trials.score} из ${MAX_SCORE}!`, `New best score: ${trials.score} out of ${MAX_SCORE}!`));
    }
  };

  const setMode = (mode) => {
    if (mode !== 'sandbox' && mode !== 'trials') return;
    if (state.mode === mode) return;
    cancelAnimation();
    state.lastShot = null;
    state.mode = mode;

    if (mode === 'trials') {
      if (!state.trialsStarted) {
        resetTrialsRun();
      } else if (!trials.completed && !trials.awaitingNext) {
        // Возвращаемся в незавершённое испытание — начинаем текущую попытку заново,
        // но сохраняем номер задачи, счёт и число уже допущенных ошибок.
        state.trialSetup = createTrialSetup(TRIALS[trials.index]);
        trials.feedback = '';
        trials.feedbackType = '';
      }
    }
    renderAll();
  };

  const advanceTask = () => {
    if (!isTrialsMode()) return;
    if (trials.completed) {
      cancelAnimation();
      state.lastShot = null;
      resetTrialsRun();
      renderAll();
      els.fireBtn.focus({ preventScroll: true });
      return;
    }
    if (!trials.awaitingNext) return;

    if (trials.index >= TRIALS.length - 1) {
      finishTrials();
      return;
    }

    cancelAnimation();
    state.lastShot = null;
    trials.index += 1;
    trials.fails = 0;
    trials.awaitingNext = false;
    trials.feedback = '';
    trials.feedbackType = '';
    state.trialSetup = createTrialSetup(TRIALS[trials.index]);
    renderAll();
    els.fireBtn.focus({ preventScroll: true });
  };

  /* ---------- Логика: настройки ---------- */

  const chooseNation = (nation) => {
    if (!NATIONS[nation]) return;
    const setup = getSetup();
    if (getLocks().nations || setup.nation === nation) return;
    setup.nation = nation;
    const pool = nationRounds(nation);
    setup.roundId = pool[0].id;
    refreshDerived({ rebuildRounds: true });
  };

  const chooseRound = (roundId) => {
    if (!ROUNDS.some((round) => round.id === roundId)) return;
    const setup = getSetup();
    if (getLocks().roundLocked || setup.roundId === roundId) return;
    if (roundById(roundId).nation !== setup.nation) return;
    setup.roundId = roundId;
    refreshDerived();
  };

  const choosePreset = (presetId) => {
    if (isTrialsMode()) return;
    const preset = PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    const setup = getSetup();
    if (sameLayers(setup.layers, preset.layers)) return;
    setup.layers = cloneLayers(preset.layers);
    refreshDerived({ rebuildLayers: true });
  };

  const addLayer = () => {
    if (isTrialsMode()) return;
    const setup = getSetup();
    if (getLocks().all || setup.layers.length >= MAX_LAYERS) return;
    setup.layers.push({ material: 'steel', thickness: 60, angle: 45 });
    refreshDerived({ rebuildLayers: true });
    const nextField = $(`#sim-layer-${setup.layers.length - 1}-mat`, els.layers);
    if (nextField && typeof nextField.focus === 'function') nextField.focus({ preventScroll: true });
  };

  const removeLayer = (index) => {
    if (isTrialsMode()) return;
    const setup = getSetup();
    if (getLocks().all || setup.layers.length <= 1 || !Number.isInteger(index) || index < 0 || index >= setup.layers.length) return;
    setup.layers.splice(index, 1);
    refreshDerived({ rebuildLayers: true });
    if (typeof els.addLayer.focus === 'function') els.addLayer.focus({ preventScroll: true });
  };

  const resetTarget = () => {
    if (isTrialsMode() || getLocks().all) return;
    const setup = getSetup();
    if (sameLayers(setup.layers, DEFAULT_LAYERS)) return;
    setup.layers = cloneLayers(DEFAULT_LAYERS);
    refreshDerived({ rebuildLayers: true });
  };

  const handleLayerField = (event) => {
    const field = event.target.closest('[data-layer-field]');
    if (!field || field.disabled) return;
    const setup = getSetup();
    const index = Number(field.dataset.layerIndex);
    const layer = setup.layers[index];
    if (!layer) return;
    const kind = field.dataset.layerField;

    if (field.tagName === 'SELECT') {
      if (event.type !== 'change' || kind !== 'material') return;
      layer.material = MATERIALS[field.value] ? field.value : 'steel';
    } else {
      if (event.type !== 'input' || (kind !== 'thickness' && kind !== 'angle')) return;
      const raw = Number(field.value);
      if (!Number.isFinite(raw)) return;
      if (kind === 'thickness') layer.thickness = clamp(Math.round(raw), 10, 300);
      else layer.angle = clamp(Math.round(raw), 0, 75);
      const min = kind === 'angle' ? 0 : 10;
      const max = kind === 'angle' ? 75 : 300;
      const output = $(`[data-layer-out="${kind}"][data-layer-index="${index}"]`, els.layers);
      if (output) output.textContent = kind === 'angle' ? `${fmtInt(layer.angle)}°` : millimetres(layer.thickness);
      field.style.setProperty('--fill', fillPercent(clamp(raw, min, max), min, max));
    }
    refreshDerived();
  };

  /* ---------- События ---------- */

  els.modeButtons.forEach((button) => {
    button.addEventListener('click', () => setMode(button.dataset.mode));
  });

  els.nations.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      chooseNation(button.dataset.nation);
    });
  });

  els.rounds.addEventListener('click', (event) => {
    const button = event.target.closest('[data-round]');
    if (!button || button.disabled) return;
    chooseRound(button.dataset.round);
  });

  els.distance.addEventListener('input', () => {
    if (els.distance.disabled) return;
    const value = Number(els.distance.value);
    if (!Number.isFinite(value)) return;
    getSetup().distance = clamp(Math.round(value / 100) * 100, 100, 2000);
    refreshDerived();
  });

  els.presets.addEventListener('click', (event) => {
    const button = event.target.closest('[data-preset]');
    if (!button || button.disabled) return;
    choosePreset(button.dataset.preset);
  });

  els.layers.addEventListener('input', handleLayerField);
  els.layers.addEventListener('change', handleLayerField);

  els.layers.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove-layer]');
    if (!button || button.disabled) return;
    removeLayer(Number(button.dataset.removeLayer));
  });

  els.addLayer.addEventListener('click', addLayer);
  els.targetReset.addEventListener('click', resetTarget);
  els.fireBtn.addEventListener('click', fireShot);
  els.taskNext.addEventListener('click', advanceTask);

  /* ---------- Смена языка: перерисовываем тексты, не сбрасывая состояние ---------- */

  const rerenderForLang = () => {
    renderModes();
    renderStats();
    renderTaskPanel();
    renderNations();
    renderRounds();
    renderRoundCard();
    renderDistance();
    renderDistanceHint();
    renderPresets();
    renderLayers();
    renderLockNotes();
    renderSummary();
    updateFireButton();
    if (state.animating && state.lastShot) {
      // Снаряд ещё в полёте: не трогаем анимацию, только обновляем подсказки.
      els.verdictTitle.textContent = tr('Снаряд в полёте', 'Shell in flight');
      return;
    }
    if (state.lastShot) {
      renderScene(state.lastShot, 'final');
      updateHud(state.lastShot);
      renderResult(state.lastShot);
    } else {
      renderScene(null, 'idle');
      updateHud(null);
      renderResultIdle();
    }
  };

  document.addEventListener('wt:langchange', rerenderForLang);

  /* ---------- Старт ---------- */

  renderAll();
  root.dataset.ready = 'true';
})();
