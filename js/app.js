(() => {
  'use strict';

  /* ========================================================================
     一、配置与静态插图
     ======================================================================== */

  const DEFAULT_HIGH_THRESHOLD = 78;
  const DEFAULT_LOW_THRESHOLD = 20;
  const THRESHOLD_STORAGE_KEY = 'water-alarm-thresholds-v1';
  const SIM_DURATION = 4800;
  const SLOT_KEYS = ['battery', 'switch', 'buzzer', 'tank'];
  const PART_ORDER = ['battery', 'switch', 'buzzer', 'tank', 'bulb', 'rubber'];

  const SLOT_CONFIG = {
    battery: { no: '01', name: '电源区', hint: '提供电能', icon: 'i-bolt' },
    switch: { no: '02', name: '控制区', hint: '控制通断', icon: 'i-switch' },
    buzzer: { no: '03', name: '发声区', hint: '通电发声', icon: 'i-sound' },
    tank: { no: '04', name: '检测区', hint: '浮球感知水位', icon: 'i-drop' },
  };

  const COMPONENTS = {
    battery: {
      name: '电池盒',
      desc: '提供电能',
      usable: true,
      slot: 'battery',
      terminals: ['+', '−'],
      terminalAria: ['电池盒正极接线柱', '电池盒负极接线柱'],
    },
    switch: {
      name: '开关',
      desc: '控制电路通断',
      usable: true,
      slot: 'switch',
      terminals: ['1', '2'],
      terminalAria: ['开关接线柱 1', '开关接线柱 2'],
    },
    buzzer: {
      name: '蜂鸣器',
      desc: '通电后发出声音',
      usable: true,
      slot: 'buzzer',
      terminals: ['1', '2'],
      terminalAria: ['蜂鸣器接线柱 1', '蜂鸣器接线柱 2'],
    },
    tank: {
      name: '浮球检测器',
      desc: '水位异常时接通电路',
      usable: true,
      slot: 'tank',
      terminals: ['A', 'B'],
      terminalAria: ['浮球检测器接线柱 A', '浮球检测器接线柱 B'],
    },
    bulb: {
      name: '小灯泡',
      desc: '通电后会发光',
      usable: false,
      hint: '小灯泡通电后会发光，但我们要找的是能发出声音的蜂鸣器哦。',
    },
    rubber: {
      name: '橡皮筋',
      desc: '有弹性，不导电',
      usable: false,
      hint: '橡皮筋是绝缘体，电流不能通过它。换一个能导电的零件试试吧！',
    },
  };

  const iconSVG = (name, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#${name}"></use></svg>`;

  function batteryArt() {
    return `<svg class="art-svg art-battery" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="111" rx="43" ry="5" fill="#103247" opacity=".16"/>
      <path d="M118 30c17-5 27 4 29 20" fill="none" stroke="#e2563f" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M42 94c-15 4-23 12-25 19" fill="none" stroke="#24383f" stroke-width="4.2" stroke-linecap="round"/>
      <g stroke="#12303e" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <rect x="39" y="18" width="82" height="84" rx="16" fill="#1b2d35"/>
        <rect x="53" y="9" width="26" height="77" rx="8" fill="#234440"/>
        <rect x="81" y="9" width="26" height="77" rx="8" fill="#234440"/>
        <rect x="59" y="2" width="13" height="11" rx="3" fill="#d7e3e5"/>
        <rect x="87" y="2" width="13" height="11" rx="3" fill="#d7e3e5"/>
        <rect x="53" y="9" width="26" height="13" rx="8" fill="#dbe6e8"/>
        <rect x="81" y="9" width="26" height="13" rx="8" fill="#dbe6e8"/>
        <rect x="53" y="38" width="26" height="25" fill="#2f8b72" stroke="none"/>
        <rect x="81" y="38" width="26" height="25" fill="#2f8b72" stroke="none"/>
        <rect x="39" y="64" width="82" height="38" rx="14" fill="#14252c"/>
        <circle cx="52" cy="84" r="4" fill="#ffc93f" stroke="none"/>
        <circle cx="108" cy="84" r="4" fill="#ffc93f" stroke="none"/>
        <rect x="63" y="80" width="34" height="8" rx="4" fill="#0d1b21" stroke="none"/>
      </g>
      <path d="M60 47l-5 8h5l-2 8 7-10h-5l2-6z" fill="#f5fbfc" stroke="none"/>
      <path d="M88 47l-5 8h5l-2 8 7-10h-5l2-6z" fill="#f5fbfc" stroke="none"/>
      <path d="M60 22v14M88 22v14" stroke="#fff" stroke-opacity=".35" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }

  function switchArt() {
    return `<svg class="art-svg art-switch" viewBox="0 0 160 104" aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="97" rx="47" ry="5" fill="#103247" opacity=".15"/>
      <g stroke="#12303e" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <rect x="29" y="74" width="102" height="17" rx="8" fill="#d9e7ea"/>
        <circle cx="43" cy="82.5" r="3.6" fill="#f6fbfc" stroke-width="2.2"/>
        <circle cx="117" cy="82.5" r="3.6" fill="#f6fbfc" stroke-width="2.2"/>
        <rect x="47" y="33" width="66" height="45" rx="12" fill="#1e87c9"/>
        <rect x="54" y="38" width="52" height="9" rx="4.5" fill="#62b3e2" stroke="none"/>
        <rect x="58" y="25" width="18" height="15" rx="5" fill="#e9f2f4"/>
        <rect x="58" y="76" width="7" height="12" rx="2.5" fill="#b8c9cd"/>
        <rect x="79" y="76" width="7" height="12" rx="2.5" fill="#b8c9cd"/>
        <rect x="100" y="76" width="7" height="12" rx="2.5" fill="#b8c9cd"/>
        <rect x="104" y="22" width="18" height="32" rx="6" fill="#aebfc4"/>
        <circle cx="113" cy="38" r="4.2" fill="#f2f7f8" stroke-width="2.2"/>
        <g class="switch-lever">
          <path d="M60 37H111" fill="none" stroke="#12303e" stroke-width="10" stroke-linecap="round"/>
          <path d="M60 37H111" fill="none" stroke="#eef5f6" stroke-width="6" stroke-linecap="round"/>
          <circle cx="55" cy="37" r="8.5" fill="#ffc83d"/>
          <circle cx="55" cy="37" r="3" fill="#f8fcff" stroke="none"/>
        </g>
      </g>
      <rect x="70" y="52" width="22" height="7" rx="3.5" fill="#ffffff" opacity=".22"/>
    </svg>`;
  }

  function buzzerArt() {
    return `<svg class="art-svg art-buzzer" viewBox="0 0 160 96" aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="86" rx="38" ry="6" fill="#0c2632" opacity=".16"/>
      <g class="buzzer-waves buzzer-waves--left" fill="none" stroke="#ef7d52" stroke-width="3.8" stroke-linecap="round">
        <path d="M42 38c-7 7-7 19 0 26"/>
        <path d="M31 30c-12 12-12 31 0 43" opacity=".55"/>
      </g>
      <g class="buzzer-waves buzzer-waves--right" fill="none" stroke="#ef7d52" stroke-width="3.8" stroke-linecap="round">
        <path d="M118 38c7 7 7 19 0 26"/>
        <path d="M129 30c12 12 12 31 0 43" opacity=".55"/>
      </g>
      <g class="buzzer-body" stroke="#153443" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <rect x="55" y="42" width="50" height="38" rx="12" fill="#2d4955"/>
        <ellipse cx="80" cy="42" rx="25" ry="13" fill="#52707b"/>
        <ellipse cx="80" cy="41" rx="17" ry="8" fill="#263f49" stroke="none"/>
        <circle cx="80" cy="41" r="4.5" fill="#0e222a" stroke="none"/>
        <circle cx="62" cy="69" r="2.6" fill="#ffd166" stroke="none"/>
        <circle cx="98" cy="69" r="2.6" fill="#ffd166" stroke="none"/>
      </g>
    </svg>`;
  }

  function tankArtStatic() {
    return `<svg class="art-svg art-tank" viewBox="0 0 160 110" aria-hidden="true" focusable="false">
      <ellipse cx="82" cy="105" rx="50" ry="5" fill="#103247" opacity=".14"/>
      <rect x="38" y="96" width="90" height="8" rx="4" fill="#2e9fe6" stroke="#12303e" stroke-width="3"/>
      <g stroke="#12303e" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <path d="M60 52H120L110 96H70Z" fill="#eaf9fd"/>
        <path d="M67 74c6-4 12-4 18 0s12 4 18 0 9-4 12-2l-5 22H70Z" fill="#65c8e2" stroke="none"/>
        <path d="M67 74c6-4 12-4 18 0s12 4 18 0 9-4 12-2" fill="none" stroke="#d8f7ff" stroke-width="3"/>
        <path d="M60 52H120" fill="none"/>
        <path d="M66 70h52" fill="none" stroke="#e86a45" stroke-width="2.4" stroke-dasharray="4 4" stroke-linecap="round"/>
      </g>
      <path d="M104 24C104 38 103 48 103 60" fill="none" stroke="#f3f8f5" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="103" cy="66" r="10" fill="#fff" stroke="#12303e" stroke-width="3"/>
      <circle cx="99" cy="62" r="3.4" fill="#fff" opacity=".85"/>
      <g class="tray-lever" stroke="#12303e" stroke-width="2.6" stroke-linejoin="round">
        <path d="M20 22H138" fill="none" stroke-width="9" stroke-linecap="round"/>
        <path d="M20 22H138" fill="none" stroke="#edf4f5" stroke-width="5" stroke-linecap="round"/>
        <rect x="12" y="16" width="15" height="12" rx="4" fill="#ffc83d"/>
        <rect x="129" y="16" width="15" height="12" rx="4" fill="#ffc83d"/>
        <rect x="43" y="12" width="15" height="20" rx="4" fill="#ffc83d"/>
      </g>
      <circle cx="103" cy="56" r="2.6" fill="#f0a11c" stroke="#12303e" stroke-width="2"/>
    </svg>`;
  }

  function tankGhostArt() {
    return `<svg class="tank-ghost-svg" viewBox="0 0 200 280" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 42H192" stroke-width="9"/>
        <rect x="1" y="33" width="20" height="18" rx="5" fill="currentColor" stroke="none"/>
        <rect x="179" y="33" width="20" height="18" rx="5" fill="currentColor" stroke="none"/>
        <rect x="56" y="30" width="22" height="34" rx="6" fill="currentColor" stroke="none"/>
        <path d="M164 43V184" stroke-width="3"/>
        <circle cx="164" cy="205" r="25" stroke-width="7"/>
        <path d="M68 168H190L176 262H82Z" stroke-width="7"/>
        <path d="M74 207c12-8 24-8 36 0s24 8 36 0 18-6 26-2" stroke-width="6"/>
        <path d="M80 195h88" stroke-width="4" stroke-dasharray="6 9"/>
      </g>
      <rect x="36" y="258" width="154" height="14" rx="7" fill="currentColor" opacity=".55"/>
    </svg>`;
  }

  function bulbArt() {
    return `<svg class="art-svg art-bulb" viewBox="0 0 160 104" aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="98" rx="28" ry="5" fill="#0c2632" opacity=".12"/>
      <g stroke="#153443" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <path d="M80 10V5M43 23l-5-5M117 23l5-5M32 53h-6M128 53h6" stroke="#f4ad18" stroke-width="4"/>
        <path d="M80 23c-18 0-30 13-30 30 0 12 7 19 13 26 2.5 2.8 3.5 5.5 3.8 8.5h26.4c.3-3 1.3-5.7 3.8-8.5 6-7 13-14 13-26 0-17-12-30-30-30Z" fill="#ffe7a0"/>
        <path d="M80 39l-8 14h7l-3 11 11-16h-7l3-9z" fill="#f4ad18" stroke="none"/>
        <rect x="63" y="87" width="34" height="9" rx="4" fill="#cbd6d9"/>
        <path d="M66 96h28M69 101h22" stroke-width="3"/>
      </g>
      <path d="M65 32c-5 4-8 9-9 15" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }

  function rubberArt() {
    return `<svg class="art-svg art-rubber" viewBox="0 0 160 96" aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="86" rx="44" ry="6" fill="#0c2632" opacity=".14"/>
      <g fill="none" transform="rotate(-24 80 52)">
        <ellipse cx="80" cy="52" rx="46" ry="22" stroke="#153443" stroke-width="11"/>
        <ellipse cx="80" cy="52" rx="46" ry="22" stroke="#ef6f4f" stroke-width="6.5"/>
      </g>
      <g fill="none" transform="rotate(22 80 52)">
        <ellipse cx="80" cy="52" rx="46" ry="22" stroke="#153443" stroke-width="11"/>
        <ellipse cx="80" cy="52" rx="46" ry="22" stroke="#ffd166" stroke-width="6.5"/>
      </g>
    </svg>`;
  }

  const ART_MAP = {
    battery: batteryArt,
    switch: switchArt,
    buzzer: buzzerArt,
    tank: tankArtStatic,
    bulb: bulbArt,
    rubber: rubberArt,
  };

  function detectionStageHTML() {
    return `<div class="detector-scene" aria-hidden="true">
      <div class="detector-lever"><i class="lever-pivot"></i></div>
      <div class="detector-string"></div>
      <div class="detector-ball"></div>
      <div class="detector-cup">
        <div class="cup-water-clip"><div class="cup-water"></div></div>
        <svg class="cup-outline" viewBox="0 0 320 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path class="cup-glass" d="M20 20 L66 238 Q68 252 82 252 H238 Q252 252 254 238 L300 20 Z"/>
          <ellipse class="cup-rim" cx="160" cy="20" rx="140" ry="18"/>
          <ellipse class="cup-rim-line" cx="160" cy="20" rx="140" ry="18"/>
          <ellipse class="cup-rim-inner" cx="160" cy="23" rx="120" ry="12"/>
          <path class="cup-highlight" d="M55 62 L92 220"/>
        </svg>
        <div class="cup-mark cup-mark--low" data-cup-mark="low" style="bottom: ${thresholdToCupBottom(state.lowThreshold).toFixed(2)}%"><span data-cup-label="low">低水位 ${state.lowThreshold}%</span></div>
        <div class="cup-mark cup-mark--high" data-cup-mark="high" style="bottom: ${thresholdToCupBottom(state.highThreshold).toFixed(2)}%"><span data-cup-label="high">高水位 ${state.highThreshold}%</span></div>
      </div>
    </div>`;
  }

  function successArtHTML() {
    return `<svg viewBox="0 0 160 130" aria-hidden="true" focusable="false">
      <circle cx="80" cy="64" r="56" fill="#e2f4f1"/>
      <circle cx="80" cy="64" r="63" fill="none" stroke="#bfe3df" stroke-width="2" stroke-dasharray="4 7" stroke-linecap="round"/>
      <g class="result-wave result-waves-left" fill="none" stroke="#ef6f4f" stroke-width="4" stroke-linecap="round">
        <path d="M35 46c-9 10-9 26 0 36"/>
        <path d="M22 36c-15 17-15 40 0 57" opacity=".55"/>
      </g>
      <g class="result-wave result-waves-right" fill="none" stroke="#ef6f4f" stroke-width="4" stroke-linecap="round">
        <path d="M125 46c9 10 9 26 0 36"/>
        <path d="M138 36c15 17 15 40 0 57" opacity=".55"/>
      </g>
      <g stroke="#153443" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <rect x="57" y="51" width="46" height="38" rx="12" fill="#2d4955"/>
        <ellipse cx="80" cy="51" rx="23" ry="12" fill="#52707b"/>
        <ellipse cx="80" cy="50" rx="15" ry="7" fill="#263f49" stroke="none"/>
        <circle cx="80" cy="50" r="4" fill="#0e222a" stroke="none"/>
        <circle cx="64" cy="76" r="2.5" fill="#ffd166" stroke="none"/>
        <circle cx="96" cy="76" r="2.5" fill="#ffd166" stroke="none"/>
      </g>
      <circle cx="112" cy="96" r="16" fill="#e85f3b" stroke="#fffdf7" stroke-width="4"/>
      <path d="m105 96 5 5 9-10" fill="none" stroke="#fffdf7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  function failArtHTML() {
    return `<svg viewBox="0 0 160 130" aria-hidden="true" focusable="false">
      <circle cx="80" cy="64" r="56" fill="#fff1df"/>
      <circle cx="80" cy="64" r="63" fill="none" stroke="#f0d9b5" stroke-width="2" stroke-dasharray="4 7" stroke-linecap="round"/>
      <path d="M80 18c17 24 31 39 31 57a31 31 0 0 1-62 0c0-18 14-33 31-57Z" fill="#bfe8f3" stroke="#153443" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M60 82c7-5 13-5 20 0s13 5 20 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M63 94c6-4 11-4 17 0s11 4 17 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
      <path d="M61 58c4-5 9-8 15-9" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
      <circle cx="112" cy="96" r="16" fill="#e85f3b" stroke="#fffdf7" stroke-width="4"/>
      <path d="m106 90 12 12M118 90l-12 12" fill="none" stroke="#fffdf7" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
  }

  /* ========================================================================
     二、状态、DOM 与工具
     ======================================================================== */

  const state = {
    slots: { battery: null, switch: null, buzzer: null, tank: null },
    wires: [],
    nextWireId: 1,
    switchClosed: false,
    water: 0,
    selectedPart: null,
    selectedTerminal: null,
    hoverTerminal: null,
    completed: false,
    alarmOn: false,
    lowAlarmOn: false,
    lowThreshold: DEFAULT_LOW_THRESHOLD,
    highThreshold: DEFAULT_HIGH_THRESHOLD,
    soundOn: true,
    sim: { running: false, raf: 0, timer: 0, runId: 0 },
  };

  let partDrag = null;
  let termDrag = null;
  const autoScroll = { raf: 0, dir: 0, kind: null, x: 0, y: 0 };
  let ignoreBenchClickUntil = 0;
  let wireFitRaf = 0;
  let toastShowTimer = 0;
  let toastHideTimer = 0;
  let confettiTimer = 0;
  let benchObserver = null;

  const modalInfo = { open: false, prevFocus: null, type: null, onClose: null };

  const dom = {
    appShell: document.getElementById('appShell'),
    partsGrid: document.getElementById('partsGrid'),
    benchColumn: document.querySelector('.bench-column'),
    bench: document.getElementById('bench'),
    wiresLayer: document.getElementById('wiresLayer'),
    wirePreviewLayer: document.getElementById('wirePreviewLayer'),
    coachText: document.getElementById('coachText'),
    liveStatus: document.getElementById('liveStatus'),
    liveStatusText: document.getElementById('liveStatusText'),
    waterSlider: document.getElementById('waterSlider'),
    waterValue: document.getElementById('waterValue'),
    simulateBtn: document.getElementById('simulateBtn'),
    simulateBtnText: document.getElementById('simulateBtnText'),
    resetWaterBtn: document.getElementById('resetWaterBtn'),
    thresholdBtn: document.getElementById('thresholdBtn'),
    soundBtn: document.getElementById('soundBtn'),
    soundBtnLabel: document.getElementById('soundBtnLabel'),
    helpBtn: document.getElementById('helpBtn'),
    resetBtn: document.getElementById('resetBtn'),
    progressBadge: document.getElementById('progressBadge'),
    steps: {},
    slots: {},
    toast: document.getElementById('toast'),
    toastIcon: document.getElementById('toastIcon'),
    toastText: document.getElementById('toastText'),
    confettiLayer: document.getElementById('confettiLayer'),
    modal: document.getElementById('modal'),
    modalCard: document.getElementById('modalCard'),
    modalContent: document.getElementById('modalContent'),
  };

  SLOT_KEYS.forEach((key) => {
    dom.slots[key] = document.querySelector(`.slot[data-slot="${key}"]`);
  });
  [1, 2, 3].forEach((n) => {
    const el = document.querySelector(`.step[data-step="${n}"]`);
    dom.steps[n] = {
      el,
      num: el.querySelector('.step-num'),
      text: document.getElementById(`step${n}Text`),
      state: document.getElementById(`step${n}State`),
    };
  });

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const thresholdToCupBottom = (value) => 4 + Number(value) * 0.88;
  const terminalOwner = (id) => String(id).split(':')[0];
  const terminalIndex = (id) => Number(String(id).split(':')[1]);
  const terminalSide = (id) => {
    const owner = terminalOwner(id);
    if (owner === 'battery' || owner === 'tank') return -1;
    return terminalIndex(id) === 0 ? -1 : 1;
  };
  const isTerminalId = (id) => typeof id === 'string' && /^(battery|switch|buzzer|tank):[01]$/.test(id);

  function setText(el, text) {
    if (el && el.textContent !== text) el.textContent = text;
  }

  function allPlaced() {
    return SLOT_KEYS.every((key) => !!state.slots[key]);
  }

  function placedCount() {
    return SLOT_KEYS.filter((key) => !!state.slots[key]).length;
  }

  function isPartUsed(partId) {
    const comp = COMPONENTS[partId];
    return !!(comp && comp.usable && state.slots[partId]);
  }

  function getOccupiedSet() {
    const occupied = new Set();
    for (const wire of state.wires) {
      occupied.add(wire.a);
      occupied.add(wire.b);
    }
    return occupied;
  }

  function wrongDropMessage(partId, slotKey) {
    const comp = COMPONENTS[partId];
    if (!comp) return '这个零件用不上，换一个试试吧。';
    if (!comp.usable) return comp.hint;
    if (partId === slotKey) return '';
    return `「${comp.name}」应该安装在「${SLOT_CONFIG[comp.slot].name}」，再试一次吧！`;
  }

  /* ========================================================================
     三、音效（Web Audio，全部由用户操作触发）
     ======================================================================== */

  const sound = (() => {
    let ctx = null;
    let alarmTimer = 0;
    let alarmStopTimer = 0;
    let alarmGen = 0;

    function getCtx() {
      if (!state.soundOn) return null;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!ctx) {
        try {
          ctx = new AudioCtor();
        } catch (err) {
          ctx = null;
          return null;
        }
      }
      if (ctx.state === 'suspended') {
        try {
          const promise = ctx.resume();
          if (promise && typeof promise.catch === 'function') promise.catch(() => {});
        } catch (err) {
          /* 忽略音频上下文恢复失败 */
        }
      }
      return ctx;
    }

    function tone(freq, duration, type = 'sine', volume = 0.03, delay = 0) {
      const audio = getCtx();
      if (!audio) return;
      try {
        const start = audio.currentTime + delay;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.03, duration));
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(start);
        osc.stop(start + Math.max(0.03, duration) + 0.04);
      } catch (err) {
        /* 静默失败，不影响实验操作 */
      }
    }

    function stopAlarm() {
      alarmGen += 1;
      if (alarmTimer) {
        window.clearInterval(alarmTimer);
        alarmTimer = 0;
      }
      if (alarmStopTimer) {
        window.clearTimeout(alarmStopTimer);
        alarmStopTimer = 0;
      }
    }

    function startAlarm(limit = 3500, mode = 'high') {
      if (!state.soundOn) return;
      stopAlarm();
      const gen = ++alarmGen;
      const lowMode = mode === 'low';
      const beep = () => {
        if (gen !== alarmGen || !state.soundOn) return;
        if (lowMode) {
          tone(523.25, 0.16, 'triangle', 0.022);
          window.setTimeout(() => {
            if (gen === alarmGen && state.soundOn) tone(392, 0.17, 'triangle', 0.02);
          }, 210);
        } else {
          tone(988, 0.13, 'square', 0.028);
          window.setTimeout(() => {
            if (gen === alarmGen && state.soundOn) tone(1319, 0.11, 'square', 0.025);
          }, 170);
        }
      };
      beep();
      alarmTimer = window.setInterval(beep, lowMode ? 940 : 650);
      alarmStopTimer = window.setTimeout(() => {
        if (gen === alarmGen) stopAlarm();
      }, limit);
    }

    function unlock() {
      getCtx();
    }

    return {
      unlock,
      stopAlarm,
      startAlarm,
      click: () => tone(620, 0.05, 'sine', 0.018),
      select: () => tone(540, 0.06, 'sine', 0.02),
      place: () => {
        tone(440, 0.07, 'sine', 0.025);
        tone(660, 0.09, 'sine', 0.022, 0.06);
      },
      wire: () => {
        tone(520, 0.06, 'triangle', 0.028);
        tone(780, 0.08, 'triangle', 0.025, 0.05);
      },
      remove: () => tone(300, 0.09, 'sine', 0.02),
      error: () => {
        tone(200, 0.14, 'triangle', 0.035);
        tone(160, 0.18, 'triangle', 0.03, 0.1);
      },
      toggle: (closed) => {
        tone(closed ? 480 : 360, 0.07, 'square', 0.018);
        if (closed) tone(720, 0.08, 'sine', 0.018, 0.06);
      },
      success: () => {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
          tone(freq, 0.22, 'sine', 0.045, index * 0.11);
        });
        tone(1318.5, 0.35, 'sine', 0.03, 0.46);
      },
    };
  })();

  /* ========================================================================
     四、电路逻辑与诊断
     ======================================================================== */

  function isCircuitValid() {
    if (!allPlaced() || state.wires.length !== 4) return false;
    const used = new Set();
    const adj = new Map(SLOT_KEYS.map((key) => [key, new Set()]));
    for (const wire of state.wires) {
      const ownerA = terminalOwner(wire.a);
      const ownerB = terminalOwner(wire.b);
      if (ownerA === ownerB) return false;
      if (used.has(wire.a) || used.has(wire.b)) return false;
      used.add(wire.a);
      used.add(wire.b);
      adj.get(ownerA).add(ownerB);
      adj.get(ownerB).add(ownerA);
    }
    if (used.size !== 8) return false;
    for (const key of SLOT_KEYS) {
      if (adj.get(key).size !== 2) return false;
    }
    const seen = new Set(['battery']);
    const stack = ['battery'];
    while (stack.length) {
      const current = stack.pop();
      for (const next of adj.get(current)) {
        if (!seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    return seen.size === 4;
  }

  function isAlarmActive() {
    return allPlaced() && isCircuitValid() && state.switchClosed && state.water >= state.highThreshold;
  }

  function isLowAlarmActive() {
    return allPlaced() && isCircuitValid() && state.switchClosed && state.water <= state.lowThreshold;
  }

  function countEndpointsByComponent() {
    const counts = new Map(SLOT_KEYS.map((key) => [key, 0]));
    for (const wire of state.wires) {
      const ownerA = terminalOwner(wire.a);
      const ownerB = terminalOwner(wire.b);
      counts.set(ownerA, (counts.get(ownerA) || 0) + 1);
      counts.set(ownerB, (counts.get(ownerB) || 0) + 1);
    }
    return counts;
  }

  function diagnoseFailure() {
    const missingSlots = SLOT_KEYS.filter((key) => !state.slots[key]);
    const valid = isCircuitValid();
    const chips = [
      { label: `元件 ${placedCount()}/4`, ok: missingSlots.length === 0 },
      { label: valid ? '导线已闭环' : `导线 ${state.wires.length}/4`, ok: valid },
      { label: `开关${state.switchClosed ? '闭合' : '断开'}`, ok: state.switchClosed },
    ];

    if (missingSlots.length) {
      const names = missingSlots.map((key) => SLOT_CONFIG[key].name).join('、');
      return {
        chips,
        lead: `还有 ${missingSlots.length} 个区域空着：${names}。电路还没有搭起来，水位变化时，警报器也不会响。`,
        tips: [
          '回到实验台，把缺少的元件安装好。',
          '如果不确定选哪个零件，可以看看每个区域下方的小提示。',
        ],
      };
    }

    const shortcut = state.wires.find((wire) => terminalOwner(wire.a) === terminalOwner(wire.b));
    if (shortcut) {
      const owner = terminalOwner(shortcut.a);
      const comp = COMPONENTS[owner];
      const isBattery = owner === 'battery';
      return {
        chips,
        lead: isBattery
          ? '电池的正极和负极被同一根导线直接连在一起了！这会造成短路，电流不经过蜂鸣器，警报器不会响。'
          : `有一根导线把${comp.name}的两个接线柱直接连在了一起，电流走了“捷径”，没有经过整个电路。`,
        tips: [
          isBattery ? '短路时电池会发热，一定要避免。' : '每个元件的两个接线柱应该分别通向其他元件，而不是互相连接。',
          '点一下那根导线把它拆掉，再重新连接。',
        ],
      };
    }

    if (!valid) {
      const missing = SLOT_KEYS
        .filter((key) => (countEndpointsByComponent().get(key) || 0) < 2)
        .map((key) => COMPONENTS[key].name);

      if (state.wires.length === 0) {
        return {
          chips,
          lead: '四个元件都安装好了，但还没有连接导线。没有闭合的电路，电流无法通过蜂鸣器。',
          tips: [
            '四个元件要像手拉手一样首尾相连，每个元件的两个接线柱都要接一根导线。',
            '从一个接线柱拖到另一个空接线柱，或依次点两个接线柱，就能连好一根导线。',
          ],
        };
      }

      if (state.wires.length < 4) {
        const missingText = missing.length ? `还有「${missing.join('」「')}」没有完全接入电路。` : '';
        return {
          chips,
          lead: `导线还没有连完（${state.wires.length}/4 根）。${missingText}电流还不能走完一圈。`,
          tips: [
            '每个元件都要用到两个接线柱，四个元件一共需要 4 根导线。',
            '点一下接错的导线可以把它拆掉，再重新连接。',
          ],
        };
      }

      return {
        chips,
        lead: '4 根导线都用上了，但它们没有把四个元件围成一个完整的圈，电流走不通。',
        tips: [
          '点一下接错的导线可以把它拆掉。',
          '检查每个元件：它的两个接线柱要分别通向另外两个不同的元件。',
        ],
      };
    }

    if (!state.switchClosed) {
      return {
        chips,
        lead: '导线已经连成了完整的电路，但开关还处于断开状态，电流不能通过。',
        tips: [
          '点一下实验台上的开关，让它闭合。',
          '闭合后再点“开始水位模拟”，看看警报器会不会响。',
        ],
      };
    }

    return {
      chips,
      lead: '电路已经接通，但警报器还是没有响。再检查一下各个接线柱是否连接牢固。',
      tips: [
        '点一下导线拆掉后重新连接，确保每个接线柱只接一根导线。',
        '如果还是不行，可以点“重新开始”从头再拼一次。',
      ],
    };
  }

  /* ========================================================================
     五、界面渲染
     ======================================================================== */

  function renderParts() {
    dom.partsGrid.innerHTML = PART_ORDER.map((partId) => {
      const comp = COMPONENTS[partId];
      return `<button class="part-card part-card--${partId}" type="button" data-part="${partId}" draggable="false" aria-pressed="false" aria-label="${comp.name}：${comp.desc}。拖到实验台，或点击选中后再点击区域安装。">
        <span class="part-art">${ART_MAP[partId]()}</span>
        <span class="part-info"><strong>${comp.name}</strong><small>${comp.desc}</small></span>
        <span class="part-mark" aria-hidden="true">${iconSVG('i-check')}</span>
        <span class="part-used-tag" aria-hidden="true">已安装</span>
      </button>`;
    }).join('');
  }

  function emptySlotHTML(slotKey) {
    const cfg = SLOT_CONFIG[slotKey];
    const selected = state.selectedPart ? COMPONENTS[state.selectedPart] : null;
    const actionText = selected ? '点击安装已选零件' : '请从零件盒拖入或点选零件';
    const ghost = slotKey === 'tank'
      ? `<span class="slot-ghost-product" aria-hidden="true">${tankGhostArt()}</span>`
      : '';
    return `<button class="slot-place" type="button" data-place-slot="${slotKey}" aria-label="${cfg.name}，空，${cfg.hint}。${actionText}">
      ${ghost}
      <span class="slot-head">
        <span class="slot-chip"><span class="slot-no">${cfg.no}</span>${cfg.name}</span>
      </span>
      <span class="slot-empty">
        <span class="slot-ghost-icon">${iconSVG(cfg.icon)}</span>
        <span class="slot-empty-text">拖入元件<small>${cfg.hint}</small></span>
      </span>
    </button>`;
  }

  function switchStageHTML() {
    const closed = state.switchClosed;
    return `<button class="switch-toggle${closed ? ' is-closed' : ''}" type="button" data-action="toggle-switch" aria-pressed="${closed}" aria-label="${closed ? '开关已闭合，点击断开' : '开关已断开，点击闭合'}">
      ${switchArt()}
      <span class="switch-tag">${closed ? `${iconSVG('i-check')}已闭合` : '已断开'}</span>
    </button>`;
  }

  function filledSlotHTML(slotKey) {
    const comp = state.slots[slotKey];
    const cfg = COMPONENTS[comp];
    const slotCfg = SLOT_CONFIG[slotKey];
    let stage = '';
    if (comp === 'tank') stage = detectionStageHTML();
    else if (comp === 'switch') stage = switchStageHTML();
    else stage = `<div class="comp-art">${ART_MAP[comp]()}</div>`;

    let terminalsHTML = '';
    if (allPlaced()) {
      terminalsHTML = cfg.terminals.map((label, index) => {
        const id = `${comp}:${index}`;
        return `<button class="terminal terminal--${index === 0 ? 'left' : 'right'}" type="button" data-terminal="${id}" aria-label="${cfg.terminalAria[index]}，空" aria-pressed="false"><span>${label}</span></button>`;
      }).join('');
    }

    return `<div class="slot-head">
        <span class="slot-chip"><span class="slot-no">${slotCfg.no}</span>${slotCfg.name}</span>
        <button class="slot-remove" type="button" data-remove="${slotKey}" aria-label="取下${cfg.name}" title="取下${cfg.name}">${iconSVG('i-close')}</button>
      </div>
      <div class="slot-stage">${stage}</div>
      ${terminalsHTML}`;
  }

  function renderAllSlots() {
    SLOT_KEYS.forEach((slotKey) => {
      const el = dom.slots[slotKey];
      const comp = state.slots[slotKey];
      el.classList.toggle('filled', !!comp);
      el.classList.toggle('empty', !comp);
      el.innerHTML = comp ? filledSlotHTML(slotKey) : emptySlotHTML(slotKey);
    });
    updateSwitchUI();
    syncTankVisual();
    updateTerminals();
    syncAlarmVisuals();
  }

  function updateParts() {
    dom.partsGrid.querySelectorAll('.part-card').forEach((card) => {
      const partId = card.dataset.part;
      const used = isPartUsed(partId);
      const selected = state.selectedPart === partId && !used;
      card.classList.toggle('is-used', used);
      card.classList.toggle('is-selected', selected);
      card.disabled = used || state.sim.running;
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  function updateSelectionClasses() {
    dom.appShell.classList.toggle('has-selected-part', !!state.selectedPart);
    dom.appShell.classList.toggle('has-selected-terminal', !!state.selectedTerminal);
  }

  function updateEmptySlotLabels() {
    dom.bench.querySelectorAll('.slot-place').forEach((btn) => {
      const slotKey = btn.dataset.placeSlot;
      const cfg = SLOT_CONFIG[slotKey];
      const selected = state.selectedPart ? COMPONENTS[state.selectedPart] : null;
      const actionText = selected ? `已选中${selected.name}，点击或按回车尝试安装` : '请从零件盒拖入或点选零件';
      btn.setAttribute('aria-label', `${cfg.name}，空，${cfg.hint}。${actionText}`);
    });
  }

  function updateSwitchUI() {
    const btn = dom.slots.switch.querySelector('.switch-toggle');
    if (!btn) return;
    const closed = state.switchClosed;
    btn.classList.toggle('is-closed', closed);
    btn.setAttribute('aria-pressed', String(closed));
    btn.setAttribute('aria-label', closed ? '开关已闭合，点击断开' : '开关已断开，点击闭合');
    const tag = btn.querySelector('.switch-tag');
    if (tag) tag.innerHTML = closed ? `${iconSVG('i-check')}已闭合` : '已断开';
  }

  function updateTerminals() {
    if (!allPlaced()) return;
    const occupied = getOccupiedSet();
    const selected = state.selectedTerminal;
    const hover = state.hoverTerminal;
    const draggingStart = termDrag && termDrag.active ? termDrag.id : null;
    dom.bench.querySelectorAll('.terminal').forEach((el) => {
      const id = el.dataset.terminal;
      const isOccupied = occupied.has(id);
      el.classList.toggle('is-connected', isOccupied);
      el.classList.toggle('is-selected', selected === id);
      el.classList.toggle('is-wire-target', hover === id && draggingStart !== id);
      el.classList.toggle('is-wire-start', draggingStart === id);
      el.setAttribute('aria-pressed', selected === id ? 'true' : 'false');
      const comp = COMPONENTS[terminalOwner(id)];
      const idx = terminalIndex(id);
      let label = comp.terminalAria[idx];
      label += isOccupied ? '，已连接导线' : '，空';
      if (selected === id) label += '，已选中，请再点击另一个空接线柱';
      el.setAttribute('aria-label', label);
    });
  }

  function syncTankVisual() {
    const scene = dom.slots.tank.querySelector('.detector-scene');
    if (!scene) return;
    const pct = clamp(state.water, 0, 100);
    scene.style.setProperty('--level', (pct / 100).toFixed(3));
    scene.classList.toggle('has-water', pct > 0.4);
  }

  function updateThresholdUI() {
    document.querySelectorAll('[data-threshold-value]').forEach((el) => {
      const field = el.dataset.thresholdValue;
      const value = field === 'low' ? state.lowThreshold : state.highThreshold;
      setText(el, `${value}%`);
    });
    dom.appShell.querySelectorAll('[data-slider-mark]').forEach((el) => {
      const field = el.dataset.sliderMark;
      const value = field === 'low' ? state.lowThreshold : state.highThreshold;
      el.style.left = `${value}%`;
    });
    dom.appShell.querySelectorAll('[data-cup-mark]').forEach((el) => {
      const field = el.dataset.cupMark;
      const value = field === 'low' ? state.lowThreshold : state.highThreshold;
      el.style.bottom = `${thresholdToCupBottom(value).toFixed(2)}%`;
      const label = el.querySelector('[data-cup-label]');
      if (label) setText(label, `${field === 'low' ? '低水位' : '高水位'} ${value}%`);
    });
    if (dom.thresholdBtn) {
      dom.thresholdBtn.setAttribute('aria-label', `设置告警阈值，当前低水位 ${state.lowThreshold}%，高水位 ${state.highThreshold}%`);
      dom.thresholdBtn.title = `设置告警阈值（当前低 ${state.lowThreshold}% / 高 ${state.highThreshold}%）`;
    }
  }

  function syncAlarmVisuals() {
    const alertOn = state.alarmOn || state.lowAlarmOn;
    SLOT_KEYS.forEach((key) => {
      dom.slots[key].classList.toggle('is-alarming', state.alarmOn && (key === 'tank' || key === 'buzzer'));
      dom.slots[key].classList.toggle('is-low-alarming', state.lowAlarmOn && (key === 'tank' || key === 'buzzer'));
    });
    dom.slots.tank.classList.toggle('is-conducting', alertOn);
    dom.wiresLayer.classList.toggle('is-live', alertOn);
    dom.benchColumn.classList.toggle('is-alarming', state.alarmOn);
    dom.benchColumn.classList.toggle('is-low-alarming', state.lowAlarmOn);
  }

  function paintWater() {
    const pct = clamp(Math.round(state.water), 0, 100);
    setText(dom.waterValue, String(pct));
    const value = String(pct);
    if (dom.waterSlider.value !== value) dom.waterSlider.value = value;
    dom.waterSlider.style.setProperty('--fill', `${pct}%`);
    dom.waterSlider.setAttribute('aria-valuetext', `水位 ${pct}%`);
    syncTankVisual();
  }

  /* ========================================================================
     六、状态栏、步骤与操作引导
     ======================================================================== */

  function computeLiveStatus() {
    const count = placedCount();
    const valid = isCircuitValid();
    const pct = Math.round(state.water);
    if (state.sim.running) {
      if (state.alarmOn) return { text: '警报响起！', state: 'alarm' };
      if (state.lowAlarmOn) return { text: `低水位告警 · ${pct}%`, state: 'low' };
      return { text: `水位上升中 ${pct}%`, state: 'testing' };
    }
    if (state.alarmOn) return { text: '警报响起！', state: 'alarm' };
    if (state.lowAlarmOn) return { text: '低水位告警！', state: 'low' };
    if (!allPlaced()) {
      if (count === 0) return { text: '等待拼装', state: 'idle' };
      return { text: `已安装 ${count}/4 个元件`, state: 'assembling' };
    }
    if (!valid) {
      if (state.wires.length === 0) return { text: '待连接导线', state: 'wiring' };
      return { text: `已连接 ${state.wires.length}/4 根导线`, state: 'wiring' };
    }
    if (!state.switchClosed) return { text: '开关断开', state: 'paused' };
    return { text: `准备就绪 · 水位 ${pct}%`, state: 'ready' };
  }

  function updateLiveStatus() {
    const info = computeLiveStatus();
    if (dom.liveStatus.dataset.state !== info.state) dom.liveStatus.dataset.state = info.state;
    setText(dom.liveStatusText, info.text);
  }

  function setStep(n, status, stateHTML, description) {
    const step = dom.steps[n];
    step.el.classList.toggle('is-done', status === 'done');
    step.el.classList.toggle('is-current', status === 'current');
    step.el.classList.toggle('is-pending', status === 'pending');
    const numHTML = status === 'done' ? iconSVG('i-check') : String(n);
    if (step.num.dataset.html !== numHTML) {
      step.num.innerHTML = numHTML;
      step.num.dataset.html = numHTML;
    }
    if (step.state.dataset.html !== stateHTML) {
      step.state.innerHTML = stateHTML;
      step.state.dataset.html = stateHTML;
    }
    setText(step.text, description);
  }

  function updateSteps() {
    const count = placedCount();
    const valid = isCircuitValid();
    const placedAll = allPlaced();

    if (placedAll) {
      setStep(1, 'done', iconSVG('i-check'), '4 个元件全部安装到位');
    } else {
      setStep(
        1,
        'current',
        `${count}/4`,
        count ? `已安装 ${count}/4 个，继续加油` : '把需要的 4 个零件拖到实验台',
      );
    }

    if (valid) {
      setStep(2, 'done', iconSVG('i-check'), '导线把四个元件连成了一个圈');
    } else if (placedAll) {
      let text = '拖动接线柱，把元件首尾相连';
      if (state.wires.length > 0 && state.wires.length < 4) {
        text = `已连接 ${state.wires.length}/4 根，还差 ${4 - state.wires.length} 根`;
      } else if (state.wires.length === 4) {
        text = '导线还没围成一圈，检查并重连';
      }
      setStep(2, 'current', `${state.wires.length}/4`, text);
    } else {
      setStep(2, 'pending', '0/4', '安装好 4 个元件后开始接线');
    }

    if (state.completed) {
      setStep(3, 'done', iconSVG('i-check'), '成功！水位过低或过高都会告警');
    } else if (valid) {
      let text = '导线已连好，闭合开关再测试';
      let chip = '进行中';
      if (state.alarmOn) {
        text = '高水位警报响了！';
        chip = '高水位';
      } else if (state.lowAlarmOn) {
        text = '请加水';
        chip = '低水位';
      } else if (state.switchClosed) {
        text = `准备就绪，把水位升到 ${state.highThreshold}% 再测试`;
      }
      setStep(3, 'current', chip, text);
    } else {
      setStep(3, 'pending', '待测试', '电路接通后，用变化的水位来检验');
    }
  }

  function updateProgressBadge() {
    const done = [allPlaced(), isCircuitValid(), state.completed].filter(Boolean).length;
    setText(dom.progressBadge, `${done}/3 完成`);
    dom.progressBadge.classList.toggle('is-complete', done === 3);
  }

  function getCoachMessage() {
    if (state.sim.running) {
      if (state.alarmOn) return '水位升到高水位警戒线，警报器响啦！';
      if (state.lowAlarmOn) return '水位太低啦！低水位告警正在提醒我们加水，水位上升中…';
      return '水位正在上升，注意观察泡沫球和警报器…';
    }
    if (partDrag && partDrag.active) {
      const comp = COMPONENTS[partDrag.partId];
      return `把「${comp.name}」拖到正确的区域上再松手。`;
    }
    if (termDrag && termDrag.active) {
      return '拖到另一个空接线柱上松开，就能连好一根导线。';
    }
    if (state.selectedPart) {
      const comp = COMPONENTS[state.selectedPart];
      if (comp.usable) return `已选中「${comp.name}」。点击实验台上合适的虚线区域就能安装。`;
      return `已选中「${comp.name}」。先想一想：它是这个电路需要的零件吗？`;
    }
    if (state.selectedTerminal) {
      return '已选中一个接线柱。再点击另一个空接线柱，就能连上一根导线。';
    }
    const count = placedCount();
    if (count === 0) return '从零件盒里拖一个零件到实验台的虚线区域吧！';
    if (count < 4) return `还差 ${4 - count} 个元件。想一想：每个区域分别需要什么零件？`;
    if (!isCircuitValid()) {
      if (state.wires.length === 0) return '拖动元件旁的接线柱，把四个元件首尾相连成一个圈。';
      if (state.wires.length < 4) return `已连接 ${state.wires.length}/4 根导线。每个元件的两个接线柱都要用到哦。`;
      return '导线还没有围成一个完整的圈。点一下导线可以拆掉重连。';
    }
    if (!state.switchClosed) return '导线连好啦！点一下实验台上的开关，让它闭合。';
    if (state.alarmOn) return '水位达到高水位警戒线，警报器响啦！';
    if (state.lowAlarmOn) return `水位太低啦！低水位告警提醒我们加水，把水位升到 ${state.highThreshold}% 完成测试吧。`;
    if (state.water > 0) return `继续调高水位，看看它到达 ${state.highThreshold}% 时警报器会不会响。`;
    return '准备就绪！拖动水位条，或点击“开始水位模拟”检验一下吧。';
  }

  function updateCoach() {
    setText(dom.coachText, getCoachMessage());
  }

  function updateControls() {
    const running = state.sim.running;
    dom.appShell.classList.toggle('is-simulating', running);
    dom.waterSlider.disabled = running;
    dom.simulateBtn.disabled = running;
    dom.simulateBtn.classList.toggle('is-running', running);
    setText(dom.simulateBtnText, running ? '水位上升中…' : '开始水位模拟');
    dom.resetWaterBtn.disabled = running || state.water <= 0;
    dom.simulateBtn.setAttribute('aria-label', running ? '水位正在上升' : '开始水位模拟');
    if (dom.thresholdBtn) dom.thresholdBtn.disabled = running;
  }

  function refreshUI() {
    updateSelectionClasses();
    updateParts();
    updateControls();
    updateLiveStatus();
    updateSteps();
    updateProgressBadge();
    updateCoach();
    updateTerminals();
    updateEmptySlotLabels();
  }

  function clearPreview() {
    if (dom.wirePreviewLayer.firstChild) dom.wirePreviewLayer.innerHTML = '';
  }

  function clearSelectionsSilent() {
    state.selectedPart = null;
    state.selectedTerminal = null;
    state.hoverTerminal = null;
    clearPreview();
  }

  function clearSelections() {
    clearSelectionsSilent();
    updateSelectionClasses();
    updateParts();
    updateTerminals();
    updateCoach();
    updateEmptySlotLabels();
  }

  /* ========================================================================
     七、导线绘制
     ======================================================================== */

  function benchOrigin() {
    const rect = dom.bench.getBoundingClientRect();
    return {
      left: rect.left + dom.bench.clientLeft,
      top: rect.top + dom.bench.clientTop,
      width: dom.bench.clientWidth,
      height: dom.bench.clientHeight,
    };
  }

  function terminalPoint(id) {
    if (!isTerminalId(id)) return null;
    const el = dom.bench.querySelector(`.terminal[data-terminal="${id}"]`);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const origin = benchOrigin();
    return {
      x: rect.left + rect.width / 2 - origin.left,
      y: rect.top + rect.height / 2 - origin.top,
    };
  }

  function buildCurve(p1, side1, p2, side2) {
    const origin = benchOrigin();
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    const bend = clamp(dist * 0.36, 26, 86);
    const padX = 15;
    const padY = 12;
    const c1x = clamp(p1.x + side1 * bend, padX, Math.max(padX, origin.width - padX));
    const c1y = clamp(p1.y, padY, Math.max(padY, origin.height - padY));
    const c2x = clamp(p2.x + side2 * bend, padX, Math.max(padX, origin.width - padX));
    const c2y = clamp(p2.y, padY, Math.max(padY, origin.height - padY));
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  function wirePath(a, b) {
    const p1 = terminalPoint(a);
    const p2 = terminalPoint(b);
    if (!p1 || !p2) return '';
    return buildCurve(p1, terminalSide(a), p2, terminalSide(b));
  }

  function renderWires() {
    if (!state.wires.length) {
      dom.wiresLayer.innerHTML = '';
      return;
    }
    dom.wiresLayer.innerHTML = state.wires.map((wire) => {
      const d = wirePath(wire.a, wire.b);
      if (!d) return '';
      return `<g class="wire ${wire.id % 2 === 1 ? 'wire--red' : 'wire--black'}" data-wire="${wire.id}">
        <path class="wire-shadow" d="${d}"/>
        <path class="wire-base" d="${d}"/>
        <path class="wire-flow" d="${d}"/>
        <path class="wire-hit" d="${d}"><title>点击拆除这根导线</title></path>
      </g>`;
    }).join('');
  }

  function fitWires() {
    if (!state.wires.length) return;
    state.wires.forEach((wire) => {
      const group = dom.wiresLayer.querySelector(`.wire[data-wire="${wire.id}"]`);
      if (!group) return;
      const d = wirePath(wire.a, wire.b);
      if (!d) return;
      group.querySelectorAll('path').forEach((path) => path.setAttribute('d', d));
    });
  }

  function scheduleWiresFit() {
    if (wireFitRaf) return;
    wireFitRaf = window.requestAnimationFrame(() => {
      wireFitRaf = 0;
      fitWires();
    });
  }

  function renderTermPreview(startId, clientX, clientY, targetId) {
    const p1 = terminalPoint(startId);
    if (!p1) {
      clearPreview();
      return;
    }
    let pathD = '';
    let end = null;
    if (targetId) {
      const p2 = terminalPoint(targetId);
      if (p2) {
        pathD = buildCurve(p1, terminalSide(startId), p2, terminalSide(targetId));
        end = p2;
      }
    }
    if (!pathD) {
      const origin = benchOrigin();
      const p2 = { x: clientX - origin.left, y: clientY - origin.top };
      const side = terminalSide(startId);
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const bend = clamp(dist * 0.32, 24, 80);
      const c1x = clamp(p1.x + side * bend, 15, Math.max(15, origin.width - 15));
      const c1y = clamp(p1.y, 12, Math.max(12, origin.height - 12));
      pathD = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      end = p2;
    }
    const dot = targetId ? '' : `<circle class="preview-dot" cx="${end.x.toFixed(1)}" cy="${end.y.toFixed(1)}" r="5"/>`;
    dom.wirePreviewLayer.innerHTML = `<path class="preview-path" d="${pathD}"/>${dot}`;
  }

  /* ========================================================================
     八、轻提示、彩纸与弹窗
     ======================================================================== */

  function showToast(message, type = 'info', duration = 2600) {
    window.clearTimeout(toastShowTimer);
    window.clearTimeout(toastHideTimer);
    dom.toast.dataset.type = type;
    let iconName = 'i-spark';
    if (type === 'success') iconName = 'i-check';
    else if (type === 'warn' || type === 'error') iconName = 'i-alert';
    dom.toastIcon.innerHTML = iconSVG(iconName);
    setText(dom.toastText, message);
    dom.toast.hidden = false;
    dom.toast.classList.remove('is-show');
    void dom.toast.offsetWidth;
    dom.toast.classList.add('is-show');
    toastShowTimer = window.setTimeout(() => {
      dom.toast.classList.remove('is-show');
      toastHideTimer = window.setTimeout(() => {
        dom.toast.hidden = true;
      }, 250);
    }, duration);
  }

  function launchConfetti(count = 64) {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    window.clearTimeout(confettiTimer);
    dom.confettiLayer.innerHTML = '';
    const colors = ['#e85f3b', '#ffc857', '#0f7f88', '#57c6d9', '#ffffff', '#138567', '#f0894d', '#8de3c3'];
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('i');
      piece.className = 'confetti-piece';
      const width = 6 + Math.random() * 8;
      const height = 8 + Math.random() * 12;
      const shape = Math.random();
      piece.style.setProperty('--x', `${(Math.random() * 100).toFixed(1)}%`);
      piece.style.setProperty('--w', `${width.toFixed(1)}px`);
      piece.style.setProperty('--h', `${(shape > 0.78 ? width : height).toFixed(1)}px`);
      piece.style.setProperty('--radius', shape > 0.78 ? '50%' : shape > 0.55 ? '1px' : '2px');
      piece.style.setProperty('--color', colors[Math.floor(Math.random() * colors.length)]);
      piece.style.setProperty('--delay', `${(Math.random() * 0.45).toFixed(2)}s`);
      piece.style.setProperty('--dur', `${(2.1 + Math.random() * 1.4).toFixed(2)}s`);
      piece.style.setProperty('--drift', `${((Math.random() * 2 - 1) * 140).toFixed(0)}px`);
      piece.style.setProperty('--spin', `${(Math.random() * 900 - 450).toFixed(0)}deg`);
      fragment.appendChild(piece);
    }
    dom.confettiLayer.appendChild(fragment);
    confettiTimer = window.setTimeout(() => {
      dom.confettiLayer.innerHTML = '';
    }, 4300);
  }

  function setShellInert(inert) {
    if (inert) dom.appShell.setAttribute('inert', '');
    else dom.appShell.removeAttribute('inert');
  }

  function openModal({ html, type = 'info', wide = false, onClose = null }) {
    const wasOpen = modalInfo.open;
    if (!wasOpen) {
      modalInfo.prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    modalInfo.open = true;
    modalInfo.type = type;
    modalInfo.onClose = typeof onClose === 'function' ? onClose : null;
    dom.modalContent.innerHTML = html;
    dom.modalCard.classList.toggle('modal-card--wide', !!wide);
    dom.modal.hidden = false;
    void dom.modal.offsetWidth;
    dom.modal.classList.add('is-open');
    setShellInert(true);
    document.body.classList.add('modal-open');
    const focusTarget = dom.modalContent.querySelector('[data-autofocus]')
      || dom.modalCard.querySelector('.modal-close')
      || dom.modalCard;
    window.requestAnimationFrame(() => {
      if (modalInfo.open) focusTarget.focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (!modalInfo.open) return;
    const info = modalInfo;
    modalInfo.open = false;
    dom.modal.classList.remove('is-open');
    dom.modal.hidden = true;
    setShellInert(false);
    document.body.classList.remove('modal-open');
    modalInfo.onClose = null;
    if (info.prevFocus && document.contains(info.prevFocus) && typeof info.prevFocus.focus === 'function') {
      info.prevFocus.focus({ preventScroll: true });
    }
    if (typeof info.onClose === 'function') info.onClose();
  }

  function trapFocus(event) {
    const nodes = Array.from(dom.modalCard.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter((el) => !el.disabled && el.getClientRects().length > 0);
    if (!nodes.length) {
      event.preventDefault();
      dom.modalCard.focus();
      return;
    }
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (!dom.modalCard.contains(active)) {
      event.preventDefault();
      first.focus();
      return;
    }
    if (event.shiftKey) {
      if (active === first || active === dom.modalCard) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openHelpModal() {
    const html = `
      <div class="modal-art modal-art--small" aria-hidden="true"><span class="help-badge">${iconSVG('i-help')}</span></div>
      <p class="modal-kicker">HOW TO PLAY</p>
      <h2 class="modal-title" id="modalTitle">玩法说明 &amp; 科学原理</h2>
      <div class="help-content">
        <div class="help-section">
          <h3>${iconSVG('i-spark')}三步完成实验</h3>
          <ol class="help-steps">
            <li class="help-step">
              <span class="help-num">1</span>
              <p><b>安装元件：</b>从零件盒里把零件拖到实验台，或者先点选零件、再点虚线区域。4 个区域都要安装正确的零件。</p>
            </li>
            <li class="help-step">
              <span class="help-num">2</span>
              <p><b>连接导线：</b>元件装好后，每个元件旁会出现两个接线柱。从一个接线柱拖到另一个空接线柱，或依次点两个接线柱，就能连好一根导线。点一下导线可以拆除重连。</p>
            </li>
            <li class="help-step">
              <span class="help-num">3</span>
              <p><b>闭合开关并测试：</b>点一下实验台上的开关让它闭合，再拖动水位条或点“开始水位模拟”。水位降到 ${state.lowThreshold}% 或更低会发出低水位告警；把水位升到 ${state.highThreshold}% 会发出高水位警报，并完成任务。水位控制区右侧的“阈值”按钮可以调整这两个数值。</p>
            </li>
          </ol>
        </div>
        <div class="help-section">
          <h3>${iconSVG('i-bulb')}水位警报器是怎样工作的？</h3>
          <p>水面上升或下降时，泡沫球受到水的浮力跟着升降，通过细线带动杠杆，让检测器的低水位或高水位触点闭合。再闭合控制区的开关，电路就接通了，电流通过蜂鸣器，警报器就提醒我们。</p>
          <p class="help-formula">电池 → 开关 → 浮球检测器 → 蜂鸣器 → 电池</p>
          <p>水位在 ${state.lowThreshold + 1}%–${state.highThreshold - 1}% 的安全范围内时，检测器触点没有闭合，电路是断开的，警报器就不会响。真实的星爱牛材料包主要演示高水位报警；本页扩展了低水位告警，并把浮球检测和手动开关分成两个元件，方便观察电路和浮力。</p>
        </div>
        <div class="help-section">
          <h3>${iconSVG('i-alert')}安全提醒</h3>
          <div class="help-callout">${iconSVG('i-alert')}<span>本实验只能使用电池等安全电源。千万不要用家里插座里的电做实验！</span></div>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-teal" type="button" data-modal-action="help-close" data-autofocus>我知道啦</button>
      </div>`;
    openModal({ html, type: 'help', wide: true });
  }

  function showSuccessModal() {
    const html = `
      <div class="modal-art result-art--success" aria-hidden="true">${successArtHTML()}</div>
      <p class="modal-kicker">MISSION COMPLETE · 拼装成功</p>
      <h2 class="modal-title" id="modalTitle">水位警报器响起来啦！</h2>
      <p class="modal-lead">当水位到达 <strong>${state.highThreshold}%</strong> 的高水位警戒线，泡沫球被浮力抬到警戒位置，检测器接通高水位触点，电流沿着闭合回路通过蜂鸣器，警报就响起来了。</p>
      <div class="formula-card" aria-label="电流路径">
        <span>电池</span><span class="arrow">→</span><span>开关</span><span class="arrow">→</span><span class="water-step">浮球检测器</span><span class="arrow">→</span><span>蜂鸣器</span><span class="arrow">→</span><span>电池</span>
      </div>
      <p class="modal-note">想一想：如果把水位降到 <strong>${state.lowThreshold}%</strong> 或更低，警报器会怎样提醒？把开关断开又会怎样？</p>
      <div class="modal-actions">
        <button class="btn btn-primary" type="button" data-modal-action="retest" data-autofocus>再测一次</button>
        <button class="btn btn-secondary" type="button" data-modal-action="observe">继续观察</button>
      </div>`;
    openModal({ html, type: 'success' });
  }

  function showFailureModal(diag) {
    const chipsHTML = diag.chips.map((chip) => `<span class="diag-chip ${chip.ok ? 'is-ok' : 'is-bad'}">${iconSVG(chip.ok ? 'i-check' : 'i-close')}${chip.label}</span>`).join('');
    const tipsHTML = diag.tips.map((tip, index) => `<div class="tip-item"><span class="tip-bullet">${index + 1}</span><span>${tip}</span></div>`).join('');
    const html = `
      <div class="modal-art result-art--fail" aria-hidden="true">${failArtHTML()}</div>
      <p class="modal-kicker modal-kicker--danger">再检查一下</p>
      <h2 class="modal-title" id="modalTitle">水位升高了，警报器却没响</h2>
      <div class="modal-chips">${chipsHTML}</div>
      <p class="modal-lead">${diag.lead}</p>
      <div class="tips-box">
        <p class="tips-label">${iconSVG('i-spark')}改进小建议</p>
        ${tipsHTML}
      </div>
      <div class="modal-actions">
        <button class="btn btn-teal" type="button" data-modal-action="fail-close" data-autofocus>回去调整</button>
        <button class="btn btn-secondary" type="button" data-modal-action="fail-help">看看科学原理</button>
      </div>`;
    openModal({ html, type: 'fail' });
  }

  function openResetConfirmModal() {
    const hasProgress = placedCount() > 0 || state.wires.length > 0 || state.water > 0 || state.completed || state.switchClosed;
    if (!hasProgress) {
      showToast('实验台现在还是空的，先来拼装吧！', 'info', 2200);
      return;
    }
    const html = `
      <div class="modal-art modal-art--small" aria-hidden="true"><span class="help-badge help-badge--warn">${iconSVG('i-reset')}</span></div>
      <p class="modal-kicker modal-kicker--danger">清空重装</p>
      <h2 class="modal-title" id="modalTitle">要清空所有拼装吗？</h2>
      <p class="modal-lead">所有已安装的元件、导线和水位都会恢复到初始状态，这一步不能撤销。告警阈值设置会保留。</p>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" data-modal-action="cancel-reset" data-autofocus>再想想</button>
        <button class="btn btn-primary" type="button" data-modal-action="confirm-reset">清空重装</button>
      </div>`;
    openModal({ html, type: 'confirm' });
  }

  function thresholdPairError(low, high) {
    if (!Number.isInteger(low) || !Number.isInteger(high)) return '请输入 0–100 的整数。';
    if (low < 0 || low > 100 || high < 0 || high > 100) return '阈值必须在 0%–100% 之间。';
    if (low >= high) return '高水位必须大于低水位。';
    if (high - low < 2) return '高水位至少要比低水位大 2%，给水位留出安全范围。';
    return '';
  }

  function loadStoredThresholds() {
    try {
      const raw = window.localStorage.getItem(THRESHOLD_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      const low = Number(saved.low);
      const high = Number(saved.high);
      if (!thresholdPairError(low, high)) {
        state.lowThreshold = low;
        state.highThreshold = high;
      }
    } catch (err) {
      /* 本地存储不可用或内容无效时使用默认阈值 */
    }
  }

  function saveThresholds() {
    try {
      window.localStorage.setItem(THRESHOLD_STORAGE_KEY, JSON.stringify({ low: state.lowThreshold, high: state.highThreshold }));
    } catch (err) {
      /* 本地存储不可用时，设置仍会在当前页面生效 */
    }
  }

  function readThresholdInputs() {
    const lowEl = dom.modalContent.querySelector('[data-threshold-input="low"]');
    const highEl = dom.modalContent.querySelector('[data-threshold-input="high"]');
    if (!lowEl || !highEl) return { lowEl: null, highEl: null, error: '找不到阈值输入框。' };
    const lowRaw = lowEl.value.trim();
    const highRaw = highEl.value.trim();
    const low = Number(lowRaw);
    const high = Number(highRaw);
    let error = '';
    if (lowRaw === '' || highRaw === '') error = '请输入 0–100 的整数。';
    else error = thresholdPairError(low, high);
    return { low, high, error, lowEl, highEl };
  }

  function updateThresholdModalUI() {
    const result = readThresholdInputs();
    const preview = dom.modalContent.querySelector('[data-threshold-preview]');
    const errorEl = dom.modalContent.querySelector('[data-threshold-error]');
    const applyBtn = dom.modalContent.querySelector('[data-modal-action="apply-thresholds"]');
    if (errorEl) {
      errorEl.hidden = !result.error;
      setText(errorEl, result.error || '');
    }
    if (preview) {
      if (result.error) {
        preview.hidden = true;
        preview.innerHTML = '';
      } else {
        preview.hidden = false;
        preview.innerHTML = `低水位告警：≤ <strong>${result.low}%</strong>　高水位警报：≥ <strong>${result.high}%</strong>　安全范围：<strong>${result.low + 1}%–${result.high - 1}%</strong>`;
      }
    }
    if (applyBtn) applyBtn.disabled = !!result.error;
    return result;
  }

  function setThresholdInputs(low, high) {
    const lowEl = dom.modalContent.querySelector('[data-threshold-input="low"]');
    const highEl = dom.modalContent.querySelector('[data-threshold-input="high"]');
    if (lowEl) lowEl.value = String(low);
    if (highEl) highEl.value = String(high);
    updateThresholdModalUI();
  }

  function openThresholdModal() {
    if (state.sim.running) {
      showToast('水位正在上升，等模拟结束再设置阈值吧。', 'info', 2200);
      return;
    }
    if (modalInfo.open) return;
    sound.click();
    const html = `
      <div class="modal-art modal-art--small" aria-hidden="true"><span class="help-badge"><svg class="icon"><use href="#i-tune"/></svg></span></div>
      <p class="modal-kicker">THRESHOLD SETTINGS</p>
      <h2 class="modal-title" id="modalTitle">告警阈值设置</h2>
      <p class="modal-lead">可以分别设置低水位告警和高水位警报的触发水位。</p>
      <div class="threshold-form">
        <div class="threshold-field threshold-field--low">
          <label class="threshold-field-copy" for="thresholdLowInput">
            <strong>低水位告警</strong>
            <small>水位降到这个值或更低时提醒加水</small>
          </label>
          <div class="threshold-input-group">
            <button class="threshold-step" type="button" data-modal-action="threshold-step" data-field="low" data-delta="-1" aria-label="减小低水位阈值">−</button>
            <input class="threshold-input" id="thresholdLowInput" data-threshold-input="low" data-autofocus type="number" min="0" max="100" step="1" inputmode="numeric" value="${state.lowThreshold}" aria-label="低水位阈值，百分比">
            <span class="threshold-unit">%</span>
            <button class="threshold-step" type="button" data-modal-action="threshold-step" data-field="low" data-delta="1" aria-label="增大低水位阈值">+</button>
          </div>
        </div>
        <div class="threshold-field threshold-field--high">
          <label class="threshold-field-copy" for="thresholdHighInput">
            <strong>高水位警报</strong>
            <small>水位升到这个值或更高时完成高水位测试</small>
          </label>
          <div class="threshold-input-group">
            <button class="threshold-step" type="button" data-modal-action="threshold-step" data-field="high" data-delta="-1" aria-label="减小高水位阈值">−</button>
            <input class="threshold-input" id="thresholdHighInput" data-threshold-input="high" type="number" min="0" max="100" step="1" inputmode="numeric" value="${state.highThreshold}" aria-label="高水位阈值，百分比">
            <span class="threshold-unit">%</span>
            <button class="threshold-step" type="button" data-modal-action="threshold-step" data-field="high" data-delta="1" aria-label="增大高水位阈值">+</button>
          </div>
        </div>
        <p class="threshold-preview" data-threshold-preview></p>
        <p class="threshold-error" data-threshold-error role="alert" hidden></p>
        <button class="threshold-default" type="button" data-modal-action="threshold-defaults">恢复默认值（${DEFAULT_LOW_THRESHOLD}% / ${DEFAULT_HIGH_THRESHOLD}%）</button>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" data-modal-action="threshold-cancel">取消</button>
        <button class="btn btn-teal" type="button" data-modal-action="apply-thresholds">应用阈值</button>
      </div>`;
    openModal({ html, type: 'threshold' });
    updateThresholdModalUI();
  }

  function applyThresholdsFromModal() {
    const result = readThresholdInputs();
    if (result.error) {
      updateThresholdModalUI();
      const lowValue = Number(result.lowEl && result.lowEl.value.trim());
      const focusEl = Number.isInteger(lowValue) && lowValue >= 0 && lowValue <= 100 ? result.highEl : result.lowEl;
      if (focusEl) {
        focusEl.focus();
        if (typeof focusEl.select === 'function') focusEl.select();
      }
      return;
    }
    closeModal();
    state.lowThreshold = result.low;
    state.highThreshold = result.high;
    saveThresholds();
    updateThresholdUI();
    syncAlarmState();
    updateLiveStatus();
    updateSteps();
    updateProgressBadge();
    updateCoach();
    updateControls();
    showToast(`告警阈值已更新：低水位 ${result.low}% / 高水位 ${result.high}%`, 'success', 2700);
    maybeCompleteManual();
  }

  function handleModalAction(action, actionEl) {
    switch (action) {
      case 'retest':
        closeModal();
        resetWater({ silent: true });
        startSimulation();
        break;
      case 'observe':
      case 'fail-close':
      case 'help-close':
      case 'cancel-reset':
        closeModal();
        break;
      case 'fail-help':
        openHelpModal();
        break;
      case 'confirm-reset':
        closeModal();
        resetExperiment();
        break;
      case 'open-help':
        openHelpModal();
        break;
      case 'threshold-step': {
        const field = actionEl && actionEl.dataset.field;
        const delta = Number(actionEl && actionEl.dataset.delta) || 0;
        const input = dom.modalContent.querySelector(`[data-threshold-input="${field}"]`);
        if (input) {
          const current = Number(input.value);
          const fallback = field === 'low' ? state.lowThreshold : state.highThreshold;
          const base = Number.isInteger(current) && current >= 0 && current <= 100 ? current : fallback;
          input.value = String(clamp(base + delta, 0, 100));
          updateThresholdModalUI();
        }
        break;
      }
      case 'threshold-defaults':
        setThresholdInputs(DEFAULT_LOW_THRESHOLD, DEFAULT_HIGH_THRESHOLD);
        break;
      case 'threshold-cancel':
        closeModal();
        break;
      case 'apply-thresholds':
        applyThresholdsFromModal();
        break;
      default:
        closeModal();
        break;
    }
  }

  /* ========================================================================
     九、水位、模拟与任务完成
     ======================================================================== */

  function maybeCompleteManual() {
    if (state.sim.running) return;
    if (!state.alarmOn || state.completed) return;
    state.completed = true;
    sound.success();
    updateLiveStatus();
    updateSteps();
    updateProgressBadge();
    updateCoach();
    launchConfetti(56);
    showToast('警报响啦！你拼装成功啦！', 'success', 3200);
  }

  function syncAlarmState() {
    const nextAlarm = isAlarmActive();
    const nextLow = isLowAlarmActive();
    const prevMode = state.alarmOn ? 'high' : state.lowAlarmOn ? 'low' : null;
    if (nextAlarm === state.alarmOn && nextLow === state.lowAlarmOn) return false;
    state.alarmOn = nextAlarm;
    state.lowAlarmOn = nextLow;
    syncAlarmVisuals();
    const nextMode = nextAlarm ? 'high' : nextLow ? 'low' : null;
    if (nextMode && nextMode !== prevMode) sound.startAlarm(3500, nextMode);
    else if (!nextMode) sound.stopAlarm();
    return true;
  }

  function setWaterLevel(level, { fromSim = false } = {}) {
    const next = clamp(Math.round(Number(level) || 0), 0, 100);
    if (next === state.water) {
      paintWater();
      return;
    }
    state.water = next;
    paintWater();
    const alarmChanged = syncAlarmState();
    updateLiveStatus();
    if (alarmChanged) updateSteps();
    if (!fromSim) updateControls();
    if (!fromSim || alarmChanged) updateCoach();
  }

  function resetWater({ silent = false } = {}) {
    if (state.sim.running) return;
    if (state.sim.timer) {
      window.clearTimeout(state.sim.timer);
      state.sim.timer = 0;
    }
    if (state.sim.raf) {
      window.cancelAnimationFrame(state.sim.raf);
      state.sim.raf = 0;
    }
    state.sim.runId += 1;
    sound.stopAlarm();
    setWaterLevel(0, { fromSim: false });
    updateLiveStatus();
    updateSteps();
    updateProgressBadge();
    updateCoach();
    updateControls();
    if (!silent) sound.click();
  }

  function cancelSimulation() {
    state.sim.running = false;
    state.sim.runId += 1;
    if (state.sim.raf) {
      window.cancelAnimationFrame(state.sim.raf);
      state.sim.raf = 0;
    }
    if (state.sim.timer) {
      window.clearTimeout(state.sim.timer);
      state.sim.timer = 0;
    }
  }

  function startSimulation() {
    if (state.sim.running || modalInfo.open) return;
    sound.unlock();
    sound.click();
    cancelSimulation();
    const runId = state.sim.runId;
    state.sim.running = true;
    state.completed = false;
    setWaterLevel(0, { fromSim: true });
    updateControls();
    updateLiveStatus();
    updateSteps();
    updateProgressBadge();
    updateCoach();
    const startTime = performance.now();
    const tick = (now) => {
      if (runId !== state.sim.runId) return;
      const t = clamp((now - startTime) / SIM_DURATION, 0, 1);
      setWaterLevel(Math.round(t * 100), { fromSim: true });
      if (t < 1) {
        state.sim.raf = window.requestAnimationFrame(tick);
      } else {
        state.sim.raf = 0;
        updateLiveStatus();
        updateCoach();
        state.sim.timer = window.setTimeout(() => {
          state.sim.timer = 0;
          if (runId !== state.sim.runId) return;
          finishSimulation(runId);
        }, 480);
      }
    };
    state.sim.raf = window.requestAnimationFrame(tick);
  }

  function finishSimulation(runId) {
    if (runId !== state.sim.runId) return;
    state.sim.running = false;
    state.sim.raf = 0;
    state.sim.timer = 0;
    sound.stopAlarm();
    if (state.alarmOn) {
      state.completed = true;
      updateControls();
      refreshUI();
      showSuccessModal();
      sound.success();
      launchConfetti(72);
    } else {
      updateControls();
      refreshUI();
      sound.error();
      showFailureModal(diagnoseFailure());
    }
  }

  function resetExperiment() {
    cancelSimulation();
    sound.stopAlarm();
    cleanupPartDrag();
    cancelTermDrag();
    state.slots = { battery: null, switch: null, buzzer: null, tank: null };
    state.wires = [];
    state.nextWireId = 1;
    state.switchClosed = false;
    state.water = 0;
    state.completed = false;
    state.alarmOn = false;
    state.lowAlarmOn = false;
    state.selectedPart = null;
    state.selectedTerminal = null;
    state.hoverTerminal = null;
    clearPreview();
    window.clearTimeout(confettiTimer);
    dom.confettiLayer.innerHTML = '';
    renderAllSlots();
    renderWires();
    scheduleWiresFit();
    paintWater();
    syncAlarmVisuals();
    refreshUI();
    showToast('实验台已经清空，可以重新开始拼装啦！', 'info', 2600);
  }

  /* ========================================================================
     十、拼装、接线与开关操作
     ======================================================================== */

  function shakeSlot(slotKey) {
    const el = dom.slots[slotKey];
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    window.setTimeout(() => el.classList.remove('shake'), 420);
  }

  function selectPart(partId) {
    if (state.sim.running) return;
    const comp = COMPONENTS[partId];
    if (!comp || isPartUsed(partId)) return;
    if (state.selectedPart === partId) {
      state.selectedPart = null;
      sound.click();
      updateSelectionClasses();
      updateParts();
      updateCoach();
      updateEmptySlotLabels();
      return;
    }
    cancelTermDrag();
    state.selectedPart = partId;
    state.selectedTerminal = null;
    sound.select();
    updateSelectionClasses();
    updateParts();
    updateTerminals();
    updateCoach();
    updateEmptySlotLabels();
    showToast(
      comp.usable
        ? `已选中「${comp.name}」。点击实验台上对应的虚线区域安装。`
        : `已选中「${comp.name}」。先想一想，它是这个电路需要的零件吗？`,
      'info',
      comp.usable ? 2200 : 2800,
    );
  }

  function placePart(partId, slotKey) {
    if (state.sim.running) return false;
    const comp = COMPONENTS[partId];
    if (!comp || !comp.usable) return false;
    if (state.slots[slotKey]) {
      showToast('这个区域已经安装好元件啦，想换的话先把它取下来。', 'info', 2400);
      return false;
    }
    if (partId !== slotKey) {
      sound.error();
      shakeSlot(slotKey);
      showToast(wrongDropMessage(partId, slotKey), 'warn', 3200);
      return false;
    }

    state.slots[slotKey] = partId;
    if (slotKey === 'switch') state.switchClosed = false;
    state.selectedPart = null;
    state.selectedTerminal = null;
    state.hoverTerminal = null;
    state.completed = false;
    state.wires = state.wires.filter((wire) => terminalOwner(wire.a) !== slotKey && terminalOwner(wire.b) !== slotKey);
    clearPreview();

    sound.place();
    renderAllSlots();
    renderWires();
    scheduleWiresFit();
    syncAlarmState();
    refreshUI();

    if (allPlaced()) {
      showToast('四个元件安装完成！拖动接线柱，把它们连成一圈吧。', 'success', 3200);
    } else {
      showToast(`「${comp.name}」安装成功！`, 'success', 1700);
    }
    return true;
  }

  function removePart(slotKey) {
    if (state.sim.running) return;
    const compId = state.slots[slotKey];
    if (!compId) return;
    const comp = COMPONENTS[compId];
    const hadWires = state.wires.length > 0;
    state.slots[slotKey] = null;
    if (slotKey === 'switch') state.switchClosed = false;
    state.wires = [];
    state.completed = false;
    state.selectedPart = null;
    state.selectedTerminal = null;
    state.hoverTerminal = null;
    clearPreview();
    sound.remove();
    renderAllSlots();
    renderWires();
    scheduleWiresFit();
    syncAlarmState();
    refreshUI();
    showToast(
      hadWires
        ? `已取下「${comp.name}」，导线也一起拆掉啦。`
        : `已取下「${comp.name}」，把它放回零件盒了。`,
      'info',
      2400,
    );
  }

  function connectTerminals(a, b) {
    if (state.sim.running) return false;
    if (!isTerminalId(a) || !isTerminalId(b) || a === b) return false;
    if (!allPlaced()) return false;
    const occupied = getOccupiedSet();
    if (occupied.has(a) || occupied.has(b)) {
      showToast('每个接线柱只能连接一根导线哦。', 'info', 2400);
      return false;
    }
    if (state.wires.length >= 4) {
      showToast('四个元件连成一圈只需要 4 根导线，先拆掉一根再连吧。', 'warn', 2600);
      return false;
    }

    state.wires.push({ id: state.nextWireId, a, b });
    state.nextWireId += 1;
    state.selectedTerminal = null;
    state.selectedPart = null;
    state.completed = false;
    sound.wire();
    updateSelectionClasses();
    updateParts();
    updateTerminals();
    renderWires();
    scheduleWiresFit();
    syncAlarmState();
    updateLiveStatus();
    updateSteps();
    updateProgressBadge();
    updateCoach();

    const ownerA = terminalOwner(a);
    const ownerB = terminalOwner(b);
    if (ownerA === ownerB) {
      if (ownerA === 'battery') {
        showToast('短路警告：电池的正负极不能直接用导线连在一起！点一下导线可以拆除。', 'warn', 3600);
      } else {
        showToast('注意：这根导线把同一个元件的两端连在了一起，电流会走“捷径”。', 'warn', 3200);
      }
    } else if (state.wires.length === 4) {
      if (isCircuitValid()) {
        showToast('4 根导线连成了一个完整的圈，太棒了！', 'success', 2600);
      } else {
        showToast('4 根导线都用上了，但它们还没有围成一个圈，检查一下连接顺序吧。', 'warn', 3200);
      }
    }

    maybeCompleteManual();
    return true;
  }

  function removeWire(wireId) {
    if (state.sim.running) return;
    const index = state.wires.findIndex((wire) => wire.id === wireId);
    if (index < 0) return;
    state.wires.splice(index, 1);
    state.completed = false;
    state.selectedPart = null;
    state.selectedTerminal = null;
    state.hoverTerminal = null;
    clearPreview();
    sound.remove();
    updateTerminals();
    renderWires();
    scheduleWiresFit();
    syncAlarmState();
    refreshUI();
    showToast('已拆除这根导线。', 'info', 1800);
  }

  function toggleSwitch() {
    if (state.sim.running) return;
    if (!state.slots.switch) return;
    state.switchClosed = !state.switchClosed;
    sound.toggle(state.switchClosed);
    updateSwitchUI();
    const alarmChanged = syncAlarmState();
    updateLiveStatus();
    updateSteps();
    updateProgressBadge();
    updateCoach();
    if (alarmChanged || !state.switchClosed) {
      // 让引导文字与当前状态保持同步（例如开关断开导致警报停止）
      updateCoach();
    }
    maybeCompleteManual();
  }

  function handleSlotPlaceTap(slotKey) {
    if (state.sim.running) return;
    if (state.slots[slotKey]) return;
    if (!state.selectedPart) {
      sound.click();
      showToast('先在零件盒里拖一个零件过来，或者点选一个零件再点这里。', 'info', 2500);
      return;
    }
    const partId = state.selectedPart;
    if (partId === slotKey) {
      placePart(partId, slotKey);
    } else {
      sound.error();
      shakeSlot(slotKey);
      showToast(wrongDropMessage(partId, slotKey), 'warn', 3200);
    }
  }

  function handleTerminalKeyboard(id) {
    if (state.sim.running) return;
    const occupied = getOccupiedSet();
    if (occupied.has(id)) {
      showToast('这个接线柱已经接好导线啦。点一下导线可以把它拆掉。', 'info', 2300);
      return;
    }
    if (state.selectedTerminal && state.selectedTerminal !== id) {
      connectTerminals(state.selectedTerminal, id);
    } else if (state.selectedTerminal === id) {
      state.selectedTerminal = null;
      sound.click();
      updateSelectionClasses();
      updateTerminals();
      updateCoach();
    } else {
      state.selectedTerminal = id;
      state.selectedPart = null;
      sound.select();
      updateSelectionClasses();
      updateParts();
      updateTerminals();
      updateCoach();
    }
  }

  /* ========================================================================
     十一、指针拖拽：零件盒 → 实验台
     ======================================================================== */

  function stopAutoScroll() {
    if (autoScroll.raf) {
      window.cancelAnimationFrame(autoScroll.raf);
      autoScroll.raf = 0;
    }
    autoScroll.dir = 0;
    autoScroll.kind = null;
  }

  function updateAutoScroll(x, y) {
    const kind = partDrag && partDrag.active ? 'part' : termDrag && termDrag.active ? 'term' : null;
    if (!kind) {
      stopAutoScroll();
      return;
    }
    autoScroll.kind = kind;
    autoScroll.x = x;
    autoScroll.y = y;
    const edge = 64;
    let dir = 0;
    if (y < edge && window.scrollY > 0) dir = -1;
    else if (y > window.innerHeight - edge && window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 1) dir = 1;
    autoScroll.dir = dir;
    if (!dir) {
      if (autoScroll.raf) {
        window.cancelAnimationFrame(autoScroll.raf);
        autoScroll.raf = 0;
      }
      return;
    }
    if (!autoScroll.raf) autoScroll.raf = window.requestAnimationFrame(autoScrollStep);
  }

  function autoScrollStep() {
    autoScroll.raf = 0;
    if (!autoScroll.dir || !autoScroll.kind) return;
    const before = window.scrollY;
    window.scrollBy(0, autoScroll.dir * 12);
    const moved = window.scrollY !== before;
    if (moved) {
      if (autoScroll.kind === 'part' && partDrag && partDrag.active) {
        updatePartDropHover(autoScroll.x, autoScroll.y);
      }
      if (autoScroll.kind === 'term' && termDrag && termDrag.active) {
        updateTermDragAt(autoScroll.x, autoScroll.y, true);
      }
    }
    if (autoScroll.dir && autoScroll.kind) autoScroll.raf = window.requestAnimationFrame(autoScrollStep);
  }

  function cleanupPartDrag() {
    const d = partDrag;
    if (!d) return;
    partDrag = null;
    if (d.ghost) d.ghost.remove();
    if (d.card) d.card.classList.remove('is-dragging-source');
    document.body.classList.remove('is-dragging');
    SLOT_KEYS.forEach((key) => dom.slots[key].classList.remove('drag-ok', 'drag-bad', 'drag-blocked'));
    stopAutoScroll();
  }

  function cancelPartDrag() {
    if (!partDrag) return;
    cleanupPartDrag();
    updateCoach();
  }

  function onPartsPointerDown(event) {
    if (state.sim.running) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const card = event.target.closest ? event.target.closest('.part-card') : null;
    if (!card || card.disabled) return;
    const partId = card.dataset.part;
    if (!partId || isPartUsed(partId)) return;
    event.preventDefault();
    partDrag = {
      partId,
      card,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      active: false,
      ghost: null,
      pointerType: event.pointerType || 'mouse',
      overSlot: null,
      overStatus: null,
    };
    try {
      card.setPointerCapture(event.pointerId);
    } catch (err) {
      /* 某些浏览器或合成指针事件不支持捕获 */
    }
  }

  function activatePartDrag() {
    const d = partDrag;
    if (!d) return;
    d.active = true;
    clearSelectionsSilent();
    updateSelectionClasses();
    updateParts();
    updateTerminals();
    updateCoach();
    d.card.classList.add('is-dragging-source');
    document.body.classList.add('is-dragging');
    const comp = COMPONENTS[d.partId];
    const ghost = document.createElement('div');
    ghost.className = `drag-ghost${d.pointerType === 'touch' ? ' is-touch' : ''}`;
    ghost.innerHTML = `<span class="drag-ghost-art">${ART_MAP[d.partId]()}</span><strong>${comp.name}</strong>`;
    ghost.style.left = `${d.lastX}px`;
    ghost.style.top = `${d.lastY}px`;
    document.body.appendChild(ghost);
    d.ghost = ghost;
  }

  function updatePartDropHover(x, y) {
    if (!partDrag || !partDrag.active) return;
    const el = document.elementFromPoint(x, y);
    const slotEl = el && el.closest ? el.closest('.slot') : null;
    let slotKey = null;
    let status = null;
    if (slotEl) {
      slotKey = slotEl.dataset.slot;
      if (state.slots[slotKey]) status = 'blocked';
      else if (slotKey === partDrag.partId) status = 'ok';
      else status = 'bad';
    }
    SLOT_KEYS.forEach((key) => dom.slots[key].classList.remove('drag-ok', 'drag-bad', 'drag-blocked'));
    if (slotEl) {
      slotEl.classList.add(status === 'ok' ? 'drag-ok' : status === 'bad' ? 'drag-bad' : 'drag-blocked');
    }
    if (partDrag.ghost) {
      partDrag.ghost.classList.toggle('is-ok', status === 'ok');
      partDrag.ghost.classList.toggle('is-bad', status === 'bad' || status === 'blocked');
    }
    partDrag.overSlot = slotKey;
    partDrag.overStatus = status;
  }

  function handlePartPointerMove(event) {
    const d = partDrag;
    if (!d || event.pointerId !== d.pointerId) return;
    d.lastX = event.clientX;
    d.lastY = event.clientY;
    if (!d.active) {
      const threshold = d.pointerType === 'touch' ? 9 : 6;
      if (Math.hypot(event.clientX - d.startX, event.clientY - d.startY) < threshold) return;
      activatePartDrag();
    }
    if (d.ghost) {
      d.ghost.style.left = `${event.clientX}px`;
      d.ghost.style.top = `${event.clientY}px`;
    }
    updatePartDropHover(event.clientX, event.clientY);
    updateAutoScroll(event.clientX, event.clientY);
  }

  function finishPartPointer(event) {
    const d = partDrag;
    if (!d || event.pointerId !== d.pointerId) return;
    const wasActive = d.active;
    const partId = d.partId;
    const cancelled = event.type === 'pointercancel';
    let slotKey = null;
    if (wasActive && !cancelled) {
      const el = document.elementFromPoint(event.clientX, event.clientY);
      const slotEl = el && el.closest ? el.closest('.slot') : null;
      if (slotEl) slotKey = slotEl.dataset.slot;
    }
    cleanupPartDrag();

    if (!wasActive) {
      if (cancelled) {
        updateCoach();
        return;
      }
      if (!isPartUsed(partId)) selectPart(partId);
      return;
    }
    ignoreBenchClickUntil = performance.now() + 350;
    if (cancelled || !slotKey) {
      updateCoach();
      return;
    }
    if (state.slots[slotKey]) {
      sound.error();
      shakeSlot(slotKey);
      showToast('这个区域已经安装好元件啦，想换的话先把它取下来。', 'info', 2400);
      updateCoach();
      return;
    }
    if (slotKey === partId) {
      placePart(partId, slotKey);
      return;
    }
    sound.error();
    shakeSlot(slotKey);
    showToast(wrongDropMessage(partId, slotKey), 'warn', 3200);
    updateCoach();
  }

  function onPartsClick(event) {
    // 键盘触发的 click（detail 为 0）走这里；指针点击在 pointerup 中处理
    if (event.detail !== 0) return;
    const card = event.target.closest ? event.target.closest('.part-card') : null;
    if (!card || card.disabled) return;
    selectPart(card.dataset.part);
  }

  /* ========================================================================
     十二、指针拖拽：接线柱 → 接线柱
     ======================================================================== */

  function getTerminalAt(x, y, excludeId) {
    const el = document.elementFromPoint(x, y);
    if (!el || !el.closest) return null;
    const term = el.closest('.terminal');
    if (!term) return null;
    if (excludeId && term.dataset.terminal === excludeId) return null;
    return term;
  }

  function cancelTermDrag() {
    if (!termDrag) return;
    termDrag = null;
    state.hoverTerminal = null;
    clearPreview();
    stopAutoScroll();
    updateTerminals();
    updateCoach();
  }

  function onBenchPointerDown(event) {
    if (state.sim.running) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const term = event.target.closest ? event.target.closest('.terminal') : null;
    if (!term) return;
    const id = term.dataset.terminal;
    event.preventDefault();
    event.stopPropagation();
    const occupied = getOccupiedSet();
    if (occupied.has(id)) {
      showToast('这个接线柱已经接好导线啦。点一下导线可以把它拆掉。', 'info', 2500);
      return;
    }
    termDrag = {
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      active: false,
      pointerType: event.pointerType || 'mouse',
      target: null,
    };
    try {
      term.setPointerCapture(event.pointerId);
    } catch (err) {
      /* 忽略捕获失败 */
    }
  }

  function activateTermDrag() {
    const t = termDrag;
    if (!t) return;
    t.active = true;
    state.selectedPart = null;
    state.selectedTerminal = null;
    state.hoverTerminal = null;
    clearPreview();
    updateSelectionClasses();
    updateParts();
    updateTerminals();
    updateCoach();
  }

  function updateTermDragAt(x, y, fromAutoScroll = false) {
    const t = termDrag;
    if (!t) return;
    t.lastX = x;
    t.lastY = y;
    if (!t.active) {
      const threshold = t.pointerType === 'touch' ? 8 : 6;
      if (Math.hypot(x - t.startX, y - t.startY) < threshold) return;
      activateTermDrag();
    }
    const targetEl = getTerminalAt(x, y, t.id);
    let targetId = null;
    if (targetEl) {
      const targetTerm = targetEl.dataset.terminal;
      if (!getOccupiedSet().has(targetTerm)) targetId = targetTerm;
    }
    t.target = targetId;
    if (state.hoverTerminal !== targetId) {
      state.hoverTerminal = targetId;
      updateTerminals();
    }
    renderTermPreview(t.id, x, y, targetId);
    if (!fromAutoScroll) updateAutoScroll(x, y);
  }

  function handleTermPointerMove(event) {
    const t = termDrag;
    if (!t || event.pointerId !== t.pointerId) return;
    updateTermDragAt(event.clientX, event.clientY, false);
  }

  function finishTermPointer(event) {
    const t = termDrag;
    if (!t || event.pointerId !== t.pointerId) return;
    const active = t.active;
    const startId = t.id;
    const cancelled = event.type === 'pointercancel';
    let targetId = null;
    if (active && !cancelled) {
      const targetEl = getTerminalAt(event.clientX, event.clientY, startId);
      if (targetEl) targetId = targetEl.dataset.terminal;
    }
    termDrag = null;
    state.hoverTerminal = null;
    clearPreview();
    stopAutoScroll();
    updateTerminals();
    updateCoach();

    if (cancelled) return;

    if (active) {
      ignoreBenchClickUntil = performance.now() + 350;
      if (targetId) {
        if (getOccupiedSet().has(targetId)) {
          showToast('这个接线柱已经接好导线啦。点一下导线可以把它拆掉。', 'info', 2300);
        } else {
          connectTerminals(startId, targetId);
        }
      }
      return;
    }

    const occupied = getOccupiedSet();
    if (occupied.has(startId)) {
      showToast('这个接线柱已经接好导线啦。点一下导线可以把它拆掉。', 'info', 2300);
      updateCoach();
      return;
    }
    if (state.selectedTerminal && state.selectedTerminal !== startId) {
      connectTerminals(state.selectedTerminal, startId);
    } else if (state.selectedTerminal === startId) {
      state.selectedTerminal = null;
      sound.click();
      updateSelectionClasses();
      updateTerminals();
      updateCoach();
    } else {
      state.selectedTerminal = startId;
      state.selectedPart = null;
      sound.select();
      updateSelectionClasses();
      updateParts();
      updateTerminals();
      updateCoach();
    }
  }

  /* ========================================================================
     十三、事件绑定与初始化
     ======================================================================== */

  function handlePointerMove(event) {
    if (partDrag && event.pointerId === partDrag.pointerId) handlePartPointerMove(event);
    if (termDrag && event.pointerId === termDrag.pointerId) handleTermPointerMove(event);
  }

  function handlePointerUp(event) {
    if (partDrag && event.pointerId === partDrag.pointerId) finishPartPointer(event);
    if (termDrag && event.pointerId === termDrag.pointerId) finishTermPointer(event);
  }

  function onBenchClick(event) {
    if (event.detail !== 0 && performance.now() < ignoreBenchClickUntil) return;

    const removeBtn = event.target.closest ? event.target.closest('[data-remove]') : null;
    if (removeBtn) {
      removePart(removeBtn.dataset.remove);
      return;
    }

    const switchBtn = event.target.closest ? event.target.closest('[data-action="toggle-switch"]') : null;
    if (switchBtn) {
      toggleSwitch();
      return;
    }

    const term = event.target.closest ? event.target.closest('.terminal') : null;
    if (term) {
      if (event.detail === 0) handleTerminalKeyboard(term.dataset.terminal);
      return;
    }

    const placeBtn = event.target.closest ? event.target.closest('.slot-place') : null;
    if (placeBtn) {
      handleSlotPlaceTap(placeBtn.dataset.placeSlot);
      return;
    }

    if (state.selectedPart || state.selectedTerminal) {
      clearSelections();
    }
  }

  function onWiresClick(event) {
    if (state.sim.running) return;
    const group = event.target.closest ? event.target.closest('.wire') : null;
    if (!group) return;
    const wireId = Number(group.dataset.wire);
    if (Number.isFinite(wireId)) removeWire(wireId);
  }

  function onSliderInput() {
    if (state.sim.running) return;
    const value = Number(dom.waterSlider.value);
    setWaterLevel(value, { fromSim: false });
    maybeCompleteManual();
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    updateSoundButton();
    if (!state.soundOn) {
      sound.stopAlarm();
    } else {
      sound.unlock();
      const alertMode = state.alarmOn ? 'high' : state.lowAlarmOn ? 'low' : null;
      if (alertMode && !modalInfo.open) sound.startAlarm(1800, alertMode);
      else sound.click();
    }
  }

  function updateSoundButton() {
    const on = state.soundOn;
    dom.soundBtn.classList.toggle('is-off', !on);
    dom.soundBtn.setAttribute('aria-pressed', String(on));
    dom.soundBtn.setAttribute('aria-label', on ? '实验音效已开启，点击关闭' : '实验音效已关闭，点击开启');
    setText(dom.soundBtnLabel, on ? '音效' : '静音');
  }

  function onHelpClick() {
    if (state.sim.running) {
      showToast('水位正在上升，等模拟结束再看说明吧。', 'info', 2200);
      return;
    }
    sound.click();
    openHelpModal();
  }

  function onResetClick() {
    if (state.sim.running) {
      showToast('水位正在上升，等模拟结束再重新开始吧。', 'info', 2200);
      return;
    }
    sound.click();
    openResetConfirmModal();
  }

  function onModalClick(event) {
    const closeTarget = event.target.closest ? event.target.closest('[data-modal-close]') : null;
    if (closeTarget) {
      closeModal();
      return;
    }
    const actionEl = event.target.closest ? event.target.closest('[data-modal-action]') : null;
    if (!actionEl) return;
    handleModalAction(actionEl.dataset.modalAction, actionEl);
  }

  function onThresholdModalInput(event) {
    if (event.target.closest && event.target.closest('[data-threshold-input]')) updateThresholdModalUI();
  }

  function onKeyDown(event) {
    if (modalInfo.open) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key === 'Tab') trapFocus(event);
      return;
    }
    if (event.key === 'Escape') {
      if (partDrag) cancelPartDrag();
      if (termDrag) cancelTermDrag();
      if (state.selectedPart || state.selectedTerminal) clearSelections();
    }
  }

  function onWindowBlur() {
    if (partDrag) cancelPartDrag();
    if (termDrag) cancelTermDrag();
  }

  function unlockAudioOnce() {
    sound.unlock();
  }

  function setupObservers() {
    if ('ResizeObserver' in window) {
      benchObserver = new ResizeObserver(() => scheduleWiresFit());
      benchObserver.observe(dom.bench);
      SLOT_KEYS.forEach((key) => benchObserver.observe(dom.slots[key]));
    }
    window.addEventListener('resize', scheduleWiresFit, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => scheduleWiresFit()).catch(() => {});
    }
  }

  function bindEvents() {
    dom.partsGrid.addEventListener('pointerdown', onPartsPointerDown);
    dom.partsGrid.addEventListener('click', onPartsClick);
    dom.bench.addEventListener('pointerdown', onBenchPointerDown);
    dom.bench.addEventListener('click', onBenchClick);
    dom.wiresLayer.addEventListener('click', onWiresClick);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('keydown', onKeyDown);

    dom.waterSlider.addEventListener('input', onSliderInput);
    dom.simulateBtn.addEventListener('click', () => {
      if (state.sim.running || modalInfo.open) return;
      startSimulation();
    });
    dom.resetWaterBtn.addEventListener('click', () => {
      if (state.sim.running) return;
      resetWater();
    });
    dom.soundBtn.addEventListener('click', toggleSound);
    dom.helpBtn.addEventListener('click', onHelpClick);
    dom.resetBtn.addEventListener('click', onResetClick);
    if (dom.thresholdBtn) dom.thresholdBtn.addEventListener('click', openThresholdModal);
    dom.modalContent.addEventListener('input', onThresholdModalInput);
    dom.modal.addEventListener('click', onModalClick);

    document.addEventListener('pointerdown', unlockAudioOnce, { capture: true, passive: true, once: true });
    document.addEventListener('keydown', unlockAudioOnce, { capture: true, once: true });

    setupObservers();
  }

  function init() {
    loadStoredThresholds();
    renderParts();
    updateThresholdUI();
    renderAllSlots();
    renderWires();
    bindEvents();
    updateSoundButton();
    paintWater();
    syncAlarmVisuals();
    refreshUI();
    scheduleWiresFit();
    syncTankVisual();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
