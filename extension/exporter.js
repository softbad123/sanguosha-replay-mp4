/* 三国杀网页版 · 录像导出 MP4（v1.5）
 * 作者：@softbad123（GitHub）
 *
 * 运行环境：网页版游戏页面主世界（Chrome / Edge 扩展 content script，world: MAIN，document_start）。
 * 依赖同目录 mp4-muxer.min.js（MP4 封装）与 data.js（武将 / 模式 / 官方身份文案）。
 *
 * v1.5 修复（同一浏览器多账号时某窗口一直显示“正在连接游戏服务…”，但实际已能读到战绩）：
 *   ① 根因：boot() 的 started 门要求 zjMgr() 与 rmMgr() 同时存在，缺一个就持续显示“正在连接游戏服务…”；
 *      “刷新”按钮走 loadRecords(true) 只依赖 zjMgr()，所以战绩已能读出，状态又被 600ms 轮询覆写回去。
 *      而 rmMgr()（官方 GameReplayManager 单例）只靠 installHooks 的 10ms 轮询钩 ED.on 捕获：官方在进入
 *      LoginScene 时（构造函数内）就向 WBMgr 注册 onRespGetVideoData 监听，早于登录后 ZhanJiManager 的注册；
 *      窗口被节流/错峰时钩子可能晚于该注册安装，rm 抓不到而 zj 仍能抓到 → zj 有、rm 空 → 卡在“正在连接游戏服务…”；
 *   ② 修法：recoverMgrsFromNet() 从官方 WBMgr 的 _events 监听表（Laya Handler.caller）按形状回收
 *      GameReplayManager / ZhanJiManager，WBMgr 缺失时用官方访问器 zj.proxy（ManagerBase.get proxy =
 *      WBMgr.GetInstance()）；rmMgr()/zjMgr()/wbMgr() 缺失时懒回收；
 *   ③ boot() 的 started 门只要求 zjMgr()，回放管理器不再阻塞面板就绪；
 *   ④ __SGS_MP4_APP__.api 增 mgrFlags / recoverMgrs 供诊断脚本核对。
 *
 * v1.4 修复（多账号共用同一浏览器配置时战绩与视角串号）：
 *   ① 根因：userId() 旧实现枚举 localStorage 里以 lastLoginTime 结尾的键取第一个的数字前缀；官方键名是
 *      `<ClientId>lastLoginTime`，同一浏览器配置登录过多个账号后多个键同时存在，两个窗口会取到同一个账号，
 *      战绩列表、我选取的录像（player_id）与后台渲染视角（__sgsMp4WatchUid）全部落到那一个账号上；
 *   ② 修法：selfUidFromGame() 向当前窗口官方代码取“此刻内存里的登录账号”——ZhanJiManager.GetIsRecordKeepedByGameID
 *      内部固定读 UserData.Self.ClientId 并调用 userRecordData.getNumberKey(该值)，临时包住该实例方法调用一次
 *      只读接口，取官方自己传入的 uid 后立即还原；失败才回落到旧的 localStorage 枚举；
 *   ③ 附带：__SGS_MP4_APP__.api.currentUid 暴露当前窗口解析出的账号 uid，供诊断脚本核对。
 *
 * v1.3 修复（回放视角归属 / 后台渲染启动偶发卡住）：
 *   ① 回放视角归属：官方按 GameReplayManager.WatchPlayerID 选“我”的座位；隐藏渲染实例没有大厅登录态，
 *      WatchPlayerID 恒为 0，落到“首个非机器人座位”（斗地主即 1 号位）。现把登录账号 uid 写入隐藏窗口
 *      __sgsMp4WatchUid，帧钩子在 StartReplay 捕获时设置 WatchPlayerID，官方归属即按“我”的座位；
 *   ② 启动轮询不受隐藏页定时器节流：隐藏 ≥5 分钟的标签页定时器降到约每分钟一次，新增 waitTick（隐藏态用
 *      MessageChannel 计时），引擎载入 / 进入回放场景 / 退出旧场景 / 暂停稳定等待全部改用 waitTick；
 *   ③ “进入游戏”按钮按 1.5 秒间隔重试点击（旧实现只点一次，首次落空就停在登录页直到 150 秒超时）；
 *      停在登录页超过 30 秒给出可操作提示；
 *   ④ boot 加代际号与取消判定：取消立即中止并销毁实例；ensureBgEngine 丢弃已脱离文档的失效 boot；
 *   ⑤ 实例载入失败、进入回放场景 45 秒超时各自销毁并冷启动重试一次；预热失败 30 秒后再试（最多两次）。
 *
 * v1.2 修复（后台导出 1× 截断 / 静默保存不完整视频 / 假超时 / 空白帧）：
 *   ① 回放时钟解耦：旧实现把 GameReplayManager.speed 设为 dt/loop 补偿 Laya.Timer 的 100 ms 定时器，
 *      但该定时器在虚拟时钟下 1× 每 3 帧（2× 每 2 帧）才触发一次且每帧最多补发一次，playedTime 只走成片时间的 1/3，
 *      回放到不了终局，撞上 maxFrames 后被静默截断保存；现清掉回放定时器，每帧把 playedTime 设为确定媒体时间并调用
 *      checkAndPlayNext 下发到期记录；
 *   ② 触顶即报错：maxFrames 触顶而 replayStatus 尚未到 STOP 时抛错中止导出，不再静默保存不完整视频；
 *   ③ 本地录制（录像头无 totalTime）回退扫描记录区最后一条 startTime 估算总时长，进度与上限不再失真；
 *   ④ 隐藏标签页驱动：标签页隐藏时 setInterval/rAF 被节流，帧泵改由 MessageChannel 自驱（约 60fps），
 *      引擎预热与进入回放场景不再因节流误报“导出超时”；复用实例退不出上一局场景时销毁并冷启动干净实例；
 *   ⑤ 空白帧守卫：整幅画面纯黑时先冻结回放时钟驱动帧循环等待恢复，仍未恢复则用最近一帧正常画面替代并计数，
 *      绝不把纯黑帧写进成片，超过上限则中止导出。
 *
 * v1.1 更新（版本号自 v3.4.3 起统一重置为 v1.1）：
 *   ① 帧率保障：输出帧率最低 30 FPS，设置页可选 30 FPS / 60 FPS；后台渲染与当前窗口实时渲染
 *      的帧时间戳、编码器 framerate、MP4 封装 frameRate 与结尾宽限帧全部按所选帧率换算；
 *   ② 设置页：把渲染模式、画质、帧率、编码偏好、倍速、结尾停留、声音、音频码率收纳进专属设置页，
 *      主面板仅保留战绩列表、当前参数摘要、导出按钮与结果区，战绩展示占比提高；
 *   ③ 结果区固定高度：导出完成/失败提示不会改变面板高度，显示后重新执行边锚点布局夹取，
 *      面板位于页面底部时不再被结果提示撑出视口；
 *   ④ 保留 v3.4.3 实时导出防截断机制：以 GameReplayManager.playedTime 为媒体时钟，按 replayStatus===3
 *      的终局帧数加结算宽限帧收尾，20 秒进度停滞看门狗与预计时长 +60 秒硬上限触发即取消导出且不下载。
 *   ⑤ 多格式导出：设置页“格式”行可选 MP4 / AVI / MOV；MP4 走 mp4-muxer（H.264/VP9/AV1 + AAC/Opus），
 *      MOV 复用 MP4 封装并把 ftyp 主品牌改为 qt（H.264 + AAC），AVI 由内置 RIFF/AVI 封装器生成
 *      （H.264 Annex B + AAC WAVEFORMATEX）。AVI/MOV 限定 H.264 + AAC 以保证播放器兼容性。
 *   ⑥ 视图同高：主面板与“导出设置”页高度完全一致（320×566，或视口不足时压缩到同一高度），
 *      切换视图时面板不跳位；设置页卡片间纵向均分剩余空间，作者栏贴底且底部无大块留白。
 *
 * 架构：
 *   1. 读取当前登录账号的战绩列表（最近 30 局 / 收藏对局），用户直接选择对局导出；
 *   2. 后台渲染：隐藏同源 iframe 加载游戏实例，虚拟时钟逐帧步进 Laya 舞台，抓取画布编码为 MP4，
 *      不切换主页面场景；支持大厅预热与导出后停泊复用；
 *   3. 当前窗口：在主窗口播放回放并抓取画布，以 playedTime 为媒体时钟，结束后自动回到大厅；
 *   4. 视频走 WebCodecs VideoEncoder（H.264 优先，可切换 VP9），音频走 OfflineAudioContext 离线混音 +
 *      AAC/Opus 编码，mp4-muxer 封装（fastStart）；
 *   5. 座次与身份由回放记录快速解析，Index 为 0-based 内部编号，按引擎 FixedViewId 校准为官方号位。
 *
 * 长效防线：工作区/录像格式/测试/实时导出防截断门禁.py（静态锁定媒体时钟、结束帧、看门狗、
 * 队列背压、rAF 驱动、最低 30 FPS 与结果区固定高度），打包脚本会先运行该门禁。
 */
(function () {
  'use strict';

  if (window.top !== window) return;
  if (window.__SGS_MP4_EXPORTER__) return;
  window.__SGS_MP4_EXPORTER__ = true;

  var DATA = window.__SGS_MP4_DATA__ || { generals: {}, modes: {}, words: {}, rules: {} };
  var MAGIC = 0x7a736773;          // "sgsz" 小端
  var DEFAULT_FPS = 30;             // 默认输出帧率，也是允许的最低帧率
  var FPS_OPTIONS = [30, 60];       // 可选输出帧率：最低 30 FPS
  // 导出视频格式：MP4（兼容性最佳）/ AVI（Windows 常见封装）/ MOV（剪辑与 QuickTime 常用）
  // AVI 与 MOV 限定 H.264 + AAC：VP9 / AV1 无法规范装入 AVI，QuickTime 生态对 H.264 的兼容性也最稳。
  var FORMATS = [
    { key: 'mp4', label: 'MP4', ext: 'mp4', mime: 'video/mp4', canAvc: true, canVp9: true, tip: 'MP4：兼容性最佳，H.264 + AAC' },
    { key: 'avi', label: 'AVI', ext: 'avi', mime: 'video/x-msvideo', canAvc: true, canVp9: false, tip: 'AVI：Windows 常见格式，H.264 + AAC' },
    { key: 'mov', label: 'MOV', ext: 'mov', mime: 'video/quicktime', canAvc: true, canVp9: false, tip: 'MOV：剪辑 / QuickTime 常用，H.264 + AAC' }
  ];
  var DEFAULT_FORMAT = 'mp4';
  function normalizeFormat(v) { return (v === 'avi' || v === 'mov') ? v : 'mp4'; }
  function formatInfo(v) {
    var k = normalizeFormat(v);
    for (var i = 0; i < FORMATS.length; i++) if (FORMATS[i].key === k) return FORMATS[i];
    return FORMATS[0];
  }
  var CODEC_PREFS = [
    { key: 'auto', label: '自动' },
    { key: 'avc', label: 'H.264' },
    { key: 'vp9', label: 'VP9' }
  ];
  var TAIL_OPTIONS = [1.8, 3.6, 5.4];       // 回放结束后保留结算画面的时长（秒）
  var DEFAULT_TAIL_SEC = 3.6;
  var AUDIO_KBPS_OPTIONS = [128, 192, 256]; // 音频码率（kbps）
  var DEFAULT_AUDIO_KBPS = 128;
  var END_GRACE_MS = 3600;          // 尾帧缺省值兜底（优先读取设置中的结尾停留时长）
  var AUDIO_KBPS = 128;             // 音频码率缺省值兜底（优先读取设置中的音频码率）
  function normalizeFps(v) { return Number(v) === 60 ? 60 : 30; }
  var AUDIO_SR = 48000;
  // 画质档位：目标视频码率（H.264 High）。WebCodecs 编码器按目标码率输出，实测系数见 EST_FACTOR 注释。
  var QUALITY = {
    ultra: { label: '极致', hint: 'H.264 · 12 Mbps', mbps: 12 },
    high:  { label: '高清', hint: 'H.264 · 8 Mbps',  mbps: 8 },
    std:   { label: '标准', hint: 'H.264 · 4 Mbps',  mbps: 4 },
    small: { label: '小体积', hint: 'H.264 · 2 Mbps', mbps: 2 }
  };
  var SPEEDS = [0.5, 1, 2, 4, 8];   // 与 GameReplayManager.speedArr 一致
  // Blender 5.3.1 建模渲染的插件 Logo v8「回放归档 → 视频导出」（128×128 透明底 PNG：黑曜石底座 + 三层本地录像归档卡 + 钛铬出口环 + 齿孔极光胶片箭头 + VIDEO 黑铬铭牌；见 工作区/录像格式/logo_v8/）
  var LOGO_URL = 'data:image/png;base64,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';
  // 预计大小系数：WebCodecs H.264 编码器 VBR 实测平均码率约为目标码率的 0.89（2026-12-24 实测 12.4 MB / 预估 13.4 MB，std·4×）。
  var EST_FACTOR = 0.89;

  var state = {
    busy: false,
    cancel: false,
    phase: 'idle',               // idle | preparing | rendering | mixing | muxing | done | error
    phaseText: '',
    progress: 0,
    progressDetail: '',
    lastResult: null,
    lastError: null,
    lastErrorStack: '',
    lobbyKids: null,
    lobbySig: '',
    idleSig: '',
    matchSig: ''
  };

  var ui = {
    ready: false,
    loading: false,
    loadError: '',
    records: [],                 // 当前选单的视图模型数组
    recordsByTab: { recent: [], keep: [] },   // recent=最近 30 局战绩；keep=收藏对局
    tab: 'recent',               // recent | keep
    selectedId: null,
    selBuf: null,                // 选中录像的 ArrayBuffer
    selInfo: null,               // { rec, vm, head, seatLabel }
    quality: 'high',
    speed: 1,
    audio: true,
    fps: 30,
    format: DEFAULT_FORMAT,     // mp4 | avi | mov
    codecPref: 'auto',          // auto | avc | vp9
    audioKbps: DEFAULT_AUDIO_KBPS,
    tailSec: DEFAULT_TAIL_SEC,
    view: 'main',               // main | settings
    collapsed: false,
    hidden: false,
    renderMode: 'background',   // background | live（当前窗口实时渲染）
    codecLabel: ''
  };
  ui.recordsByTab.recent = ui.records;
  // 面板布局与状态持久化（位置 / 收起 / 隐藏）
  // v3.4.2：布局偏好升到 v2，升级后首次加载统一落在右下角（初始位置）；v1 仅迁移非位置选项，之后拖动仍持久化在 v2。
  var UI_PREF_KEY = 'sgs_mp4_ui_pref_v2';
  var UI_PREF_LEGACY_KEY = 'sgs_mp4_ui_pref_v1';
  function loadUiPref() {
    try {
      var raw = localStorage.getItem(UI_PREF_KEY);
      var legacy = false;
      if (!raw) { raw = localStorage.getItem(UI_PREF_LEGACY_KEY); legacy = !!raw; }
      var p = JSON.parse(raw || '{}');
      if (!p || typeof p !== 'object') return;
      if (typeof p.collapsed === 'boolean') ui.collapsed = p.collapsed;
      if (typeof p.hidden === 'boolean') ui.hidden = p.hidden;
      if (p.renderMode === 'live' || p.renderMode === 'background') ui.renderMode = p.renderMode;
      if (p.tab === 'recent' || p.tab === 'keep') ui.tab = p.tab;
      if (p.quality && QUALITY[p.quality]) ui.quality = p.quality;
      if (SPEEDS.indexOf(Number(p.speed)) >= 0) ui.speed = Number(p.speed);
      if (typeof p.audio === 'boolean') ui.audio = p.audio;
      if (FPS_OPTIONS.indexOf(Number(p.fps)) >= 0) ui.fps = normalizeFps(p.fps);
      if (p.format === 'mp4' || p.format === 'avi' || p.format === 'mov') ui.format = p.format;
      if (p.codecPref === 'auto' || p.codecPref === 'avc' || p.codecPref === 'vp9') ui.codecPref = p.codecPref;
      var fmtPref = formatInfo(ui.format);
      if (ui.codecPref === 'avc' && !fmtPref.canAvc) ui.codecPref = 'auto';
      if (ui.codecPref === 'vp9' && !fmtPref.canVp9) ui.codecPref = 'auto';
      if (AUDIO_KBPS_OPTIONS.indexOf(Number(p.audioKbps)) >= 0) ui.audioKbps = Number(p.audioKbps);
      if (TAIL_OPTIONS.indexOf(Number(p.tailSec)) >= 0) ui.tailSec = Number(p.tailSec);
      if (!legacy) {
        if ((p.ax === 'left' || p.ax === 'right') && (p.ay === 'top' || p.ay === 'bottom') &&
            typeof p.ox === 'number' && typeof p.oy === 'number' && isFinite(p.ox) && isFinite(p.oy)) {
          ui.ax = p.ax; ui.ay = p.ay; ui.ox = p.ox; ui.oy = p.oy;
        }
        if (typeof p.x === 'number' && typeof p.y === 'number' && isFinite(p.x) && isFinite(p.y)) { ui.px = p.x; ui.py = p.y; }
      }
    } catch (e) { /* ignore */ }
  }
  function saveUiPref() {
    try {
      var p = {
        collapsed: !!ui.collapsed, hidden: !!ui.hidden, renderMode: ui.renderMode, tab: ui.tab, layout: 2,
        quality: ui.quality, speed: ui.speed, audio: !!ui.audio,
        fps: normalizeFps(ui.fps), format: normalizeFormat(ui.format), codecPref: ui.codecPref,
        audioKbps: ui.audioKbps, tailSec: ui.tailSec
      };
      if (ui.ax && ui.ay) { p.ax = ui.ax; p.ay = ui.ay; p.ox = Math.round(ui.ox); p.oy = Math.round(ui.oy); }
      else if (typeof ui.px === 'number' && typeof ui.py === 'number') { p.x = Math.round(ui.px); p.y = Math.round(ui.py); }
      localStorage.setItem(UI_PREF_KEY, JSON.stringify(p));
    } catch (e) { /* ignore */ }
  }

  // ================================================================ 基础工具
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // v1.3 不受隐藏标签页定时器节流影响的等待：隐藏页的 setTimeout 最慢被节流到每分钟执行一次（Chrome 深度节流），
  // 用 setTimeout 做轮询会让“引擎载入 / 进入回放场景 / 退出旧场景”的检查停摆而误报超时；隐藏态改用 MessageChannel 计时。
  function waitTick(ms) {
    var d = Math.max(1, Number(ms) || 1);
    if (!isPageHidden()) return new Promise(function (r) { setTimeout(r, d); });
    return new Promise(function (resolve) {
      var mc = null, t0 = performance.now(), cap = Math.min(d, 15);
      function loop() {
        if (performance.now() - t0 >= cap) { try { mc.port1.close(); } catch (e1) { /* ignore */ } resolve(); return; }
        try { mc.port2.postMessage(0); } catch (e2) { try { mc.port1.close(); } catch (e3) { /* ignore */ } resolve(); }
      }
      try { mc = new MessageChannel(); mc.port1.onmessage = loop; mc.port2.postMessage(0); }
      catch (e0) { setTimeout(resolve, d); }
    });
  }
  function isPageHidden() {
    try { return document.visibilityState === 'hidden'; } catch (e) { return false; }
  }
  // v1.2 空白帧检测：把画布按 64×30 采样，RGB 全通道 ≤6 视为纯黑（纯黑帧编码后为 Y=16 的恒定帧）
  var blankProbeCanvas = null, blankProbeCtx = null;
  function isBlankCanvas(cv) {
    try {
      if (!blankProbeCtx) {
        blankProbeCanvas = document.createElement('canvas');
        blankProbeCanvas.width = 64; blankProbeCanvas.height = 30;
        blankProbeCtx = blankProbeCanvas.getContext('2d', { willReadFrequently: true });
      }
      if (!blankProbeCtx) return false;
      blankProbeCtx.drawImage(cv, 0, 0, 64, 30);
      var d = blankProbeCtx.getImageData(0, 0, 64, 30).data;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i] > 6 || d[i + 1] > 6 || d[i + 2] > 6) return false;
      }
      return true;
    } catch (e) { return false; }
  }
  // 不受后台标签页定时器节流影响的让出：MessageChannel 属于任务调度而非 setTimeout
  function yieldTask() {
    return new Promise(function (resolve) {
      try {
        var mc = new MessageChannel();
        mc.port1.onmessage = function () { try { mc.port1.close(); } catch (e) { /* ignore */ } resolve(); };
        mc.port2.postMessage(0);
      } catch (e) { setTimeout(resolve, 0); }
    });
  }
  // 记录用户最近一次操作时间：后台渲染据此判断「边玩边导」还是「挂机导出」
  var lastUserInputAt = 0;
  try {
    var __sgsMarkInput = function () { lastUserInputAt = performance.now(); };
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, __sgsMarkInput, { passive: true, capture: true });
    });
  } catch (eInput) { /* ignore */ }

  // 后台渲染节拍器（v3.4.0）：
  //   用户正在操作页面（最近 2 秒内有输入）时，把单帧步进周期拉长到「单帧耗时 / 0.45」，
  //   保证后台渲染最多占用主线程约 45%，剩余时间留给主页面游戏与界面响应；
  //   用户没有操作或页面切到后台时，每帧只让出一个显示帧，尽快导出完成。
  function createBackgroundPacer() {
    var stepStart = 0;
    var idleWork = 0;
    function pageHidden() { return isPageHidden(); }
    function nextFrame(timeoutMs) {
      return new Promise(function (resolve) {
        var done = false;
        function fin() { if (done) return; done = true; resolve(); }
        try { window.requestAnimationFrame(fin); } catch (e) { setTimeout(fin, 4); }
        setTimeout(fin, timeoutMs || 70);
      });
    }
    return {
      begin: function () { stepStart = performance.now(); },
      end: async function (costMs) {
        var cost = Math.max(0.5, Number(costMs) || 0.5);
        // 浏览器最小化 / 切到后台时 rAF 停止、setTimeout 会被节流到 1 秒：虚拟时钟步进本身不等显示帧，
        // 这里用不受节流的 MessageChannel 让出任务队列，保证隐藏态下仍按连续帧时间戳快速渲染完。
        if (pageHidden()) {
          // 隐藏态没有界面需要响应：累计约 32ms 步进工作再让出一次（编码队列积压时由 encodeQueueSize 循环负责让出），
          // 避免每帧 MessageChannel 切换开销把最小化导出拖慢。
          idleWork += cost;
          if (idleWork >= 32) { idleWork = 0; await yieldTask(); }
          return;
        }
        var active = (performance.now() - lastUserInputAt) < 2000;
        if (!active) {
          // 挂机导出：累计约 8ms 步进工作后只让出一次任务队列（每帧让出一次 MessageChannel 的任务切换开销约 10ms，
          // 会把 1235 帧的离线步进从 6 秒拖到 17 秒）；用户一旦有输入，下一帧立即切回逐帧让出的活跃节拍
          idleWork += cost;
          if (idleWork >= 8) { idleWork = 0; await yieldTask(); }
          return;
        }
        idleWork = 0;
        var period = Math.min(120, Math.max(1000 / 60, cost / 0.45));
        var guard = performance.now() + 450;
        for (var i = 0; i < 8; i++) {
          await nextFrame(70);
          if (pageHidden()) break;
          if (performance.now() - stepStart >= period - 1) break;
          if (performance.now() > guard) break;
        }
      }
    };
  }
  function realNow() { return (window.__sgsRealDateNow || Date.now)(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function errText(e) { return (e && e.message) ? e.message : String(e); }
  function decodeUtf8(u8) { try { return new TextDecoder('utf-8').decode(u8); } catch (e) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return s; } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return pad2(m) + ':' + pad2(s);
  }
  function fmtSize(bytes) {
    if (bytes >= 1000000000) return (bytes / 1000000000).toFixed(2) + ' GB';
    if (bytes >= 1000000) return (bytes / 1000000).toFixed(1) + ' MB';
    return Math.max(1, Math.round(bytes / 1000)) + ' KB';
  }
  function safeName(s) { return String(s || '').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60); }
  async function waitFor(fn, timeoutMs, errMsg, step) {
    var t0 = performance.now();
    while (performance.now() - t0 < timeoutMs) {
      var v = false;
      try { v = fn(); } catch (e) { v = false; }
      if (v) return v;
      await waitTick(step || 100);
    }
    throw new Error(errMsg || '等待超时');
  }

  // ================================================================ 页面对象访问
  function sgs() { try { return (typeof window.Sgs === 'function') ? window.Sgs : null; } catch (e) { return null; } }
  // v1.5：管理器实例的兜底回收。installHooks 靠 setInterval 轮询安装（隐藏标签页定时器会被浏览器节流，可能晚于官方注册），
  // 一旦错过 GameReplayManager 在 LoginScene 构造时的注册，__SGS_RM2__ 就缺项。官方所有协议监听都登记在 WBMgr 实例的
  // _events 表里（Laya.EventDispatcher.on 存入 Handler{caller, method}，单条为对象、多条为数组），按 caller 形状即可回收：
  //   caller 含 reqGetVideoData / onRespGetVideoData → 官方 GameReplayManager 单例；
  //   caller 含 ReqGetNewGameRecord + GetRecordDataByUserID → 官方 ZhanJiManager 单例。
  // WBMgr 实例优先取 __SGS_WB__，缺失时走官方访问器 zj.proxy（ManagerBase.get proxy 即 WBMgr.GetInstance()）。
  function recoverMgrsFromNet() {
    try {
      var wb = window.__SGS_WB__ || null;
      if (!wb) {
        var z0 = window.__SGS_ZJ__ || null;
        if (z0) { try { wb = z0.proxy || null; } catch (e0) { wb = null; } }
        if (wb) window.__SGS_WB__ = wb;
      }
      if (!wb) return;
      var ev = wb._events;
      if (!ev || typeof ev !== 'object') return;
      var keys = Object.keys(ev);
      for (var i = 0; i < keys.length; i++) {
        var h = null;
        try { h = ev[keys[i]]; } catch (eK) { continue; }
        if (!h || typeof h !== 'object') continue;
        var list = Array.isArray(h) ? h : [h];
        for (var j = 0; j < list.length; j++) {
          var one = list[j];
          if (!one || typeof one !== 'object') continue;
          var c = one.caller;
          if (!c || typeof c !== 'object') continue;
          try {
            if (!window.__SGS_RM2__ && (typeof c.reqGetVideoData === 'function' || typeof c.onRespGetVideoData === 'function')) window.__SGS_RM2__ = c;
          } catch (e1) { /* ignore */ }
          try {
            if (!window.__SGS_ZJ__ && typeof c.ReqGetNewGameRecord === 'function' && typeof c.GetRecordDataByUserID === 'function') window.__SGS_ZJ__ = c;
          } catch (e2) { /* ignore */ }
        }
      }
    } catch (e) { /* ignore */ }
  }
  function rmMgr() {
    try {
      var r = window.__SGS_MP4_RM__ || window.__SGS_RM2__ || null;
      if (r) return r;
      recoverMgrsFromNet();
      return window.__SGS_MP4_RM__ || window.__SGS_RM2__ || null;
    } catch (e) { return null; }
  }
  function zjMgr() {
    try {
      var z = window.__SGS_ZJ__ || null;
      if (z) return z;
      recoverMgrsFromNet();
      return window.__SGS_ZJ__ || null;
    } catch (e) { return null; }
  }
  function wbMgr() {
    try {
      var w = window.__SGS_WB__ || null;
      if (w) return w;
      var z = zjMgr();
      if (z) { try { w = z.proxy || null; } catch (e0) { w = null; } if (w) window.__SGS_WB__ = w; }
      return w;
    } catch (e) { return null; }
  }
  // 游戏运行时的 GeneralConfiger 实例（由 installHooks 在 EventDispatcher.prototype.on 处捕获）：
  // 其 GetGeneralByID(id).GeneralFullNameText 就是官方全名（NamePrefix.join('') + GeneralName），
  // 与线上配置同步，后续新增/改名武将无需更新插件即可正确显示。
  function gcMgr() { try { return window.__SGS_GC__ || null; } catch (e) { return null; } }
  function generalNameOf(gid) {
    var key = String(gid == null ? '' : gid);
    if (!key || key === '0' || key === 'undefined' || key === 'null') return '未知武将';
    try {
      var gc = gcMgr();
      if (gc && typeof gc.GetGeneralByID === 'function') {
        var vo = gc.GetGeneralByID(Number(gid));
        if (vo) {
          var raw = String(vo.generalName || vo.general_name || '').trim();
          var full = String(vo.GeneralFullNameText || '').trim();
          // 仅当基础名为实质内容时采用（排除只由前缀拼出的残缺名，如「界」「谋」「SP」）
          if (raw && full) return full;
        }
      }
    } catch (e) { /* ignore */ }
    var sn = (DATA.generals || {})[key];
    if (sn) return sn;
    return '未知武将';
  }
  // 官方武将头像（联网实时读取，不落本地存储）：与游戏内一致
  //   res/assets/runtime/general/head/<Resource>.png
  // Resource 取自本局使用的皮肤（characterSkins[0] → GeneralSkinInfoConfig.Resource），
  // 没有皮肤信息时退回该武将经典形象的 Resource（data.js 的 genHead）。
  function resBase() {
    try {
      var p = location.pathname || '';
      var i = p.toLowerCase().indexOf('/pc/');
      if (i >= 0) return location.origin + p.slice(0, i + 4);
      return location.origin + '/10/pc/';
    } catch (e) { return 'https://web.sanguosha.com/10/pc/'; }
  }
  // 头像资源文件名候选：与官方战绩条目一致（GeneralID → SkinResource，GeneralSkinID → 皮肤 Resource）。
  // 先取该条战绩实际使用的皮肤资源；皮肤缺省（characterSkins 为 0）或皮肤资源不可用时，回退到
  // 官方经典形象头像（GenHead，来自 GeneralSkinInfoConfig 中 SkinGradeType=1 的皮肤 Resource）。
  function headResList(vm) {
    var raw = vm.raw || {};
    var gid = String(vm.generalId != null ? vm.generalId : (raw.usingCharacters && raw.usingCharacters[0]) || '');
    var skins = raw.characterSkins || [];
    var out = [];
    function addRes(r) {
      var s = (r == null) ? '' : String(r);
      if (!s || s === '0' || s === 'undefined') return;
      if (out.indexOf(s) < 0) out.push(s);
    }
    var sid = skins.length ? String(skins[0] == null ? '' : skins[0]) : '';
    if (sid && sid !== '0') {
      addRes((DATA.skinRes || {})[sid]);
      if (sid === String(Number(sid))) addRes(sid);
    }
    // 体验/测试武将（如 星太史慈·体验 53004）：专用头像资源可能未上线，回退到同名正式武将的经典形象头像
    addRes((DATA.genTestHead || {})[gid]);
    addRes((DATA.genHead || {})[gid]);
    return out;
  }
  function headUrlsOf(vm) {
    try {
      var list = headResList(vm), out = [], base = resBase() + 'res/assets/runtime/general/head/';
      for (var i = 0; i < list.length; i++) out.push(base + encodeURIComponent(list[i]) + '.png');
      return out;
    } catch (e) { return []; }
  }
  function headUrlOf(vm) {
    var u = headUrlsOf(vm);
    return u.length ? u[0] : '';
  }
  function headFallbackUrlOf(vm) {
    var u = headUrlsOf(vm);
    return u.length > 1 ? u.slice(1).join('|') : '';
  }

  function pickCanvas() {
    var c = document.getElementById('layaCanvas');
    if (c && c.width >= 640 && c.height >= 360) return c;
    var best = null, bestArea = 0;
    var list = document.querySelectorAll('canvas');
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (!x.isConnected || x.width < 640 || x.height < 360) continue;
      var cs = window.getComputedStyle(x);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      var area = x.width * x.height;
      if (area > bestArea) { best = x; bestArea = area; }
    }
    return best;
  }

  function gameReady() {
    var S = sgs();
    if (!S || typeof S.PlayLocalRecord !== 'function') return false;
    if (!S.preloaded || !S.parseConfiged) return false;
    return !!pickCanvas();
  }

  // v1.4：当前窗口“我的账号 uid”。多账号共用同一浏览器配置时，localStorage 会同时保留多个 <uid>lastLoginTime 键，
  // 按键枚举取第一个会让所有窗口都读到同一个账号；这里优先向当前窗口官方代码取其内存中的 UserData.Self.ClientId：
  // 官方 ZhanJiManager.GetIsRecordKeepedByGameID 固定以 UserData.Self.ClientId 调用 userRecordData.getNumberKey，
  // 临时包住该实例方法调用一次只读接口，取官方自己传入的值后立即还原（不改任何战绩状态）。
  function selfUidFromGame() {
    try {
      var zj = zjMgr();
      if (!zj || typeof zj.GetIsRecordKeepedByGameID !== 'function') return 0;
      var store = zj.userRecordData;
      if (!store || typeof store.getNumberKey !== 'function') return 0;
      var orig = store.getNumberKey, got = 0;
      store.getNumberKey = function (k) {
        var n = Number(k) || 0;
        if (n > 0 && !got) got = n;
        return orig.apply(this, arguments);
      };
      try { zj.GetIsRecordKeepedByGameID(-1); } catch (eCall) { /* ignore */ } finally { store.getNumberKey = orig; }
      return got;
    } catch (e) { return 0; }
  }
  function userId() {
    var live = selfUidFromGame();
    if (live > 0) return live;
    try {
      var keys = Object.keys(localStorage);
      var k = keys.filter(function (x) { return /lastLoginTime$/.test(x); })[0];
      if (k) { var n = Number(k.replace(/\D/g, '')); if (n > 0) return n; }
      for (var i = 0; i < keys.length; i++) {
        var m = /^(\d{12,})/.exec(keys[i]);
        if (m) return Number(m[1]);
      }
    } catch (e) { /* ignore */ }
    return 0;
  }

  function snapshotKids() {
    try {
      var st = window.Laya.stage; var a = [];
      for (var i = 0; i < st.numChildren; i++) a.push(st.getChildAt(i));
      return a;
    } catch (e) { return null; }
  }
  function kidsEqual(a, b) {
    if (!a || !b || a.length === 0 || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  // 场景签名：stage 各子节点的构造函数名拼接。回到大厅后对象会重建，不能用引用比较。
  function sceneSigOf(k) {
    if (!k) return '';
    try {
      var s = [];
      for (var i = 0; i < k.length; i++) s.push((k[i] && k[i].constructor && k[i].constructor.name) || '?');
      return s.join('|');
    } catch (e) { return ''; }
  }
  function snapshotSig() { return sceneSigOf(snapshotKids()); }
  // SceneLayer 下当前场景的构造函数名（大厅 / 模式大厅 / TableGameScene 等）
  function sceneLayerName() {
    var k = snapshotKids() || [];
    for (var i = 0; i < k.length; i++) {
      var c = k[i];
      var nm = (c && c.constructor && c.constructor.name) || '';
      if (nm === 'SceneLayer' || nm === 'WindowLayer') {
        try {
          for (var j = 0; j < (c.numChildren || 0); j++) {
            var x = c.getChildAt(j);
            var cn = (x && x.constructor && x.constructor.name) || '';
            if (cn === 'TableGameScene') return cn;
          }
        } catch (e) { /* ignore */ }
      }
    }
    return '';
  }
  function inTableScene() { return sceneLayerName() === 'TableGameScene'; }
  // SceneLayer 当前挂载的类名（YJModeScene / HallScene / ModeScene / TableGameScene 等）
  function currentSceneName() {
    var k = snapshotKids() || [];
    for (var i = 0; i < k.length; i++) {
      var c = k[i];
      var nm = (c && c.constructor && c.constructor.name) || '';
      if (nm === 'SceneLayer' || nm === 'WindowLayer') {
        try {
          for (var j = 0; j < (c.numChildren || 0); j++) {
            var x = c.getChildAt(j);
            var cn = (x && x.constructor && x.constructor.name) || '';
            if (cn) return cn;
          }
        } catch (e) { /* ignore */ }
      }
    }
    return '';
  }
  // 画面缩略指纹（16×9 灰度均值差）：用于剔除重复导出时开局残留的上一局结尾画面
  var thumbCv = null, thumbCtx = null;
  function thumbOf(cv) {
    if (!thumbCv) {
      thumbCv = document.createElement('canvas'); thumbCv.width = 16; thumbCv.height = 9;
      thumbCtx = thumbCv.getContext('2d', { willReadFrequently: true });
    }
    thumbCtx.drawImage(cv, 0, 0, 16, 9);
    return thumbCtx.getImageData(0, 0, 16, 9).data;
  }
  function thumbDiff(a, b) {
    if (!a || !b) return 999;
    var n = Math.min(a.length, b.length), s = 0;
    for (var i = 0; i < n; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    return s / Math.max(1, n / 4) / 3;
  }

  // 在 stage 节点树里寻找对局场景对象（带 confirmQuitReplay 方法，内部会调 GameContext.LeaveGameScene）
  function findSceneExit() {
    var seen = 0;
    function visit(node, depth) {
      if (!node || depth > 16) return null;
      seen++;
      if (seen > 20000) return null;
      try {
        if (typeof node.confirmQuitReplay === 'function') return node;
        var n = node.numChildren || 0;
        for (var i = 0; i < n; i++) {
          var r = visit(node.getChildAt(i), depth + 1);
          if (r) return r;
        }
      } catch (e) { /* ignore */ }
      return null;
    }
    var k = snapshotKids() || [];
    for (var i = 0; i < k.length; i++) {
      var r = visit(k[i], 0);
      if (r) return r;
    }
    return null;
  }

  function inLobby() {
    var rm = null;
    try { rm = rmMgr(); } catch (e) { /* ignore */ }
    if (rm && (rm.replayStatus === 1 || rm.isReplaying)) return false;
    // 优先按 SceneLayer 当前场景判定：回到大厅后 stage 会多出 BackgroundLayer 等节点，签名不再稳定
    var cur = currentSceneName();
    if (cur) {
      if (cur === 'TableGameScene' || cur === 'TavernChessGameScene') return false;
      return true;
    }
    var sig = snapshotSig();
    if (state.matchSig && sig === state.matchSig) return false;
    if (state.lobbySig && sig === state.lobbySig) return true;
    if (state.idleSig && sig === state.idleSig) return true;
    // 兜底：没有对局场景的退出入口、回放也未在播放，视作已回到大厅
    try {
      if (!rm || rm.replayStatus === 0) {
        if (!findSceneExit()) return true;
      }
    } catch (e2) { /* ignore */ }
    return false;
  }
  function leaveGame() {
    try {
      var ex = findSceneExit();
      if (ex) {
        state.leaveInfo = { by: 'confirmQuitReplay', cls: (ex.constructor && ex.constructor.name) || '?' };
        ex.confirmQuitReplay();
        return true;
      }
    } catch (e) { state.leaveInfo = { err: errText(e) }; }
    try { var r = rmMgr(); if (r && r.ClearReplay) r.ClearReplay(); } catch (e2) { /* ignore */ }
    state.leaveInfo = state.leaveInfo || { by: 'clearReplayOnly' };
    return false;
  }
  async function waitLobby(timeoutMs) {
    try {
      await waitFor(function () { return inLobby(); }, timeoutMs || 9000, 'lobby', 150);
      return true;
    } catch (e) { return false; }
  }

  // ================================================================ 挂钩安装（document_start）
  // 1) Laya.Timer.prototype.loop 的调用者里带 replayStatus 的对象 = GameReplayManager；
  // 2) Laya.EventDispatcher.prototype.on 的 caller 里识别 ZhanJiManager / GameReplayManager / WBMgr；
  // 3) Laya.SoundManager.playSound 包装，回放步进期间把声音事件记入 audioRec。
  var audioRec = { active: false, vt0: 0, events: [], seq: 0, busy: false };

  function installSoundHook() {
    if (window.__SGS_SND_HOOK__) return true;
    var L = window.Laya;
    var SM = L && L.SoundManager;
    if (!SM || typeof SM.playSound !== 'function') return false;
    var orig = SM.playSound;
    SM.playSound = function (url, loops, complete, soundClass, offset) {
      var rec = audioRec;
      var tracking = rec.active && !rec.busy;
      var ch = null;
      try {
        ch = orig.apply(this, arguments);
      } finally {
        // 注意：后台渲染运行在隐藏 iframe 内，静音只作用于 iframe 的那一份 Laya.SoundManager；
        // 主页面必须保持原有声音，不能在这里把主页面的播放通道音量清零（v3.2.2 曾因此让用户游戏页失声）。
        if (tracking) {
          rec.busy = true;
          try {
            var abs = (ch && ch.url) ? ch.url : String(url);
            var vol = (ch && typeof ch.volume === 'number') ? ch.volume : 1;
            var lp = (typeof loops === 'number') ? loops : 1;
            if (abs && abs !== 'undefined') {
              rec.events.push({ kind: 'play', t: Math.max(0, window.__vt - rec.vt0), url: abs, vol: clamp(vol, 0, 1.5), loops: lp });
              if (ch && typeof ch.stop === 'function' && !ch.__sgsStopHooked) {
                ch.__sgsStopHooked = true;
                try { Object.defineProperty(ch, '__sgsStopHooked', { value: true, writable: false, configurable: true, enumerable: false }); } catch (e2) { /* ignore */ }
                var oStop = ch.stop;
                var chUrl = abs;
                ch.stop = function () {
                  if (audioRec.active) {
                    audioRec.events.push({ kind: 'stop', t: Math.max(0, window.__vt - audioRec.vt0), url: chUrl });
                  }
                  return oStop.apply(ch, arguments);
                };
              }
            }
          } catch (e) { /* ignore */ }
          rec.busy = false;
        }
      }
      return ch;
    };
    window.__SGS_SND_HOOK__ = true;
    return true;
  }

  (function installHooks() {
    if (window.__SGS_MP4_RM_HOOK__) return;
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var L = window.Laya;
      var TP = L && L.Timer && L.Timer.prototype;
      var ED = L && L.EventDispatcher && L.EventDispatcher.prototype;
      var ok = true;
      if (!TP || typeof TP.loop !== 'function') ok = false;
      if (!ED || typeof ED.on !== 'function') ok = false;
      if (!ok) {
        if (tries > 9000) clearInterval(timer);
        return;
      }
      try {
        var origLoop = TP.loop;
        TP.loop = function (delay, caller, method) {
          try {
            if (caller && typeof caller.replayStatus === 'number' &&
                typeof caller.onTimer === 'function' && typeof caller.StartReplay === 'function') {
              window.__SGS_MP4_RM__ = caller;
            }
          } catch (e) { /* ignore */ }
          return origLoop.apply(this, arguments);
        };
        var origOn = ED.on;
        ED.on = function (type, caller, listener, args) {
          try {
            if (caller && typeof caller === 'object') {
              if (typeof caller.ReqGetNewGameRecord === 'function' && typeof caller.GetRecordDataByUserID === 'function') {
                window.__SGS_ZJ__ = caller;
              }
              if (typeof caller.reqGetVideoData === 'function' || typeof caller.onRespGetVideoData === 'function') {
                window.__SGS_RM2__ = caller;
              }
            }
            if (this && typeof this.SendProto === 'function' && typeof this.GetArrayBufferByPbObj === 'function') {
              window.__SGS_WB__ = this;
            }
            if (this && typeof this === 'object' && this.configName === 'GameGeneralConfig_json' && typeof this.GetGeneralByID === 'function') {
              window.__SGS_GC__ = this;
            }
          } catch (e) { /* ignore */ }
          return origOn.apply(this, arguments);
        };
        window.__SGS_MP4_RM_HOOK__ = true;
      } catch (e) { /* ignore */ }
      if (installSoundHook()) clearInterval(timer);
      else if (tries > 9000) clearInterval(timer);
    }, 10);
  })();

  // ================================================================ .sgs 文件头解析
  // 字段顺序与网页版 ReplayHeadInfo.Read 一致（小端）：
  // mark(u32) isEncrypt(u8) startStamp(u32) gameId(u32) version(UTF16) author(UTF16)
  // vipLevel(u32) serverId(u32) modeId(u32) startRecordStamp(u32) isView(u8) isMatch(u8)
  // clientType(u32) mvpSeatID(u32) reserved(u32) tableInfoLen(u32) tableInfo[...]
  // 若 clientType 为 SERVER(2)/HIGH_LIGHT(3)：keyFrameStr(UTF32) totalTime(u32) highLightStr(UTF32)
  function parseHead(buf) {
    if (!buf || buf.byteLength < 64) throw new Error('文件过小，不是有效的 .sgs 录像');
    var dv = new DataView(buf), p = 0;
    function u32() { var v = dv.getUint32(p, true); p += 4; return v; }
    function u8() { return dv.getUint8(p++); }
    function utf16() { var n = dv.getUint16(p, true); p += 2; var s = decodeUtf8(new Uint8Array(buf, p, n)); p += n; return s; }
    function utf32() { var n = dv.getUint32(p, true); p += 4; var s = decodeUtf8(new Uint8Array(buf, p, n)); p += n; return s; }

    var mark = u32();
    if (mark !== MAGIC) throw new Error('不是有效的 .sgs 录像（缺少 sgsz 文件头）');
    var info = {};
    info.isEncrypt = u8();
    info.startStamp = u32();
    info.gameId = u32();
    info.version = utf16();
    info.author = utf16();
    info.vipLevel = u32();
    info.serverId = u32();
    info.modeId = u32();
    info.startRecordStamp = u32();
    info.isView = u8();
    info.isMatch = u8();
    info.clientType = u32();
    info.mvpSeatID = u32();
    u32();                                  // 保留字段
    var tbLen = u32();
    info.tableOffset = p;
    info.tableLen = tbLen;
    p += tbLen;                             // gamedef.ReplayTableInfo
    info.totalTime = 0;
    info.keyframes = [];
    if (info.clientType === 2 || info.clientType === 3) {
      var ks = utf32();
      info.keyframes = ks.split(';').filter(Boolean).map(function (x) {
        var a = x.split('|');
        return { offset: Number(a[0]) || 0, time: Number(a[1]) || 0 };
      });
      info.totalTime = u32();
      info.highlights = utf32();
    }
    info.recordOffset = p;                   // 记录区起点：后续逐条记录为 startTime(u32) tag(u32) pid(u32) len(u32) + msg
    return info;
  }

  // v1.2：录像头没有 totalTime（clientType 为 PC/MOBILE 等本地录制）时，扫描记录区取最后一条记录的 startTime。
  // 记录格式 startTime(u32) tag(u32) pid(u32) len(u32) + msg；MOBILE(1) 的 startTime 为毫秒，其余按秒处理
  // （与 GameReplayManager.checkAndPlayNext 的换算一致）。
  function scanReplayTotalMs(buf, head) {
    try {
      if (!buf || !head || typeof head.recordOffset !== 'number' || head.isEncrypt) return 0;
      var dv = new DataView(buf), p = head.recordOffset, last = 0, n = 0, L = buf.byteLength;
      while (p + 16 <= L) {
        var st = dv.getUint32(p, true), ln = dv.getUint32(p + 12, true);
        p += 16;
        if (ln > L - p) break;
        p += ln; last = st; n++;
      }
      if (!n || !(last > 0)) return 0;
      var ct = Number(head.clientType) || 0;
      return Math.max(0, (ct === 1 || last > 100000) ? last : last * 1000);
    } catch (eScanT) { return 0; }
  }
  function replayTotalMs(head, buf) {
    var ms = Math.max(0, (Number(head && head.totalTime) || 0) * 1000);
    return ms > 0 ? ms : scanReplayTotalMs(buf, head);
  }

  // 解码 tableInfo 的座位表：返回 { seats:[{seatId,userId,nickname,isRobot}], modeId }
  function decodeTableInfo(buf, head) {
    try {
      var wb = wbMgr();
      if (!wb || !wb.root || typeof wb.root.lookupType !== 'function') return null;
      var T = wb.root.lookupType('gamedef.ReplayTableInfo');
      var msg = T.decode(new Uint8Array(buf, head.tableOffset, head.tableLen));
      var list = msg.seatInfo || [];
      var seats = [];
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        seats.push({
          seatId: (typeof s.seatId === 'number') ? s.seatId : 0,
          userId: String(s.userId || ''),
          nickname: s.nickname || '',
          isRobot: !!s.isRobot
        });
      }
      return { seats: seats, modeId: msg.modeId || 0 };
    } catch (e) { return null; }
  }

  // ================================================================ 战绩列表
  async function fetchRecords() {
    var zj = zjMgr();
    if (!zj) throw new Error('战绩模块尚未就绪');
    var uid = userId();
    if (!uid) throw new Error('无法识别登录账号');
    var prev = null;
    try { prev = zj.GetRecordDataByUserID(uid); } catch (e) { prev = null; }
    try { zj.ReqGetNewGameRecord(uid); } catch (e) { throw new Error('请求战绩失败：' + errText(e)); }
    var data = null;
    var t0 = performance.now();
    while (performance.now() - t0 < 8000) {
      await sleep(200);
      var d = null;
      try { d = zj.GetRecordDataByUserID(uid); } catch (e2) { d = null; }
      if (d && d !== prev) { data = d; break; }
      if (d && !prev) { data = d; break; }
    }
    if (!data) {
      try { data = zj.GetRecordDataByUserID(uid); } catch (e3) { data = null; }
    }
    if (!data) throw new Error('未获取到战绩数据');
    // 服务端返回顺序不固定：按开局时间倒序（新 → 旧），同一时间戳再按 gameID 稳定排序
    function sortList(arr) {
      var list = (arr || []).slice();
      list.sort(function (a, b) {
        var ta = Number(a && a.gameStartTime) || 0, tb = Number(b && b.gameStartTime) || 0;
        if (tb !== ta) return tb - ta;
        var ga = String((a && a.gameID) || ''), gb = String((b && b.gameID) || '');
        return ga < gb ? -1 : (ga > gb ? 1 : 0);
      });
      return list;
    }
    // saveRecordList = 最近 30 局战绩；keepRecordList = 用户在游戏内收藏的对局（可能不在最近 30 局内）
    return {
      recent: sortList(data.saveRecordList),
      keep: sortList(data.keepRecordList)
    };
  }

  // 拉取指定战绩的录像字节：reqGetVideoData(gameID, playerId) → downLoadComplete(resp) → fetch(filename)
  function fetchReplayBytes(gameID, playerId) {
    return new Promise(function (resolve, reject) {
      var r = rmMgr();
      if (!r || typeof r.reqGetVideoData !== 'function') return reject(new Error('回放模块尚未就绪'));
      var done = false;
      var hadDC = Object.prototype.hasOwnProperty.call(r, 'downLoadComplete');
      var hadDCS = Object.prototype.hasOwnProperty.call(r, 'downLoadCompleteSave');
      var prevDC = r.downLoadComplete, prevDCS = r.downLoadCompleteSave;
      var timer = setTimeout(function () { finish(new Error('获取录像地址超时')); }, 20000);
      function restore() {
        try {
          if (hadDC) r.downLoadComplete = prevDC; else delete r.downLoadComplete;
          if (hadDCS) r.downLoadCompleteSave = prevDCS; else delete r.downLoadCompleteSave;
        } catch (e) { /* ignore */ }
      }
      function finish(err, buf) {
        if (done) return; done = true;
        clearTimeout(timer); restore();
        if (err) reject(err); else resolve(buf);
      }
      function handle(resp) {
        if (done) return;
        try {
          if (!resp || resp.code !== 0 || !resp.data || !resp.data.filename) {
            return finish(new Error((resp && resp.msg) || '获取录像地址失败'));
          }
          var url = resp.data.filename;
          fetch(url).then(function (res) {
            if (!res.ok) throw new Error('下载录像失败 HTTP ' + res.status);
            return res.arrayBuffer();
          }).then(function (ab) { finish(null, ab); }).catch(function (e) { finish(e); });
        } catch (e) { finish(e); }
      }
      r.downLoadComplete = handle;
      r.downLoadCompleteSave = handle;
      try { r.reqGetVideoData(gameID, playerId); } catch (e) { finish(e); }
    });
  }

  // ================================================================ 战绩视图模型（官方叫法）
  function words() { return DATA.words || {}; }
  function rules() { return DATA.rules || {}; }
  function ruleHas(arr, rule) { return (arr || []).indexOf(rule) >= 0; }

  // 与官方战绩页 getModeResultStr / 身份文案一致（main.min.js）：
  // 斗地主类（RUTFightLandlord 等）里 figure == PlayerSeatFigure.ZhongChen(2) 表示地主，其余为农民
  // （官方代码：result==WIN ? (figure==ZhongChen ? ZHANJI_TIP17「地主胜利」 : ZHANJI_TIP18「农民胜利」)）。
  // RuleType 数值与官方 main.min.js 的 RuleType 枚举一致（不是自定义分组）。
  // 官方 getModeResultStr / GetFigureNamebyRule / MSFIgureType.GetHappyFigureBySeatIndex 的分支：
  //   身份类(RUTShenFenGuiZe=1, RUTShenFenPeak=36, RUTShenFenGeneralTest=58, RUTVideoShenFen=66, RUTShenFenPractice=73)：
  //     figure 1/2/3/4 → 主公/忠臣/反贼/内奸；结果文案 = 身份 + 胜利/失败
  //   斗地主类(RUTFightLandlord=45, RUTSCLFightLord=50, RUTFightLordGeneralTest=60, RUTSCLTeamFightLord=65, RUTVideoFightLandlord=67)：
  //     figure == PlayerSeatFigure.ZhongChen(2) → 地主，其余 → 农民；结果 = 地主/农民 + 胜利/失败
  //   欢乐 2v2 类(RUTHappy=5, RUTHappyPeak=37, RUTHappyGeneralTest=59, RUTVideo2v2=68, RUTHappyPractice=72, RUTSCL2v2=23 等)：
  //     figure 是座位号(FixedViewId 1~4)：1、4 → 先手，2、3 → 后手（官方 MSFIgureType.GetHappyFigureBySeatIndex）
  //   3v3(RUT3V3=3)：figure 1/2 → 暖方，3/4 → 冷方
  //   残局/活动(RUTHappyCanJu=74, RUTActivity=11)：结果文案 = 挑战成功/挑战失败
  var RULE_GROUPS = {
    identity: [1, 36, 58, 66, 73],
    landlord: [45, 50, 60, 65, 67],
    happy: [5, 37, 59, 68, 72, 23, 75, 78, 81, 85],
    team3v3: [3],
    challenge: [74, 11]
  };
  function inGroup(name, rule) { return (RULE_GROUPS[name] || []).indexOf(Number(rule)) >= 0; }
  function identityOf(rule, figure, seatInfo) {
    var W = words();
    figure = Number(figure) || 0;
    if (inGroup('identity', rule)) return W['fig' + figure] || '';
    if (inGroup('landlord', rule)) return figure === 2 ? W.landlord : W.farmer;
    if (inGroup('happy', rule)) {
      // 警惕：欢乐 2v2 的 raw.figure 是座位阵营 Figure（如 2/3 / 5/6），不是座次号！
      // 官方 MSFIgureType.GetHappyFigureBySeatIndex(e) 的入参是 FixedViewId（1~4，1/4 先手，2/3 后手），
      // 必须使用回放引擎校准出的 FixedViewId，否则会把先手 1/4 号位误判成后手。
      var fv = (seatInfo && Number(seatInfo.fixedViewId)) || 0;
      var cnt = (seatInfo && Number(seatInfo.seatCount)) || 0;
      if (fv > 0 && (!cnt || cnt === 4)) {
        if (fv === 1 || fv === 4) return W.happyXian || '先手';
        if (fv === 2 || fv === 3) return W.happyHou || '后手';
      }
      return '';
    }
    if (inGroup('team3v3', rule)) {
      if (figure === 1 || figure === 2) return W.warm || '暖方';
      if (figure === 3 || figure === 4) return W.cool || '冷方';
      return '';
    }
    return '';
  }
  function resultOf(rule, figure, res) {
    var W = words();
    if (res !== 1 && res !== 2) return W.tie || '平局';
    var win = res === 1;
    if (inGroup('landlord', rule)) {
      var isLandlord = Number(figure) === 2;
      return win ? (isLandlord ? W.zhTip17 : W.zhTip18) : (isLandlord ? W.zhTip19 : W.zhTip20);
    }
    if (inGroup('identity', rule)) {
      var nm = W['fig' + (Number(figure) || 0)] || '';
      return nm + (win ? W.win : W.lose);
    }
    if (inGroup('challenge', rule)) {
      return win ? (W.zhTip23 || '挑战成功') : (W.zhTip24 || '挑战失败');
    }
    return win ? (W.win || '胜利') : (W.lose || '失败');
  }
  function buildVM(r) {
    var modeId = r.modeID;
    var mode = (DATA.modes || {})[String(modeId)] || { n: '模式 ' + modeId, r: 0 };
    var rule = mode.r || 0;
    var chars = r.usingCharacters || [];
    var gid = chars.length ? chars[0] : 0;
    var gname = generalNameOf(gid);
    var d = new Date((Number(r.gameStartTime) || 0) * 1000);
    var timeText = pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var fullTime = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var identity = inGroup('happy', rule) ? '' : identityOf(rule, r.figure, null);   // 欢乐 2v2 的先后手必须等回放座次校准后再填
    var result = resultOf(rule, r.figure, r.gameResult);
    return {
      raw: r, gameID: String(r.gameID || ''), modeId: modeId, rule: rule, modeName: mode.n || '',
      generalId: gid, generalName: gname, timeText: timeText, fullTime: fullTime,
      identity: identity, result: result, resultCode: r.gameResult, figure: r.figure,
      seatLabel: '', totalTime: 0
    };
  }

  // ================================================================ 状态管理 & 面板渲染
  var dom = {};

  function $(id) { return document.getElementById(id); }
  function setStatus(text, tone) {
    if (!dom.status) return;
    dom.status.textContent = text;
    dom.dot.setAttribute('data-tone', tone || 'idle');
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // 结果区固定高度占位：成功/失败/占位三种状态只换内容，不改变面板高度；显示后重新按边锚点夹取，避免贴底时被撑出视口
  function setResultIdle(text) {
    if (!dom.result) return;
    dom.result.hidden = false;
    dom.result.className = 'sgs-result idle';
    dom.result.textContent = text || '导出完成后在此显示结果';
  }
  function setResultMessage(ok, text) {
    if (!dom.result) return;
    dom.result.hidden = false;
    dom.result.className = 'sgs-result ' + (ok ? 'ok' : 'err');
    dom.result.textContent = text;
    if (dom.relayout) { try { dom.relayout(); } catch (eRl) {} }
  }

  function selectedVM() {
    for (var i = 0; i < ui.records.length; i++) if (ui.records[i].gameID === ui.selectedId) return ui.records[i];
    return null;
  }
  function totalRecordCount() {
    return ui.recordsByTab.recent.length + ui.recordsByTab.keep.length;
  }
  function syncTabUI() {
    var rn = ui.recordsByTab.recent.length, kn = ui.recordsByTab.keep.length;
    if (dom.tabRecentN) dom.tabRecentN.textContent = ui.loading ? '…' : String(rn);
    if (dom.tabKeepN) dom.tabKeepN.textContent = ui.loading ? '…' : String(kn);
    var tabs = document.querySelectorAll('#sgs-mp4-tabs button[data-tab]');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === ui.tab;
      tabs[i].classList.toggle('on', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }
  function setTab(tab, persist) {
    if (tab !== 'keep') tab = 'recent';
    if (state.busy || ui.loading || ui.selBusy || ui.tab === tab) return;
    ui.tab = tab;
    ui.records = ui.recordsByTab[tab] || [];
    ui.selectedId = null;
    ui.selInfo = null;
    ui.selBuf = null;
    setResultIdle('导出完成后在此显示结果');
    if (persist !== false) saveUiPref();
    renderList();
    updateControls();
    updateEstimate();
  }

  function estimateInfo() {
    var vm = selectedVM();
    var q = QUALITY[ui.quality] || QUALITY.high;
    var speed = ui.speed || 1;
    var totalSec = 0;
    if (vm && vm.totalTime > 0) totalSec = vm.totalTime;
    var outSec = totalSec > 0 ? Math.max(1, (totalSec + 1.8) / speed) : 0;
    var vBps = q.mbps * 1000000 * EST_FACTOR;
    var aBps = ui.audio ? (Number(ui.audioKbps) || DEFAULT_AUDIO_KBPS) * 1000 : 0;
    var bytes = outSec > 0 ? outSec * (vBps + aBps) / 8 : 0;
    return { outSec: outSec, bytes: bytes, known: totalSec > 0 };
  }

  function updateEstimate() {
    if (!dom.est) return;
    var vm = selectedVM();
    if (!vm) { dom.est.textContent = '选择一条战绩后显示预计大小'; return; }
    if (ui.selBusy) { dom.est.textContent = '正在读取录像信息…'; return; }
    var ei = estimateInfo();
    if (ei.known) dom.est.textContent = '预计 ' + fmtSize(ei.bytes) + ' · 时长 ' + fmtClock(ei.outSec);
    else dom.est.textContent = '读取录像后显示预计大小';
  }

  function renderList() {
    var box = dom.list;
    if (!box) return;
    syncTabUI();
    if (ui.loading) {
      box.innerHTML = '<div class="sgs-skel"></div><div class="sgs-skel"></div><div class="sgs-skel"></div><div class="sgs-skel"></div><div class="sgs-skel"></div><div class="sgs-skel"></div>';
      if (dom.count) dom.count.textContent = '读取中…';
      return;
    }
    if (ui.loadError) {
      box.innerHTML = '<div class="sgs-empty">' + esc(ui.loadError) + '</div>';
      if (dom.count) dom.count.textContent = '';
      return;
    }
    if (!ui.records.length) {
      var emptyText = ui.tab === 'keep'
        ? '暂无收藏对局<br>在游戏内战绩页收藏对局后点「刷新」'
        : '暂无可导出的战绩记录';
      box.innerHTML = '<div class="sgs-empty">' + emptyText + '</div>';
      if (dom.count) dom.count.textContent = '0 条';
      return;
    }
    if (dom.count) dom.count.textContent = ui.records.length + ' 条';
    var html = '';
    for (var i = 0; i < ui.records.length; i++) {
      var vm = ui.records[i];
      var sel = vm.gameID === ui.selectedId;
      var resCls = vm.resultCode === 1 ? 'win' : (vm.resultCode === 2 ? 'lose' : 'tie');
      var first = (vm.generalName || '?').slice(0, 1);
      var busy = sel && ui.selBusy;
      var hurl = headUrlOf(vm);
      var hfb = headFallbackUrlOf(vm);
      html += '<div class="sgs-rec' + (sel ? ' sel' : '') + '" data-gid="' + esc(vm.gameID) + '" role="button" tabindex="0" aria-pressed="' + (sel ? 'true' : 'false') + '">' +
        '<div class="sgs-rec-av ' + resCls + '">' +
          (hurl ? '<img class="sgs-rec-face" src="' + esc(hurl) + '"' + (hfb ? ' data-fallback="' + esc(hfb) + '"' : '') + ' alt="" loading="eager" decoding="async" referrerpolicy="no-referrer">' : '') +
          '<span class="sgs-rec-ch">' + esc(first) + '</span>' +
        '</div>' +
        '<div class="sgs-rec-main">' +
          '<div class="sgs-rec-line1"><span class="sgs-rec-name">' + esc(vm.generalName) + '</span><span class="sgs-rec-mode">' + esc(vm.modeName) + '</span></div>' +
          '<div class="sgs-rec-line2"><span class="sgs-rec-time">' + esc(vm.timeText) + '</span>' +
            (vm.seatLabel ? '<span class="sgs-badge sgs-badge-seat">' + esc(vm.seatLabel) + '</span>' : '') +
            (busy ? '<span class="sgs-badge sgs-badge-load">读取中…</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="sgs-rec-right">' +
          '<span class="sgs-rec-res ' + resCls + '">' + esc(vm.result) + '</span>' +
          (vm.identity ? '<span class="sgs-rec-id">' + esc(vm.identity) + '</span>' : '') +
        '</div>' +
      '</div>';
    }
    box.innerHTML = html;
    // 头像加载状态：成功则隐藏首字（真实头像完整覆盖，不再叠字）；失败先尝试经典头像兜底，再失败才露出首字
    function markFace(img, ok) {
      var av = img && img.parentNode;
      if (!av || !av.classList) return;
      if (ok) av.classList.add('has-face'); else av.classList.remove('has-face');
    }
    function bindFace(img) {
      function fail() {
        var fb = img.getAttribute('data-fallback') || '';
        if (fb) {
          var parts = fb.split('|');
          img.setAttribute('data-fallback', parts.slice(1).join('|'));
          img.src = parts[0];
          return;
        }
        markFace(img, false);
        try { img.remove(); } catch (e) { img.style.display = 'none'; }
      }
      img.addEventListener('load', function () {
        if (img.naturalWidth > 0) markFace(img, true); else fail();
      });
      img.addEventListener('error', fail);
      if (img.complete) {
        if (img.naturalWidth > 0) markFace(img, true);
        else if (img.getAttribute('src')) fail();
      }
    }
    var faces = box.querySelectorAll('.sgs-rec-face');
    for (var f = 0; f < faces.length; f++) bindFace(faces[f]);
    var nodes = box.querySelectorAll('.sgs-rec');
    for (var j = 0; j < nodes.length; j++) {
      (function (node) {
        var gid = node.getAttribute('data-gid');
        node.addEventListener('click', function () { onSelectRecord(gid); });
        node.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSelectRecord(gid); } });
      })(nodes[j]);
    }
  }

  function updateControls() {
    if (dom.exportBtn) dom.exportBtn.disabled = !(ui.selInfo && !state.busy && ui.ready);
    if (dom.refreshBtn) dom.refreshBtn.disabled = state.busy || ui.loading;
    if (dom.audioInput) dom.audioInput.checked = !!ui.audio;
    var qs = document.querySelectorAll('#sgs-mp4-quality button');
    for (var i = 0; i < qs.length; i++) qs[i].classList.toggle('on', qs[i].getAttribute('data-q') === ui.quality);
    var ss = document.querySelectorAll('#sgs-mp4-speed button');
    for (var j = 0; j < ss.length; j++) ss[j].classList.toggle('on', Number(ss[j].getAttribute('data-s')) === ui.speed);
    var rs = document.querySelectorAll('#sgs-mp4-render button');
    for (var k = 0; k < rs.length; k++) rs[k].classList.toggle('on', rs[k].getAttribute('data-rm') === ui.renderMode);
    var tabs = document.querySelectorAll('#sgs-mp4-tabs button[data-tab]');
    for (var t = 0; t < tabs.length; t++) {
      var on = tabs[t].getAttribute('data-tab') === ui.tab;
      tabs[t].classList.toggle('on', on);
      tabs[t].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[t].disabled = !!(state.busy || ui.loading || ui.selBusy);
    }
    var qNow = QUALITY[ui.quality] || QUALITY.high;
    var fpsBtns = document.querySelectorAll('#sgs-mp4-fps button');
    for (var fi = 0; fi < fpsBtns.length; fi++) {
      fpsBtns[fi].classList.toggle('on', Number(fpsBtns[fi].getAttribute('data-fps')) === normalizeFps(ui.fps));
    }
    var fmtNow = formatInfo(ui.format);
    var fbtns = document.querySelectorAll('#sgs-mp4-format button');
    for (var fbi = 0; fbi < fbtns.length; fbi++) {
      fbtns[fbi].classList.toggle('on', fbtns[fbi].getAttribute('data-format') === fmtNow.key);
      fbtns[fbi].disabled = !!state.busy;
    }
    var codecShown = ui.codecPref;
    if (codecShown === 'avc' && !fmtNow.canAvc) codecShown = 'auto';
    if (codecShown === 'vp9' && !fmtNow.canVp9) codecShown = 'auto';
    var codecBtns = document.querySelectorAll('#sgs-mp4-codec button');
    for (var ci = 0; ci < codecBtns.length; ci++) {
      var ck = codecBtns[ci].getAttribute('data-codec');
      var ckAllowed = (ck === 'auto') || (ck === 'avc' && fmtNow.canAvc) || (ck === 'vp9' && fmtNow.canVp9);
      codecBtns[ci].classList.toggle('on', ck === codecShown);
      codecBtns[ci].disabled = !ckAllowed;
    }
    if (dom.formatTip) dom.formatTip.textContent = fmtNow.tip;
    if (dom.exportBtn) dom.exportBtn.textContent = '导出 ' + fmtNow.label + ' 视频';
    var tailBtns = document.querySelectorAll('#sgs-mp4-tail button');
    for (var ti = 0; ti < tailBtns.length; ti++) {
      tailBtns[ti].classList.toggle('on', Number(tailBtns[ti].getAttribute('data-tail')) === Number(ui.tailSec));
    }
    var kbpsBtns = document.querySelectorAll('#sgs-mp4-akbps button');
    for (var ki = 0; ki < kbpsBtns.length; ki++) {
      kbpsBtns[ki].classList.toggle('on', Number(kbpsBtns[ki].getAttribute('data-akbps')) === Number(ui.audioKbps));
      kbpsBtns[ki].disabled = !ui.audio || !!state.busy;
    }
    if (dom.akbpsRow) dom.akbpsRow.classList.toggle('is-disabled', !ui.audio || !!state.busy);
    if (dom.summaryFlow) {
      dom.summaryFlow.textContent = (ui.renderMode === 'live' ? '当前窗口' : '后台渲染') + ' · ' + qNow.label +
        ' · ' + (ui.speed || 1) + '× · ' + normalizeFps(ui.fps) + ' FPS' + (ui.audio ? ' · 含声音' : ' · 静音');
    }
    if (dom.body) dom.body.classList.toggle('is-busy', !!state.busy);
  }

  function setProgress(pct, text) {
    state.progress = clamp(pct, 0, 100);
    state.progressDetail = text || '';
    var w = clamp(pct, 0, 100).toFixed(1) + '%';
    if (dom.progressFill) dom.progressFill.style.width = w;
    if (dom.progressText) dom.progressText.textContent = text || '';
    if (dom.maskPct) dom.maskPct.textContent = String(Math.round(clamp(pct, 0, 100)));
    if (dom.maskFill) dom.maskFill.style.width = w;
    if (dom.maskDetail) dom.maskDetail.textContent = text || '';
  }
  function showStageMask(info) {
    if (!dom.mask) return;
    try {
      var title = info ? [info.modeName, info.generalName, info.timeText].filter(Boolean).join(' · ') : '';
      if (dom.maskSub) dom.maskSub.textContent = title;
      if (dom.maskPhase) dom.maskPhase.textContent = '正在导出 ' + formatInfo(ui.format).label + ' 录像';
      if (dom.maskPct) dom.maskPct.textContent = '0';
      if (dom.maskFill) dom.maskFill.style.width = '0%';
      if (dom.maskDetail) dom.maskDetail.textContent = '准备中…';
      if (dom.maskNote) dom.maskNote.textContent = '导出完成后会自动开始下载，无需看着回放';
      if (dom.maskCancel) dom.maskCancel.disabled = false;
      dom.mask.classList.add('show');
    } catch (e) { /* ignore */ }
  }
  function hideStageMask() {
    if (dom.mask) dom.mask.classList.remove('show');
  }
  function showPhase(phase, text) {
    state.phase = phase;
    state.phaseText = text || '';
    var busy = phase === 'preparing' || phase === 'rendering' || phase === 'mixing' || phase === 'muxing';
    if (dom.exportBtn) dom.exportBtn.hidden = busy;
    if (dom.progressWrap) dom.progressWrap.hidden = !busy;
    if (busy) setResultIdle('导出进行中，完成后在此显示结果');
    else if (!state.lastResult) setResultIdle('导出完成后在此显示结果');
    if (dom.body) dom.body.classList.toggle('is-busy', busy);
    if (busy) setStatus(text || '正在导出…', 'busy');
  }
  function finishExportUI(ok, text) {
    if (dom.exportBtn) dom.exportBtn.hidden = false;
    if (dom.progressWrap) dom.progressWrap.hidden = true;
    state.phase = 'idle';
    state.phaseText = '';
    setResultMessage(ok, text);
    setStatus(ok ? '就绪' : '导出失败', ok ? 'ok' : 'err');
    updateControls();
    if (dom.relayout) { try { dom.relayout(); } catch (eRl) {} }
  }

  // ================================================================ 选择战绩：读取录像 + 解析座位
  var bufCache = {};   // gameID -> { buf, head, seatLabel, totalTime }

  async function onSelectRecord(gid) {
    if (state.busy || ui.loading) return;
    if (ui.selectedId === gid && ui.selInfo) return;
    var vm = null;
    for (var i = 0; i < ui.records.length; i++) if (ui.records[i].gameID === gid) vm = ui.records[i];
    if (!vm) return;
    ui.selectedId = gid;
    ui.selInfo = null;
    ui.selBuf = null;
    var cached = bufCache[gid];
    if (cached) {
      vm.seatLabel = cached.seatLabel || '';
      if (cached.identity) vm.identity = cached.identity;
      vm.fixedViewId = cached.fixedViewId || 0;
      vm.seatCount = cached.seatCount || 0;
      vm.seatSource = cached.seatSource || '';
      vm.totalTime = cached.totalTime || 0;
      ui.selInfo = { rec: vm, buf: cached.buf, head: cached.head };
      ui.selBuf = cached.buf;
      ui.selBusy = false;
      renderList(); updateControls(); updateEstimate();
      return;
    }
    ui.selBusy = true;
    renderList();
    updateEstimate();
    updateControls();
    try {
      var uid = userId();
      var buf = await fetchReplayBytes(gid, uid);
      var head = parseHead(buf);
      var tb = decodeTableInfo(buf, head);
      var totalTime = head.totalTime || 0;
      var seats = null, probeErr = '';
      // 先走回放二进制快速解析（毫秒级）；只有两条证据都缺失时才启动隐藏引擎探针兜底
      var fast = resolveSeatsFast(buf, head, tb, uid);
      if (!fast) {
        try {
          seats = await probeSeatsForBuffer(buf, uid);
        } catch (eProbe) {
          probeErr = errText(eProbe);
        }
      }
      if (ui.selectedId !== gid) return;
      vm.seatLabel = '';
      vm.totalTime = totalTime;
      vm.seatSource = fast ? fast.method : '';
      if (fast) {
        applyFastSeatInfo(vm, fast);
        state.seatResolve = { method: fast.method, scanned: fast.scanned, fv: fast.fixedViewId, seatCount: fast.seatCount };
      } else if (seats && seats.length) {
        applySeatInfoToVM(vm, seats, uid);
        vm.seatSource = 'engine';
        state.seatResolve = { method: 'engine', fv: vm.fixedViewId || 0, seatCount: vm.seatCount || 0 };
      } else if (tb && tb.seats && tb.seats.length) {
        // 兜底：只在座次校准失败时退回 tableInfo；Index 是 0-based 内部编号，不等于官方号位，且欢乐 2v2 不猜先后手
        var self = null;
        for (var k = 0; k < tb.seats.length; k++) if (String(tb.seats[k].userId) === String(uid)) self = tb.seats[k];
        if (self) { vm.seatLabel = ((Number(self.seatId) || 0) + 1) + '号位'; vm.seatSource = 'tableFallback'; }
      }
      bufCache[gid] = { buf: buf, head: head, seatLabel: vm.seatLabel, identity: vm.identity, totalTime: totalTime, fixedViewId: vm.fixedViewId || 0, seatCount: vm.seatCount || 0, seatSource: vm.seatSource || '' };
      ui.selInfo = { rec: vm, buf: buf, head: head };
      ui.selBuf = buf;
      if (probeErr) {
        state.seatProbeError = probeErr;
        setStatus('座次校准失败，已使用备用解析', 'err');
      } else {
        state.seatProbeError = '';
      }
    } catch (e) {
      if (ui.selectedId === gid) {
        ui.loadError = '';
        setStatus('读取录像失败：' + errText(e), 'err');
        setResultMessage(false, '读取该条录像失败：' + errText(e));
      }
    } finally {
      ui.selBusy = false;
      renderList();
      updateControls();
      updateEstimate();
    }
  }

  // ================================================================ 音频采集与离线混音
  async function loadAudioBuffer(oac, url, cache) {
    if (cache[url] !== undefined) return cache[url];
    var p = (async function () {
      try {
        var res = await fetch(url);
        if (!res.ok) return null;
        var ab = await res.arrayBuffer();
        var buf = await oac.decodeAudioData(ab);
        return buf;
      } catch (e) { return null; }
    })();
    cache[url] = p;
    return p;
  }

  async function buildAudioTrack(events, outDurSec, speed, onProgress) {
    var len = Math.max(1, Math.ceil(outDurSec * AUDIO_SR));
    var oac = new OfflineAudioContext(2, len, AUDIO_SR);
    // 事件按时间排序（同一时刻先处理 play 再处理 stop，便于 FIFO 配对）
    var evs = events.slice().sort(function (a, b) {
      if (a.t !== b.t) return a.t - b.t;
      if (a.kind === b.kind) return 0;
      return a.kind === 'play' ? -1 : 1;
    });
    // 配对停止事件：每个 stop 配给同 url 最早的未停止 play
    var active = {};
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i];
      if (ev.kind === 'play') {
        (active[ev.url] = active[ev.url] || []).push(ev);
      } else if (ev.kind === 'stop') {
        var q = active[ev.url];
        if (q && q.length) { var p = q.shift(); p.stopT = ev.t; }
      }
    }
    var urlCache = {};
    var plays = [];
    for (var j = 0; j < evs.length; j++) if (evs[j].kind === 'play') plays.push(evs[j]);
    // 先加载并解码全部音频
    var uniq = [];
    var seen = {};
    for (var k = 0; k < plays.length; k++) {
      var u = plays[k].url;
      if (!seen[u]) { seen[u] = 1; uniq.push(u); }
    }
    var decoded = {};
    var doneCount = 0;
    var results = await Promise.all(uniq.map(function (u) {
      return loadAudioBuffer(oac, u, urlCache).then(function (b) { decoded[u] = b; doneCount++; if (onProgress) onProgress(doneCount / Math.max(1, uniq.length)); return b; });
    }));
    var okCount = 0;
    for (var m = 0; m < plays.length; m++) {
      var pl = plays[m];
      var buf = decoded[pl.url];
      if (!buf) continue;
      var tOut = pl.t / 1000 / speed;
      if (tOut >= outDurSec) continue;
      var loop = pl.loops === 0;
      var src = oac.createBufferSource();
      src.buffer = buf;
      src.loop = loop;
      var g = oac.createGain();
      g.gain.value = pl.vol;
      src.connect(g);
      g.connect(oac.destination);
      var when = Math.max(0, tOut);
      var stopOut = (typeof pl.stopT === 'number') ? (pl.stopT / 1000 / speed) : Infinity;
      try {
        if (loop) {
          src.start(when);
          if (stopOut < outDurSec) src.stop(Math.max(when + 0.01, stopOut));
        } else {
          var naturalEnd = when + buf.duration;
          if (stopOut < naturalEnd) {
            src.start(when);
            src.stop(Math.max(when + 0.01, stopOut));
          } else {
            src.start(when);
          }
        }
        okCount++;
      } catch (e2) { /* ignore single failure */ }
    }
    var rendered = await oac.startRendering();
    return { buffer: rendered, sourceCount: okCount, totalSources: plays.length };
  }

  async function addAudioToMuxer(muxer, audioBuffer, outDurSec, acfg) {
    var sr = audioBuffer.sampleRate;
    var chs = audioBuffer.numberOfChannels;
    var L = audioBuffer.getChannelData(0);
    var R = chs > 1 ? audioBuffer.getChannelData(1) : L;
    var codec = (acfg && acfg.codec) || 'mp4a.40.2';
    var br = (acfg && acfg.bitrate) || (AUDIO_KBPS * 1000);
    var encErr = null;
    var enc = new AudioEncoder({
      output: function (chunk, meta) {
        try { muxer.addAudioChunk(chunk, meta); } catch (e) { encErr = e; }
      },
      error: function (e) { encErr = e; }
    });
    enc.configure({ codec: codec, sampleRate: sr, numberOfChannels: 2, bitrate: br });
    // Opus 要求 20ms 帧（48 kHz 下 960 采样）；AAC 用 1024 采样
    var FR = (acfg && acfg.mux === 'opus') ? 960 : 1024;
    var total = Math.min(L.length, Math.round(outDurSec * sr));
    for (var off = 0; off < total; off += FR) {
      if (encErr) throw encErr;
      var n = Math.min(FR, total - off);
      var data = new Float32Array(FR * 2);
      data.set(L.subarray(off, off + n), 0);
      data.set(R.subarray(off, off + n), FR);
      var ad = new AudioData({
        format: 'f32-planar', sampleRate: sr, numberOfFrames: FR, numberOfChannels: 2,
        timestamp: Math.round(off * 1e6 / sr), data: data
      });
      enc.encode(ad);
      ad.close();
      if (enc.encodeQueueSize > 8) {
        if (isPageHidden()) await yieldTask();
        else await new Promise(function (r) { setTimeout(r, 1); });
      }
    }
    await enc.flush();
    enc.close();
    if (encErr) throw encErr;
  }

  // ================================================================ 视频/音频编码器配置探测
  // H.264 依赖平台编码器（Windows 上走 Media Foundation），部分浏览器/关闭硬件加速时不提供；
  // 按 H.264 → VP9 → AV1 顺序探测，任一可用即可封装 MP4（mp4-muxer 5.x 支持 avc/vp9/av1 + aac/opus）。
  var VIDEO_FAMILIES = [
    { key: 'avc', label: 'H.264', cands: ['avc1.640028', 'avc1.640033', 'avc1.4D4028', 'avc1.4D4033', 'avc1.420028', 'avc1.42E028'] },
    { key: 'vp9', label: 'VP9', cands: ['vp09.00.10.08', 'vp09.00.31.08', 'vp09.00.20.08', 'vp09.00.40.08'] },
    { key: 'av1', label: 'AV1', cands: ['av01.0.08M.08', 'av01.0.04M.08', 'av01.0.05M.08'] }
  ];
  var AUDIO_FAMILIES = [
    { mux: 'aac', codec: 'mp4a.40.2', label: 'AAC' },
    { mux: 'opus', codec: 'opus', label: 'Opus' }
  ];
  async function pickVideoConfig(w, h, bitrate, fps, pref, format) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoEncoder.isConfigSupported !== 'function') {
      throw new Error('当前浏览器不支持 WebCodecs 视频编码，请使用最新版 Chrome 或 Edge');
    }
    var fpsOut = normalizeFps(fps);
    var force = '';
    try { force = String(window.__SGS_MP4_FORCE_CODEC__ || '').toLowerCase(); } catch (e) { force = ''; }
    var fmt = normalizeFormat(format);
    var order = VIDEO_FAMILIES.slice();
    if (fmt === 'webm') {
      order = order.filter(function (f) { return f.key !== 'avc'; });
      if (pref === 'avc') pref = 'vp9';
    } else if (fmt === 'avi' || fmt === 'mov') {
      order = order.filter(function (f) { return f.key === 'avc'; });
      if (pref === 'vp9') pref = 'avc';
    }
    if (!force && (pref === 'avc' || pref === 'vp9')) {
      order.sort(function (a, b) { return a.key === pref ? -1 : (b.key === pref ? 1 : 0); });
    }
    for (var fi = 0; fi < order.length; fi++) {
      var fam = order[fi];
      if (force && force !== fam.key) continue;
      for (var ci = 0; ci < fam.cands.length; ci++) {
        var base = { codec: fam.cands[ci], width: w, height: h, bitrate: bitrate, framerate: fpsOut };
        var variants = fam.key === 'avc'
          ? [Object.assign({}, base, { avc: { format: 'avc' } }), base]
          : [base];
        for (var vi = 0; vi < variants.length; vi++) {
          try {
            var r = await VideoEncoder.isConfigSupported(variants[vi]);
            if (r && r.supported) {
              var cfg = Object.assign({}, variants[vi], r.config || {});
              cfg.width = w; cfg.height = h; cfg.bitrate = bitrate; cfg.framerate = fpsOut;
              return { config: cfg, family: fam.key, label: fam.label, codec: fam.cands[ci] };
            }
          } catch (e) { /* try next */ }
        }
      }
    }
    if (force) throw new Error('当前浏览器不支持 ' + force.toUpperCase() + ' WebCodecs 编码');
    if (fmt === 'avi' || fmt === 'mov') {
      throw new Error('当前浏览器不支持 H.264 编码，无法导出 ' + fmt.toUpperCase() + '；请改用 MP4（VP9 / AV1）或开启硬件加速');
    }
    throw new Error('当前浏览器不支持 WebCodecs 视频编码（H.264 / VP9 / AV1 均不可用），请使用最新版 Chrome 或 Edge 并开启硬件加速');
  }
  async function pickAudioConfig(kbps, format) {
    if (typeof AudioEncoder === 'undefined' || typeof AudioEncoder.isConfigSupported !== 'function') return null;
    var br = Math.max(64000, Math.round((Number(kbps) || DEFAULT_AUDIO_KBPS) * 1000));
    var fmt = normalizeFormat(format);
    for (var i = 0; i < AUDIO_FAMILIES.length; i++) {
      var a = AUDIO_FAMILIES[i];
      if (fmt === 'webm' && a.mux !== 'opus') continue;   // WebM 只允许 Opus 音轨
      if ((fmt === 'avi' || fmt === 'mov') && a.mux !== 'aac') continue;   // AVI / MOV 只允许 AAC 音轨
      try {
        var r = await AudioEncoder.isConfigSupported({ codec: a.codec, sampleRate: AUDIO_SR, numberOfChannels: 2, bitrate: br });
        if (r && r.supported) return { mux: a.mux, codec: a.codec, label: a.label, bitrate: br };
      } catch (e) { /* try next */ }
    }
    return null;
  }


  // ================================================================ Matroska / WebM 封装器（EBML）
  // MP4 使用同目录 mp4-muxer；WebM 与 MKV 共用本封装器：缓冲全部编码块后在 finalize 中按时间戳交错排序，
  // 每遇视频关键帧开一个 Cluster，并写入 Info / Tracks / Cues（可拖动进度条）。
  // 视频：H.264（V_MPEG4/ISO/AVC + avcC）或 VP9（V_VP9）或 AV1（V_AV01）；音频：AAC（A_AAC + AudioSpecificConfig）或 Opus（A_OPUS + OpusHead）。
  var EBML_ID = {
    EBML: [0x1A, 0x45, 0xDF, 0xA3], EBMLVersion: [0x42, 0x86], EBMLReadVersion: [0x42, 0xF7],
    EBMLMaxIDLength: [0x42, 0xF2], EBMLMaxSizeLength: [0x42, 0xF3], DocType: [0x42, 0x82],
    DocTypeVersion: [0x42, 0x87], DocTypeReadVersion: [0x42, 0x85],
    Segment: [0x18, 0x53, 0x80, 0x67],
    Info: [0x15, 0x49, 0xA9, 0x66], TimestampScale: [0x2A, 0xD7, 0xB1], Duration: [0x44, 0x89],
    MuxingApp: [0x4D, 0x80], WritingApp: [0x57, 0x41],
    Tracks: [0x16, 0x54, 0xAE, 0x6B], TrackEntry: [0xAE], TrackNumber: [0xD7], TrackUID: [0x73, 0xC5],
    TrackType: [0x83], FlagLacing: [0x9C], CodecID: [0x86], CodecPrivate: [0x63, 0xA2],
    CodecDelay: [0x56, 0xAA], SeekPreRoll: [0x56, 0xBB], DefaultDuration: [0x23, 0xE3, 0x83],
    Video: [0xE0], PixelWidth: [0xB0], PixelHeight: [0xBA],
    Audio: [0xE1], SamplingFrequency: [0xB5], Channels: [0x9F],
    Cluster: [0x1F, 0x43, 0xB6, 0x75], Timecode: [0xE7], SimpleBlock: [0xA3],
    Cues: [0x1C, 0x53, 0xBB, 0x6B], CuePoint: [0xBB], CueTime: [0xB3], CueTrackPositions: [0xB7],
    CueTrack: [0xF7], CueClusterPosition: [0xF1]
  };
  function ebmlSizeBytes(n) {
    var len = 1;
    while (n >= Math.pow(2, 7 * len) - 1) len++;
    var out = new Uint8Array(len), v = n;
    for (var i = len - 1; i >= 0; i--) { out[i] = v % 256; v = Math.floor(v / 256); }
    out[0] |= (0x80 >> (len - 1));
    return out;
  }
  function ebmlConcat(parts) {
    var total = 0, i;
    for (i = 0; i < parts.length; i++) total += parts[i].length;
    var out = new Uint8Array(total), off = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], off); off += parts[i].length; }
    return out;
  }
  function ebmlEl(id, payload) {
    return ebmlConcat([new Uint8Array(id), ebmlSizeBytes(payload.length), payload]);
  }
  function ebmlUintBytes(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    var arr = [];
    do { arr.unshift(n % 256); n = Math.floor(n / 256); } while (n > 0);
    return new Uint8Array(arr);
  }
  function ebmlElUint(id, n) { return ebmlEl(id, ebmlUintBytes(n)); }
  function ebmlElStr(id, s) {
    var b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0x7F;
    return ebmlEl(id, b);
  }
  function ebmlElFloat(id, v) {
    var b = new Uint8Array(8), dv = new DataView(b.buffer);
    dv.setFloat64(0, Number(v) || 0, false);
    return ebmlEl(id, b);
  }
  function toU8(x) {
    if (!x) return null;
    if (x instanceof Uint8Array) return new Uint8Array(x);
    if (x instanceof ArrayBuffer) return new Uint8Array(x.slice(0));
    if (x.buffer) return new Uint8Array(x.buffer.slice(x.byteOffset || 0, (x.byteOffset || 0) + x.byteLength));
    return null;
  }
  function makeOpusHead() {
    var b = new Uint8Array(19);
    b.set([0x4F, 0x70, 0x75, 0x73, 0x48, 0x65, 0x61, 0x64], 0);   // "OpusHead"
    b[8] = 1;                    // version
    b[9] = 2;                    // channels
    b[10] = 0x38; b[11] = 0x01;  // pre-skip 312 @48k
    b[12] = 0x80; b[13] = 0xBB; b[14] = 0x00; b[15] = 0x00; // input sample rate 48000
    return b;
  }
  function createMatroskaMuxer(docType, fps, W, H, vpick, acfg) {
    var vChunks = [], aChunks = [];
    var vDesc = null, aDesc = null;
    var vDurUs = 1e6 / (Number(fps) || 30);
    var aDurUs = acfg ? ((acfg.mux === 'opus') ? 20000 : (1024 / AUDIO_SR * 1e6)) : 0;
    function takeDesc(meta) {
      try {
        if (meta && meta.decoderConfig && meta.decoderConfig.description) {
          var u = toU8(meta.decoderConfig.description);
          if (u && u.length) return u;
        }
      } catch (e) { /* ignore */ }
      return null;
    }
    return {
      addVideoChunk: function (chunk, meta) {
        if (!vDesc) vDesc = takeDesc(meta);
        var data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        var dur = (typeof chunk.duration === 'number' && chunk.duration > 0) ? chunk.duration : vDurUs;
        vChunks.push({ track: 1, tsUs: Math.max(0, chunk.timestamp || 0), durUs: dur, key: chunk.type === 'key', data: data });
      },
      addAudioChunk: function (chunk, meta) {
        if (!aDesc) aDesc = takeDesc(meta);
        var data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        var dur = (typeof chunk.duration === 'number' && chunk.duration > 0) ? chunk.duration : aDurUs;
        aChunks.push({ track: 2, tsUs: Math.max(0, chunk.timestamp || 0), durUs: dur, key: true, data: data });
      },
      finalize: function () {
        if (!vChunks.length) throw new Error('没有可封装的视频帧');
        var family = vpick.family;
        var vCodecID = family === 'avc' ? 'V_MPEG4/ISO/AVC' : (family === 'vp9' ? 'V_VP9' : 'V_AV01');
        var vPriv = null;
        if (family === 'avc') {
          if (!vDesc) throw new Error('H.264 编码器未返回 avcC 配置，无法封装 ' + docType);
          vPriv = vDesc;
        } else if (family === 'av1' && vDesc) {
          vPriv = vDesc;
        }
        var aCodecID = '', aPriv = null, codecDelayNs = 0;
        if (acfg) {
          if (acfg.mux === 'aac') {
            aCodecID = 'A_AAC';
            aPriv = aDesc || new Uint8Array([0x11, 0x90]);   // AAC-LC 48kHz 双声道 AudioSpecificConfig
          } else {
            aCodecID = 'A_OPUS';
            aPriv = (aDesc && aDesc.length >= 12) ? aDesc : makeOpusHead();
            var preSkip = 312;
            if (aPriv.length >= 12 && aPriv[0] === 0x4F && aPriv[1] === 0x70 && aPriv[2] === 0x75 && aPriv[3] === 0x73) {
              preSkip = aPriv[10] | (aPriv[11] << 8);
            }
            codecDelayNs = Math.round(preSkip * 1e9 / 48000);
          }
        }

        // EBML 头
        var ebml = ebmlEl(EBML_ID.EBML, ebmlConcat([
          ebmlElUint(EBML_ID.EBMLVersion, 1), ebmlElUint(EBML_ID.EBMLReadVersion, 1),
          ebmlElUint(EBML_ID.EBMLMaxIDLength, 4), ebmlElUint(EBML_ID.EBMLMaxSizeLength, 8),
          ebmlElStr(EBML_ID.DocType, docType), ebmlElUint(EBML_ID.DocTypeVersion, 4),
          ebmlElUint(EBML_ID.DocTypeReadVersion, 2)
        ]));

        // 轨道
        var vChildren = [
          ebmlElUint(EBML_ID.TrackNumber, 1), ebmlElUint(EBML_ID.TrackUID, 1), ebmlElUint(EBML_ID.TrackType, 1),
          ebmlElUint(EBML_ID.FlagLacing, 0), ebmlElStr(EBML_ID.CodecID, vCodecID),
          ebmlElUint(EBML_ID.DefaultDuration, Math.round(1e9 / (Number(fps) || 30))),
          ebmlEl(EBML_ID.Video, ebmlConcat([ebmlElUint(EBML_ID.PixelWidth, W), ebmlElUint(EBML_ID.PixelHeight, H)]))
        ];
        if (vPriv) vChildren.splice(4, 0, ebmlEl(EBML_ID.CodecPrivate, vPriv));
        var tracksList = [ebmlEl(EBML_ID.TrackEntry, ebmlConcat(vChildren))];
        if (acfg) {
          var aChildren = [
            ebmlElUint(EBML_ID.TrackNumber, 2), ebmlElUint(EBML_ID.TrackUID, 2), ebmlElUint(EBML_ID.TrackType, 2),
            ebmlElUint(EBML_ID.FlagLacing, 0), ebmlElStr(EBML_ID.CodecID, aCodecID),
            ebmlEl(EBML_ID.CodecPrivate, aPriv),
            ebmlEl(EBML_ID.Audio, ebmlConcat([ebmlElFloat(EBML_ID.SamplingFrequency, AUDIO_SR), ebmlElUint(EBML_ID.Channels, 2)]))
          ];
          if (aCodecID === 'A_OPUS') {
            aChildren.push(ebmlElUint(EBML_ID.CodecDelay, codecDelayNs));
            aChildren.push(ebmlElUint(EBML_ID.SeekPreRoll, 80000000));
          }
          tracksList.push(ebmlEl(EBML_ID.TrackEntry, ebmlConcat(aChildren)));
        }
        var tracks = ebmlEl(EBML_ID.Tracks, ebmlConcat(tracksList));

        // 时间戳：按时间排序（同时间戳视频优先），遇视频关键帧开启新 Cluster
        var frames = vChunks.concat(aChunks);
        frames.sort(function (a, b) { return (a.tsUs - b.tsUs) || (a.track - b.track); });
        var clusters = [], cur = null, maxEndUs = 0;
        for (var fi = 0; fi < frames.length; fi++) {
          var f = frames[fi];
          var ms = Math.round(f.tsUs / 1000);
          if (!cur || (f.track === 1 && f.key) || (ms - cur.timeMs) > 30000) {
            cur = { timeMs: ms, frames: [] };
            clusters.push(cur);
          }
          cur.frames.push(f);
          var endUs = f.tsUs + f.durUs;
          if (endUs > maxEndUs) maxEndUs = endUs;
        }
        var durationMs = Math.round(maxEndUs / 100) / 10;
        var info = ebmlEl(EBML_ID.Info, ebmlConcat([
          ebmlElUint(EBML_ID.TimestampScale, 1000000),
          ebmlElFloat(EBML_ID.Duration, durationMs),
          ebmlElStr(EBML_ID.MuxingApp, 'SGS Replay Exporter 1.1'),
          ebmlElStr(EBML_ID.WritingApp, 'SGS Replay Exporter 1.1')
        ]));

        var clusterEls = [], cuePoints = [], offsetInClusters = 0;
        for (var ci = 0; ci < clusters.length; ci++) {
          var cl = clusters[ci];
          var blocks = [ebmlElUint(EBML_ID.Timecode, cl.timeMs)];
          var hasVideoKey = false;
          for (var bi = 0; bi < cl.frames.length; bi++) {
            var fr = cl.frames[bi];
            var rel = Math.round(fr.tsUs / 1000) - cl.timeMs;
            if (rel < -32768 || rel > 32767) continue;
            var blk = new Uint8Array(4 + fr.data.length);
            blk[0] = fr.track === 1 ? 0x81 : 0x82;
            blk[1] = (rel >> 8) & 0xFF; blk[2] = rel & 0xFF;
            blk[3] = fr.key ? 0x80 : 0x00;
            blk.set(fr.data, 4);
            blocks.push(ebmlEl(EBML_ID.SimpleBlock, blk));
            if (fr.track === 1 && fr.key) hasVideoKey = true;
          }
          var clusterEl = ebmlEl(EBML_ID.Cluster, ebmlConcat(blocks));
          clusterEls.push(clusterEl);
          if (hasVideoKey) {
            cuePoints.push(ebmlEl(EBML_ID.CuePoint, ebmlConcat([
              ebmlElUint(EBML_ID.CueTime, cl.timeMs),
              ebmlEl(EBML_ID.CueTrackPositions, ebmlConcat([
                ebmlElUint(EBML_ID.CueTrack, 1),
                ebmlElUint(EBML_ID.CueClusterPosition, info.length + tracks.length + offsetInClusters)
              ]))
            ])));
          }
          offsetInClusters += clusterEl.length;
        }
        var cues = ebmlEl(EBML_ID.Cues, ebmlConcat(cuePoints));
        var segPayload = ebmlConcat([info, tracks].concat(clusterEls).concat([cues]));
        var segment = ebmlEl(EBML_ID.Segment, segPayload);
        return ebmlConcat([ebml, segment]).buffer;
      }
    };
  }
  // ================================================================ AVI（RIFF）封装器
  // 浏览器 WebCodecs 仅提供 H.264 + AAC：视频样本按 AVI 约定转为 Annex B（每个关键帧前写入 SPS/PPS），
  // 音频写入 WAVE_FORMAT_RAW_AAC1 + AudioSpecificConfig；movi 按时间戳交错排序并写 idx1 索引。
  function aviU32(n) { var b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, (Number(n) || 0) >>> 0, true); return b; }
  function aviAscii(s) { var b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0x7F; return b; }
  function aviConcat(parts) {
    var total = 0, i;
    for (i = 0; i < parts.length; i++) total += parts[i].length;
    var out = new Uint8Array(total), p = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], p); p += parts[i].length; }
    return out;
  }
  function aviChunk(id, body) {
    var pad = (body.length & 1) ? new Uint8Array(1) : new Uint8Array(0);
    return aviConcat([aviAscii(id), aviU32(body.length), body, pad]);
  }
  function aviList(type, body) { return aviChunk('LIST', aviConcat([aviAscii(type), body])); }
  function aviParseAvcC(desc) {
    if (!desc || desc.length < 7) return null;
    var p = 4, nalLen = (desc[p] & 3) + 1; p++;
    var nsps = desc[p] & 0x1F; p++;
    var nals = [];
    for (var i = 0; i < nsps; i++) {
      if (p + 2 > desc.length) return null;
      var ln = (desc[p] << 8) | desc[p + 1]; p += 2;
      if (ln <= 0 || p + ln > desc.length) return null;
      nals.push(desc.subarray(p, p + ln)); p += ln;
    }
    if (p >= desc.length) return null;
    var npps = desc[p]; p++;
    for (var j = 0; j < npps; j++) {
      if (p + 2 > desc.length) return null;
      var ln2 = (desc[p] << 8) | desc[p + 1]; p += 2;
      if (ln2 <= 0 || p + ln2 > desc.length) return null;
      nals.push(desc.subarray(p, p + ln2)); p += ln2;
    }
    if (!nals.length) return null;
    return { nalLen: nalLen, nals: nals };
  }
  function aviToAnnexB(data, info, withPrefix) {
    if (!info) return data;
    var out = [], i;
    var sc = new Uint8Array([0, 0, 0, 1]);
    if (withPrefix) {
      for (i = 0; i < info.nals.length; i++) { out.push(sc); out.push(info.nals[i]); }
    }
    var p = 0, n = info.nalLen;
    while (p + n <= data.length) {
      var len = 0;
      for (var k = 0; k < n; k++) len = (len * 256) + data[p + k];
      p += n;
      if (len <= 0 || p + len > data.length) break;
      out.push(sc); out.push(data.subarray(p, p + len)); p += len;
    }
    return aviConcat(out);
  }
  function createAviMuxer(fps, W, H, vpick, acfg) {
    if (!vpick || vpick.family !== 'avc') throw new Error('AVI 仅支持 H.264 视频编码，请切换格式为 MP4 或选择 H.264 编码');
    if (acfg && acfg.mux !== 'aac') throw new Error('AVI 仅支持 AAC 音频编码');
    var vChunks = [], aChunks = [], vDesc = null, aDesc = null;
    return {
      addVideoChunk: function (chunk, meta) {
        try {
          if (meta && meta.decoderConfig && meta.decoderConfig.description && !vDesc) vDesc = toU8(meta.decoderConfig.description);
        } catch (e) { /* ignore */ }
        var u = new Uint8Array(chunk.byteLength || 0);
        if (u.length && typeof chunk.copyTo === 'function') chunk.copyTo(u);
        if (u.length) vChunks.push({ tsUs: Math.max(0, Number(chunk.timestamp) || 0), key: chunk.type === 'key', data: u });
      },
      addAudioChunk: function (chunk, meta) {
        try {
          if (meta && meta.decoderConfig && meta.decoderConfig.description && !aDesc) aDesc = toU8(meta.decoderConfig.description);
        } catch (e) { /* ignore */ }
        var u = new Uint8Array(chunk.byteLength || 0);
        if (u.length && typeof chunk.copyTo === 'function') chunk.copyTo(u);
        if (u.length) aChunks.push({ tsUs: Math.max(0, Number(chunk.timestamp) || 0), data: u });
      },
      finalize: function () {
        if (!vChunks.length) throw new Error('AVI 封装失败：没有可写入的视频帧');
        var avc = aviParseAvcC(vDesc);
        var first = vChunks[0].data;
        var isAnnexB = first.length >= 4 && ((first[0] === 0 && first[1] === 0 && first[2] === 0 && first[3] === 1) || (first[0] === 0 && first[1] === 0 && first[2] === 1));
        if (!avc && !isAnnexB) throw new Error('AVI 封装失败：H.264 编码器未返回 avcC 或 Annex B 码流');
        var items = [], i;
        for (i = 0; i < vChunks.length; i++) {
          var vc = vChunks[i];
          items.push({ kind: 'v', tsUs: vc.tsUs, key: vc.key, data: avc ? aviToAnnexB(vc.data, avc, vc.key) : vc.data });
        }
        for (i = 0; i < aChunks.length; i++) items.push({ kind: 'a', tsUs: aChunks[i].tsUs, key: false, data: aChunks[i].data });
        items.sort(function (x, y) { return x.tsUs !== y.tsUs ? x.tsUs - y.tsUs : (x.kind === y.kind ? 0 : (x.kind === 'v' ? -1 : 1)); });
        var vCount = vChunks.length, aCount = aChunks.length, streamCount = acfg ? 2 : 1;
        var maxChunk = 0, mediaBytes = 0;
        for (i = 0; i < items.length; i++) { if (items[i].data.length > maxChunk) maxChunk = items[i].data.length; mediaBytes += items[i].data.length; }
        var durSec = Math.max(vCount / Math.max(1, fps), acfg ? (aCount * 1024 / AUDIO_SR) : 0, 0.001);
        var maxBps = Math.min(0xFFFFFFFF, Math.round(mediaBytes / durSec));
        var avih = new Uint8Array(56), dv = new DataView(avih.buffer);
        dv.setUint32(0, Math.max(1, Math.round(1000000 / Math.max(1, fps))), true);
        dv.setUint32(4, maxBps, true);
        dv.setUint32(12, 0x910, true);
        dv.setUint32(16, vCount >>> 0, true);
        dv.setUint32(24, streamCount, true);
        dv.setUint32(28, maxChunk >>> 0, true);
        dv.setUint32(32, W >>> 0, true);
        dv.setUint32(36, H >>> 0, true);
        function strh(type, handlerBytes, scale, rate, length, suggested, sampleSize, right, bottom) {
          var b = new Uint8Array(56), d = new DataView(b.buffer);
          b.set(aviAscii(type), 0); b.set(handlerBytes, 4);
          d.setUint32(20, scale >>> 0, true); d.setUint32(24, rate >>> 0, true);
          d.setUint32(32, length >>> 0, true); d.setUint32(36, suggested >>> 0, true);
          d.setUint32(40, 0xFFFFFFFF, true); d.setUint32(44, sampleSize >>> 0, true);
          d.setInt16(48, 0, true); d.setInt16(50, 0, true); d.setInt16(52, right, true); d.setInt16(54, bottom, true);
          return b;
        }
        var vstrh = strh('vids', aviAscii('H264'), 1, Math.max(1, Math.round(fps)), vCount, maxChunk, 0, W, H);
        var vstrf = new Uint8Array(40), vd = new DataView(vstrf.buffer);
        vd.setUint32(0, 40, true); vd.setInt32(4, W, true); vd.setInt32(8, H, true);
        vd.setUint16(12, 1, true); vd.setUint16(14, 24, true);
        vstrf.set(aviAscii('H264'), 16);
        vd.setUint32(20, (W * H * 3) >>> 0, true);
        var hdrlParts = [aviChunk('avih', avih), aviList('strl', aviConcat([aviChunk('strh', vstrh), aviChunk('strf', vstrf)]))];
        if (acfg) {
          var asc = (aDesc && aDesc.length) ? aDesc : new Uint8Array([0x11, 0x90]);
          var astrh = strh('auds', new Uint8Array([1, 0, 0, 0]), 1024, AUDIO_SR, aCount, 4096, 0, 0, 0);
          var astrf = new Uint8Array(18 + asc.length), ad = new DataView(astrf.buffer);
          ad.setUint16(0, 0x00FF, true); ad.setUint16(2, 2, true); ad.setUint32(4, AUDIO_SR, true);
          ad.setUint32(8, Math.max(1, Math.round((acfg.bitrate || 128000) / 8)), true);
          ad.setUint16(12, 1, true); ad.setUint16(14, 0, true); ad.setUint16(16, asc.length, true);
          astrf.set(asc, 18);
          hdrlParts.push(aviList('strl', aviConcat([aviChunk('strh', astrh), aviChunk('strf', astrf)])));
        }
        var hdrl = aviList('hdrl', aviConcat(hdrlParts));
        var chunkParts = [], idxParts = [], rel = 4;
        for (i = 0; i < items.length; i++) {
          var it = items[i], cid = it.kind === 'v' ? '00dc' : '01wb';
          var blk = aviChunk(cid, it.data);
          idxParts.push(aviAscii(cid), aviU32(it.key ? 0x10 : 0), aviU32(rel), aviU32(it.data.length));
          chunkParts.push(blk); rel += blk.length;
        }
        var movi = aviList('movi', aviConcat(chunkParts));
        var idx1 = aviChunk('idx1', aviConcat(idxParts));
        var body = aviConcat([aviAscii('AVI '), hdrl, movi, idx1]);
        return aviConcat([aviAscii('RIFF'), aviU32(4 + body.length), body]).buffer;
      }
    };
  }
  // MOV（QuickTime）复用 MP4 的 ISO BMFF 布局：把 ftyp 主品牌与首个兼容品牌改为 qt，播放器与剪辑软件按 QuickTime 识别。
  function patchMovFtyp(buf) {
    var u = new Uint8Array(buf);
    if (u.length >= 20 && u[4] === 0x66 && u[5] === 0x74 && u[6] === 0x79 && u[7] === 0x70) {
      u[8] = 0x71; u[9] = 0x74; u[10] = 0x20; u[11] = 0x20;
      u[16] = 0x71; u[17] = 0x74; u[18] = 0x20; u[19] = 0x20;
    }
    return buf;
  }
  // 统一输出封装：返回 { addVideoChunk, addAudioChunk, finalize()->ArrayBuffer }
  function createOutputMuxer(fmt, fps, W, H, vpick, acfg) {
    if (fmt.key === 'mp4' || fmt.key === 'mov') {
      if (typeof window.Mp4Muxer === 'undefined' || !window.Mp4Muxer.Muxer) throw new Error('MP4 封装模块未加载');
      var target = new window.Mp4Muxer.ArrayBufferTarget();
      var mcfg = { target: target, video: { codec: vpick.family, width: W, height: H, frameRate: fps }, fastStart: 'in-memory' };
      if (acfg) mcfg.audio = { codec: acfg.mux, sampleRate: AUDIO_SR, numberOfChannels: 2 };
      var muxer = new window.Mp4Muxer.Muxer(mcfg);
      return {
        addVideoChunk: function (chunk, meta) {
          if (vpick.family === 'vp9' && meta && meta.decoderConfig && !meta.decoderConfig.colorSpace) {
            meta = { decoderConfig: Object.assign({}, meta.decoderConfig, { colorSpace: { primaries: 1, transfer: 1, matrix: 1, fullRange: false } }) };
          }
          muxer.addVideoChunk(chunk, meta);
        },
        addAudioChunk: function (chunk, meta) { muxer.addAudioChunk(chunk, meta); },
        finalize: function () {
          muxer.finalize();
          return fmt.key === 'mov' ? patchMovFtyp(target.buffer) : target.buffer;
        }
      };
    }
    if (fmt.key === 'avi') {
      var av = createAviMuxer(fps, W, H, vpick, acfg);
      return {
        addVideoChunk: function (chunk, meta) { av.addVideoChunk(chunk, meta); },
        addAudioChunk: function (chunk, meta) { av.addAudioChunk(chunk, meta); },
        finalize: function () { return av.finalize(); }
      };
    }
    var mk = createMatroskaMuxer(fmt.key === 'webm' ? 'webm' : 'matroska', fps, W, H, vpick, acfg);
    return {
      addVideoChunk: function (chunk, meta) { mk.addVideoChunk(chunk, meta); },
      addAudioChunk: function (chunk, meta) { mk.addAudioChunk(chunk, meta); },
      finalize: function () { return mk.finalize(); }
    };
  }

  // ================================================================ 导出主流程
  function makeCancelError() { var e = new Error('已取消'); e.__cancel = true; return e; }

  function restoreClock(saved) {
    if (!saved) return;
    try { Date.now = saved.realNow; } catch (e) { /* ignore */ }
    try { window.requestAnimationFrame = saved.nativeRAF; } catch (e) { /* ignore */ }
    try {
      var pend = saved.rafStub && saved.rafStub.pending;
      // 必须作为 window 方法调用：直接 saved.nativeRAF(pend) 会因 this=undefined 抛 Illegal invocation 导致引擎帧循环停止
      if (typeof pend === 'function') window.requestAnimationFrame(pend);
    } catch (e) { /* ignore */ }
    try { delete window.__vt; } catch (e) { /* ignore */ }
  }

  // ================================================================ 后台静默渲染（隐藏 iframe 游戏实例）
  // 主页面保持在大厅不动；导出时新建一个移出视口的同源 iframe 加载同一游戏（共享登录态），
  // 回放只在这个隐藏 iframe 的 Laya 舞台上离线步进，抓取 iframe 画布编码为 MP4。
  // 这样不会切换主页面场景、不需要全屏遮罩，也不会让用户看到对局回放画面。
  function sceneNameInWin(w) {
    try {
      var st = w.Laya && w.Laya.stage;
      if (!st) return '';
      for (var i = 0; i < st.numChildren; i++) {
        var c = st.getChildAt(i);
        var nm = (c && c.constructor && c.constructor.name) || '';
        if (nm === 'SceneLayer' || nm === 'WindowLayer') {
          for (var j = 0; j < (c.numChildren || 0); j++) {
            var x = c.getChildAt(j);
            var cn = (x && x.constructor && x.constructor.name) || '';
            if (cn) return cn;
          }
        }
      }
    } catch (e) { /* ignore */ }
    return '';
  }
  function frameReady(w) {
    try {
      return !!(w && typeof w.Sgs === 'function' && w.Sgs.preloaded && w.Sgs.parseConfiged &&
        w.Laya && w.Laya.stage && w.document && w.document.getElementById('layaCanvas'));
    } catch (e) { return false; }
  }
  function createSilentFrame() {
    var mc = pickCanvas();
    var vw = (mc && mc.clientWidth) || window.innerWidth || 1440;
    var vh = (mc && mc.clientHeight) || window.innerHeight || 810;
    var f = document.createElement('iframe');
    f.id = 'sgs-mp4-render-frame';
    f.setAttribute('aria-hidden', 'true');
    f.setAttribute('allow', "autoplay 'none'; fullscreen 'none'");
    f.tabIndex = -1;
    // 必须留在视口内且 visibility:visible：完全离屏/visibility:hidden 的 iframe 会被浏览器节流甚至暂停
    // requestAnimationFrame，导致游戏实例长时间无法完成预加载（用户侧曾报“后台渲染引擎载入超时”）。
    // 这里放到主画面下层（z-index:-1）并以 1% 不透明度透出，视觉上不可见，但仍是活跃渲染文档。
    f.style.cssText = 'position:fixed;left:0;top:0;width:' + Math.round(vw) + 'px;height:' + Math.round(vh) +
      'px;border:0;z-index:-1;opacity:0.01;pointer-events:none;visibility:visible';
    f.src = location.href;
    (document.body || document.documentElement).appendChild(f);
    return f;
  }

  // 冻结隐藏实例的 rAF：把当前在途的 Laya 主循环回调存入 stub，供下次恢复时重新入队（否则复用实例无法推进场景切换）
  function freezeFrameRaf(w) {
    var pend = [];
    try {
      if (w.__sgsRafPump && w.__sgsRafPump.q) {
        for (var i = 0; i < w.__sgsRafPump.q.length; i++) if (w.__sgsRafPump.q[i] && w.__sgsRafPump.q[i].cb) pend.push(w.__sgsRafPump.q[i].cb);
        w.__sgsRafPump.q.length = 0;
      }
    } catch (e0) {}
    try {
      var old = w.requestAnimationFrame;
      if (old && old.__sgsStubPending && old.__sgsStubPending.length) pend = old.__sgsStubPending.concat(pend);
    } catch (e1) {}
    // Laya 主循环在启动时缓存了第一版 rAF 包装器，后续冻结/离线步进期间它仍会持续向 w.__sgsRafPump.q 入队；
    // 这里只保留最新一个挂起回调，避免离线步进 1000+ 帧后队列堆积并在恢复时一次性重放。
    var stub = function (cb) { stub.__sgsStubPending = [cb]; return 0; };
    stub.__sgsStubPending = pend;
    var sink = { q: { length: 0, push: function (item) { if (item && item.cb) stub.__sgsStubPending = [item.cb]; return 0; }, splice: function () { return []; } }, id: 1 };
    try { w.__sgsRafPump = sink; w.requestAnimationFrame = stub; w.cancelAnimationFrame = function () {}; } catch (e2) {}
  }

  // 父页面持有 rAF 泵：即使浏览器对后台 iframe 节流，也能稳定以约 60fps 驱动隐藏实例的启动与回放场景加载
  function createFramePump(frame) {
    var pump = { stopped: false, paused: false, win: null, last: 0, raf: 0, timer: 0, lastCb: null };
    function attach() {
      var w = null;
      try { w = frame.contentWindow; } catch (e) { w = null; }
      if (!w) return;
      try {
        if (w === pump.win) return;
        if (w.location && w.location.href === 'about:blank') return;
      } catch (e) { return; }
      pump.win = w;
      try {
        var prevRaf = w.requestAnimationFrame;
        w.__sgsRafPump = { q: [], id: 1 };
        // 复用的隐藏实例在冻结期间把 Laya 主循环的下一帧回调挂在 stub 上；恢复时重新入队以重启主循环
        if (prevRaf && prevRaf.__sgsStubPending && prevRaf.__sgsStubPending.length) {
          var pendList = prevRaf.__sgsStubPending.slice();
          prevRaf.__sgsStubPending.length = 0;
          for (var pi = 0; pi < pendList.length; pi++) w.__sgsRafPump.q.push({ id: w.__sgsRafPump.id++, cb: pendList[pi] });
        }
        w.requestAnimationFrame = function (cb) {
          var st = w.__sgsRafPump;
          if (!st) { try { return setTimeout(function () { cb(w.performance ? w.performance.now() : performance.now()); }, 16); } catch (e) { return 0; } }
          var id = st.id++;
          st.q.push({ id: id, cb: cb });
          return id;
        };
        w.cancelAnimationFrame = function (id) {
          var st = w.__sgsRafPump;
          if (!st) return;
          for (var i = 0; i < st.q.length; i++) if (st.q[i].id === id) { st.q.splice(i, 1); return; }
        };
      } catch (e) { /* ignore */ }
    }
    function tick() {
      if (pump.stopped) return;
      attach();
      var now = performance.now();
      if (pump.paused || !pump.win || now - pump.last < 12) return;
      pump.last = now;
      var win = pump.win, q = null;
      try { q = win.__sgsRafPump ? win.__sgsRafPump.q.splice(0) : null; } catch (e) { q = null; }
      if (q && q.length) {
        for (var i = 0; i < q.length; i++) {
          pump.lastCb = q[i].cb;
          try { q[i].cb(now); } catch (e) { /* ignore */ }
        }
      }
    }
    pump.timer = setInterval(tick, 16);
    function rafLoop() { if (pump.stopped) return; tick(); try { pump.raf = window.requestAnimationFrame(rafLoop); } catch (e) { /* ignore */ } }
    try { pump.raf = window.requestAnimationFrame(rafLoop); } catch (e) { /* ignore */ }
    // v1.2：标签页隐藏时浏览器暂停 requestAnimationFrame 并把 setInterval 节流到 1 秒（长时间隐藏进一步降到 1 分钟）一次，
    // 隐藏实例的 Laya 主循环随之降到 1fps，引擎预热与“进入回放场景”会远超 150 秒 / 45 秒上限而误报“导出超时”。
    // 标签页隐藏期间改用不受节流的 MessageChannel 自驱 tick（约 60fps）；恢复可见或泵暂停/停止时立即退出该驱动。
    pump.chan = null; pump.chanOn = false;
    try {
      if (typeof MessageChannel === 'function') {
        pump.chan = new MessageChannel();
        pump.chan.port1.onmessage = function () {
          if (pump.stopped || !pump.chanOn) return;
          try { tick(); } catch (eCh0) { /* ignore */ }
          if (pump.stopped || !pump.chanOn) return;
          try { pump.chan.port2.postMessage(0); } catch (eCh1) { pump.chanOn = false; }
        };
      }
    } catch (eChan) { pump.chan = null; }
    pump.syncChan = function () {
      var want = !!(pump.chan && !pump.stopped && !pump.paused && isPageHidden());
      if (want === pump.chanOn) return;
      pump.chanOn = want;
      if (want) { try { pump.chan.port2.postMessage(0); } catch (eCh2) { pump.chanOn = false; } }
    };
    try { document.addEventListener('visibilitychange', function () { if (pump.stopped) return; try { pump.syncChan(); } catch (eCh3) {} }); } catch (eVis) {}
    try { pump.syncChan(); } catch (eCh4) {}
    pump.attach = attach;
    pump.stop = function () {
      pump.stopped = true; pump.chanOn = false;
      try { clearInterval(pump.timer); } catch (e) { /* ignore */ }
      try { window.cancelAnimationFrame(pump.raf); } catch (e) { /* ignore */ }
      try { if (pump.chan) { pump.chan.port1.onmessage = null; pump.chan.port1.close(); pump.chan.port2.close(); pump.chan = null; } } catch (eCh5) { /* ignore */ }
    };
    return pump;
  }

  // 隐藏后台渲染实例里的回放操作条（ReplayOptBar / MatchReplayOptBar）与叠加的插件面板。
  // 导出画面只取游戏画布，DOM 面板本不会进视频；这里仍然清理 DOM，避免其它扩展/脚本在 iframe 中的浮层干扰游戏逻辑。
  // Laya 画布内的 ReplayOptBar、MatchReplayOptBar 属于游戏舞台节点，必须显式置 visible=false，否则会被画进成片。
  function sanitizeFrameDom(w) {
    try {
      var doc = w && w.document;
      if (!doc || !doc.head) return 0;
      var cv = doc.getElementById('layaCanvas');
      if (!cv) return 0;
      if (!doc.getElementById('__sgs-mp4-clean-style')) {
        var st = doc.createElement('style');
        st.id = '__sgs-mp4-clean-style';
        st.textContent = '.__sgs-mp4-hide{display:none!important}';
        doc.head.appendChild(st);
      }
      var hidden = 0;
      var kids = doc.body ? doc.body.children : [];
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i];
        if (!k || k === cv || k.contains(cv)) continue;
        var tag = (k.tagName || '').toUpperCase();
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'META' || tag === 'CANVAS') continue;
        if (!k.classList.contains('__sgs-mp4-hide')) { k.classList.add('__sgs-mp4-hide'); hidden++; }
      }
      // 画布所在容器内部的 fixed 浮层同样按插件面板处理
      if (doc.body) {
        var all = doc.body.querySelectorAll('div,section,aside');
        for (var j = 0; j < all.length && j < 2000; j++) {
          var el = all[j];
          if (el === cv || el.contains(cv) || cv.contains(el)) continue;
          var cs = null;
          try { cs = w.getComputedStyle(el); } catch (eCs) { cs = null; }
          if (!cs) continue;
          if (cs.position === 'fixed' && cs.display !== 'none' && cs.visibility !== 'hidden') {
            var z = parseInt(cs.zIndex, 10) || 0;
            if (z >= 100) { if (!el.classList.contains('__sgs-mp4-hide')) { el.classList.add('__sgs-mp4-hide'); hidden++; } }
          }
        }
      }
      return hidden;
    } catch (e) { return 0; }
  }
  // 后台隐藏实例未登录大厅，回放时 UserData.Self 会回落到内置的 replaySelf；其 userBrief 字段未初始化，
  // 部分对局在渲染卡牌标记 / 任务提示时会读取 UserData.Self.UserBrief.registerTime 并抛错。
  // 此处仅在隐藏实例的 Object.prototype 上提供按实例特征匹配的兜底 getter，不影响已有 userBrief 的对象。
  function primeReplayUserData(w) {
    try {
      if (!w || w.__sgsMp4BriefGuard) return w && w.__sgsMp4BriefGuard;
      var Obj = w.Object || Object;
      var Proto = w.Proxy || Proxy;
      var base = { registerTime: 0, userID: 0, nickname: '', level: 0, vipLevel: 0, dressItemIDs: {}, modeID2AthleticSeasonNum: {}, officialRankSimpleData: null };
      var stub = new Proto(base, {
        get: function (t, k) {
          if (k in t) return t[k];
          if (typeof k === 'symbol') return undefined;
          return 0;
        }
      });
      var guard = { hits: 0 };
      w.__sgsMp4BriefGuard = guard;
      Obj.defineProperty(Obj.prototype, 'userBrief', {
        configurable: true,
        enumerable: false,
        get: function () {
          try {
            if (this && Object.prototype.hasOwnProperty.call(this, 'clientId') && typeof this.event === 'function') {
              guard.hits++;
              return stub;
            }
          } catch (eG) { /* ignore */ }
          return undefined;
        },
        set: function (v) {
          try { Obj.defineProperty(this, 'userBrief', { value: v, writable: true, configurable: true, enumerable: true }); } catch (eS) { /* ignore */ }
        }
      });
      return guard;
    } catch (e) { return null; }
  }
  function findReplayUiInWin(w) {
    var refs = { nodes: [], scene: null, count: 0 };
    try {
      var st = w.Laya && w.Laya.stage;
      if (!st) return refs;
      function visit(node, depth) {
        if (!node || depth > 8) return;
        var cn = '';
        try { cn = (node.constructor && node.constructor.name) || ''; } catch (e) {}
        if (cn === 'ReplayOptBar' || cn === 'MatchReplayOptBar' || cn === 'AssistantWindow' ||
            cn === 'PromptLayer' || cn === 'TextPromptUI' || /Plugin/i.test(cn)) {
          refs.nodes.push(node);
        }
        if (cn === 'TableGameScene') refs.scene = node;
        var n = 0;
        try { n = node.numChildren || 0; } catch (e2) {}
        for (var i = 0; i < n; i++) {
          var c = null;
          try { c = node.getChildAt(i); } catch (e3) { c = null; }
          if (c) visit(c, depth + 1);
        }
      }
      visit(st, 0);
      if (refs.scene) {
        try { if (refs.scene.replayOptBar) refs.nodes.push(refs.scene.replayOptBar); } catch (e4) {}
        try { if (refs.scene.matchReplayOptBar) refs.nodes.push(refs.scene.matchReplayOptBar); } catch (e5) {}
      }
    } catch (e) {}
    return refs;
  }
  function hideReplayUiInWin(refs) {
    if (!refs) return 0;
    var changed = 0;
    try {
      for (var i = 0; i < refs.nodes.length; i++) {
        var n = refs.nodes[i];
        try { if (n && n.visible !== false) { n.visible = false; changed++; } } catch (e2) {}
      }
      if (refs.scene) {
        try { if (typeof refs.scene.HideReplayOptBar === 'function') refs.scene.HideReplayOptBar(); } catch (e0) {}
        try { if (refs.scene.optBarClickArea) refs.scene.optBarClickArea.visible = false; } catch (e1) {}
        try { if (refs.scene.replayOptBar) { if (refs.scene.replayOptBar.visible !== false) { changed++; } refs.scene.replayOptBar.visible = false; } } catch (e6) {}
        try { if (refs.scene.matchReplayOptBar) { if (refs.scene.matchReplayOptBar.visible !== false) { changed++; } refs.scene.matchReplayOptBar.visible = false; } } catch (e7) {}
      }
    } catch (e) {}
    refs.count += changed;
    return changed;
  }
  function muteFrameMedia(w) {
    try {
      var doc = w && w.document;
      if (doc) {
        var ms = doc.querySelectorAll('audio,video');
        for (var i = 0; i < ms.length; i++) { try { ms[i].muted = true; ms[i].volume = 0; } catch (e) {} }
      }
      if (w && w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true;
    } catch (e) {}
  }

  function installFrameHooks(w, snd) {
    try { w.__sgsMp4Snd = snd; } catch (eSetSnd) { /* ignore */ }
    // 捕获 iframe 内的 GameReplayManager（与主页面 installHooks 同一判据）
    try {
      var TP = w.Laya.Timer && w.Laya.Timer.prototype;
      if (TP && !TP.__sgsMp4Hooked) {
        var oLoop = TP.loop;
        TP.loop = function (delay, caller, method) {
          try {
            if (caller && typeof caller.replayStatus === 'number' &&
                typeof caller.onTimer === 'function' && typeof caller.StartReplay === 'function') {
              w.__SGS_MP4_RM__ = caller;
              // 隐藏实例无登录态：官方视角归属会退回“首个非机器人座位”（斗地主即 1 号位）。
              // 此处（StartReplay 内、首条记录下发前）把 WatchPlayerID 设为登录账号 uid，让官方归属选中“我”的座位。
              try { var wu = Number(w.__sgsMp4WatchUid) || 0; if (wu && Number(caller.WatchPlayerID) !== wu) caller.WatchPlayerID = wu; } catch (eWu) { /* ignore */ }
            }
          } catch (e) { /* ignore */ }
          return oLoop.apply(this, arguments);
        };
        TP.__sgsMp4Hooked = true;
      }
    } catch (e) { /* ignore */ }
    // 记录 iframe 内的音效事件（离线混音用），同时把实际播放音量压到 0
    try {
      var SM = w.Laya.SoundManager;
      if (SM && !SM.__sgsMp4SoundHooked) {
        var oPlay = SM.playSound;
        SM.playSound = function (url, loops, complete, soundClass, offset) {
          var ch = null;
          try { ch = oPlay.apply(this, arguments); } catch (e1) { ch = null; }
          try {
            if (ch) ch.volume = 0;
            var cur = w.__sgsMp4Snd || snd;
            if (cur && cur.logging) {
              var abs = (ch && ch.url) ? ch.url : String(url);
              var vol = (ch && typeof ch.volume === 'number') ? ch.volume : 1;
              var lp = (typeof loops === 'number') ? loops : 1;
              if (abs && abs !== 'undefined') {
                cur.events.push({ kind: 'play', t: Math.max(0, (w.__vt || 0) - cur.vt0), url: abs, vol: clamp(vol, 0, 1.5), loops: lp });
                if (ch && typeof ch.stop === 'function' && !ch.__sgsMp4StopHooked) {
                  ch.__sgsMp4StopHooked = true;
                  var oStop = ch.stop, chUrl = abs;
                  ch.stop = function () {
                    var cur2 = w.__sgsMp4Snd || cur;
                    if (cur2 && cur2.logging) cur2.events.push({ kind: 'stop', t: Math.max(0, (w.__vt || 0) - cur2.vt0), url: chUrl });
                    return oStop.apply(ch, arguments);
                  };
                }
              }
            }
          } catch (e2) { /* ignore */ }
          return ch;
        };
        SM.__sgsMp4SoundHooked = true;
      }
    } catch (e) { /* ignore */ }
  }

  // ================================================================ 座次校准（用回放引擎的真实 FixedViewId）
  // 游戏内部 Seat.Index 是 0-based 的服务器座位编号，而官方界面与规则判定使用的是 FixedViewId（1-based，按首座/行动顺序轮转）。
  // 例如 22 模式中 Seat.Index=0 的玩家可能是 FixedViewId=4（四号位/先手），直接用 Index+1 会错标成 1 号位/后手。
  // 这里在隐藏的同源游戏实例里加载一次回放，读取引擎结算出的 Seats[].FixedViewId（与官方 UI「X号位」完全一致）。
  // 快速路径（v3.4.0）：座次与先后手在回放记录里已有直接证据，无需启动隐藏游戏实例：
  //   1) logicmsg.ModeGameActionOrderListNotify（ProtoBufId 200485954，2v2 欢乐、军争等对局开局后都会下发）：
  //      gameUserActionOrderList[].actionOrderIndex 是 0-based 行动顺序，引擎 onModeGameActionorderListNotify
  //      据此写入 Seat.FixedViewId = actionOrderIndex + 1（并在该局内不再被普通轮转覆盖），是最高优先级证据。
  //   2) logicmsg.MsgFirstPhaseRole（ProtoBufId 2500360928）：仅给首座 seatId，按引擎 UpdateSeatFixedViewID 的规则
  //      从首座起按 Seat.Index 升序循环，依次给全场 N 个座位赋 FixedViewId=1..N。
  // 两条证据都缺失时才回退到隐藏引擎探针（probeSeatsForBuffer），保证冷门模式仍有兜底。
  var PID_ACTION_ORDER_NOTIFY = 200485954;
  var PID_FIRST_PHASE_ROLE = 2500360928;
  var SEAT_EVIDENCE_SCAN_RECORDS = 400;

  function scanReplaySeatEvidence(buf, head) {
    var out = { actionList: null, firstSeat: -1, scanned: 0 };
    if (!buf || !head || typeof head.recordOffset !== 'number') return out;
    var dv = new DataView(buf);
    var p = head.recordOffset, n = 0;
    while (p + 16 <= buf.byteLength && n < SEAT_EVIDENCE_SCAN_RECORDS) {
      var pid = dv.getUint32(p + 8, true);
      var ln = dv.getUint32(p + 12, true);
      p += 16;
      if (p + ln > buf.byteLength) break;
      n++;
      try {
        if (pid === PID_ACTION_ORDER_NOTIFY && !out.actionList) {
          var wb = wbMgr();
          if (wb && wb.root && typeof wb.root.lookupType === 'function') {
            var T = wb.root.lookupType('logicmsg.ModeGameActionOrderListNotify');
            var o = T.toObject(T.decode(new Uint8Array(buf, p, ln)), { long: false, defaults: true });
            var list = o && o.gameUserActionOrderList;
            if (list && list.length) {
              var arr = [];
              for (var i = 0; i < list.length; i++) {
                arr.push({
                  seatId: Number(list[i].actionSeatId) || 0,
                  fixedViewId: (Number(list[i].actionOrderIndex) || 0) + 1
                });
              }
              out.actionList = arr;
            }
          }
        } else if (pid === PID_FIRST_PHASE_ROLE && out.firstSeat < 0) {
          var wb2 = wbMgr();
          if (wb2 && wb2.root && typeof wb2.root.lookupType === 'function') {
            var TF = wb2.root.lookupType('logicmsg.MsgFirstPhaseRole');
            var of = TF.toObject(TF.decode(new Uint8Array(buf, p, ln)), { long: false, defaults: true });
            out.firstSeat = Number(of && of.seatId) || 0;
          }
        }
      } catch (eScan) { /* 单条消息解析失败不影响继续扫描 */ }
      p += ln;
      if (out.actionList) break;             // 行动顺序通知优先级最高，命中即可结束扫描
    }
    out.scanned = n;
    return out;
  }

  function resolveSeatsFast(buf, head, tb, uid) {
    try {
      if (!tb || !tb.seats || !tb.seats.length || !uid) return null;
      var self = null;
      for (var i = 0; i < tb.seats.length; i++) {
        if (String(tb.seats[i].userId) === String(uid)) { self = tb.seats[i]; break; }
      }
      if (!self) return null;
      var selfSeat = Number(self.seatId) || 0;
      var ev = scanReplaySeatEvidence(buf, head);
      if (ev.actionList && ev.actionList.length) {
        var fv = 0;
        for (var j = 0; j < ev.actionList.length; j++) {
          if (ev.actionList[j].seatId === selfSeat) { fv = ev.actionList[j].fixedViewId; break; }
        }
        if (fv > 0) {
          return { fixedViewId: fv, seatCount: ev.actionList.length, seatIndex: selfSeat, method: 'actionOrder', scanned: ev.scanned };
        }
      }
      if (ev.firstSeat >= 0) {
        var sorted = tb.seats.map(function (s) { return Number(s.seatId) || 0; }).sort(function (a, b) { return a - b; });
        var pos = sorted.indexOf(ev.firstSeat), selfPos = sorted.indexOf(selfSeat);
        if (pos >= 0 && selfPos >= 0) {
          return {
            fixedViewId: ((selfPos - pos + sorted.length) % sorted.length) + 1,
            seatCount: sorted.length, seatIndex: selfSeat, method: 'firstPhaseRole', scanned: ev.scanned
          };
        }
      }
      return null;
    } catch (e) { return null; }
  }

  function applyFastSeatInfo(vm, info) {
    if (!vm || !info || !(info.fixedViewId > 0)) return null;
    vm.seatLabel = info.fixedViewId + '号位';
    if (inGroup('happy', vm.rule)) vm.identity = identityOf(vm.rule, vm.figure, info);
    vm.fixedViewId = info.fixedViewId;
    vm.seatCount = info.seatCount || 0;
    vm.engineFigure = 0;
    return info;
  }

  var seatProbe = { frame: null, pump: null, win: null, ready: null, lastErr: '', warmed: false };

  function frameFindByCtor(w, name) {
    try {
      var st = w && w.Laya && w.Laya.stage;
      if (!st) return null;
      var found = null;
      function visit(node, depth) {
        if (!node || depth > 9 || found) return;
        var cn = '';
        try { cn = (node.constructor && node.constructor.name) || ''; } catch (e) { cn = ''; }
        if (cn === name) { found = node; return; }
        var n = 0;
        try { n = node.numChildren || 0; } catch (e2) { n = 0; }
        for (var i = 0; i < n; i++) {
          var c = null;
          try { c = node.getChildAt(i); } catch (e3) { c = null; }
          if (c) visit(c, depth + 1);
        }
      }
      visit(st, 0);
      return found;
    } catch (e) { return null; }
  }
  function frameFindExit(w) {
    try {
      var st = w && w.Laya && w.Laya.stage;
      if (!st) return null;
      var found = null, seen = 0;
      function visit(node, depth) {
        if (!node || depth > 12 || found) return;
        seen++; if (seen > 15000) return;
        try { if (typeof node.confirmQuitReplay === 'function') { found = node; return; } } catch (e) {}
        var n = 0; try { n = node.numChildren || 0; } catch (e2) { n = 0; }
        for (var i = 0; i < n; i++) { var c = null; try { c = node.getChildAt(i); } catch (e3) { c = null; } if (c) visit(c, depth + 1); }
      }
      visit(st, 0);
      return found;
    } catch (e) { return null; }
  }
  function readFrameSeats(w) {
    try {
      var scene = frameFindByCtor(w, 'TableGameScene');
      if (!scene) return null;
      var ctx = scene.gameManager || null;
      var list = (ctx && ctx.Seats) || scene.seats || null;
      if (!list || !list.length) return null;
      var out = [];
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (!s) continue;
        var uid = '';
        try { uid = s.PlayerInfo ? String(s.PlayerInfo.ClientId || '') : ''; } catch (e) {}
        out.push({
          Index: Number(s.Index) || 0,
          FixedViewId: Number(s.FixedViewId) || 0,
          Figure: Number(s.Figure) || 0,
          uid: uid,
          isSelf: !!s.IsSelf
        });
      }
      return out;
    } catch (e) { return null; }
  }
  function frameStopReplay(w) {
    try {
      var rm = w && w.__SGS_MP4_RM__;
      if (rm && rm.replayStatus === 1 && typeof rm.StopReplay === 'function') rm.StopReplay();
    } catch (e) {}
    try {
      var ex = frameFindExit(w);
      if (ex && typeof ex.confirmQuitReplay === 'function') { ex.confirmQuitReplay(); return true; }
    } catch (e1) {}
    try {
      var sc = frameFindByCtor(w, 'TableGameScene');
      var ctx = sc && sc.gameManager;
      if (ctx && typeof ctx.LeaveGameScene === 'function') { ctx.LeaveGameScene(); return true; }
    } catch (e2) {}
    return false;
  }
  function destroySeatProbe() {
    try { if (seatProbe.pump) seatProbe.pump.stop(); } catch (e) {}
    try { if (seatProbe.frame && seatProbe.frame.parentNode) seatProbe.frame.parentNode.removeChild(seatProbe.frame); } catch (e2) {}
    seatProbe.frame = null; seatProbe.pump = null; seatProbe.win = null; seatProbe.ready = null;
  }
  async function ensureSeatProbe() {
    if (seatProbe.win && seatProbe.frame && seatProbe.frame.isConnected && frameReady(seatProbe.win)) return seatProbe.win;
    if (seatProbe.ready) return seatProbe.ready;
    seatProbe.ready = (async function () {
      var f = createSilentFrame();
      f.id = 'sgs-mp4-probe-frame';
      var pump = createFramePump(f);
      seatProbe.frame = f; seatProbe.pump = pump;
      var w = null, t0 = performance.now(), lastGoClick = 0;
      for (;;) {
        try {
          w = f.contentWindow;
          if (w && w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true;
          if (frameReady(w)) break;
          // v1.3：与后台渲染实例一致，“进入游戏”按钮按 1.5 秒间隔重试点击（首次点击可能早于页面脚本绑定而落空）
          if (w && w.document && performance.now() - t0 > 1200 && performance.now() - lastGoClick > 1500) {
            var b = w.document.getElementById('goInGameBtn');
            if (b && b.offsetParent !== null) { lastGoClick = performance.now(); try { b.click(); } catch (eB) {} }
          }
        } catch (e0) {}
        if (performance.now() - t0 > 150000) throw new Error('座次校准引擎载入超时');
        await waitTick(100);
      }
      muteFrameMedia(w);
      primeReplayUserData(w);
      installFrameHooks(w, { events: [], vt0: 0, logging: false });
      await waitTick(600);
      muteFrameMedia(w);
      seatProbe.win = w;
      return w;
    })().catch(function (e) {
      seatProbe.lastErr = errText(e);
      destroySeatProbe();
      throw e;
    });
    return seatProbe.ready;
  }
  function warmSeatProbe() {
    if (seatProbe.warmed || seatProbe.win || seatProbe.ready) return;
    if (!gameReady() || state.busy) return;
    try { if (currentSceneName() === 'TableGameScene') return; } catch (e) { return; }
    // 页面生命周期内只自动预热一次；失败则等用户选择战绩时按需重试，避免后台无限重试
    seatProbe.warmed = true;
    ensureSeatProbe().catch(function () {});
  }
  async function probeSeatsForBuffer(buf, uid) {
    var lastErr = null;
    for (var attempt = 0; attempt < 2; attempt++) {
      try {
        var w = await ensureSeatProbe();
        muteFrameMedia(w);
        if (sceneNameInWin(w) === 'TableGameScene') {
          frameStopReplay(w);
          try { await waitFor(function () { return sceneNameInWin(w) !== 'TableGameScene'; }, 6000, 'leave', 100); } catch (eL) {}
        }
        var dst = new w.Uint8Array(buf.byteLength);
        dst.set(new Uint8Array(buf));
        try { w.__sgsMp4WatchUid = Number(uid) || 0; } catch (eWu1) { /* ignore */ }
        try { w.Sgs.PlayLocalRecord(dst.buffer); } catch (ePlay) { throw new Error('启动座次校准回放失败：' + errText(ePlay)); }
        var t0 = performance.now(), seats = null;
        for (;;) {
          muteFrameMedia(w);
          if (sceneNameInWin(w) === 'TableGameScene') {
            var st = readFrameSeats(w);
            if (st && st.length) {
              var self = null;
              for (var i = 0; i < st.length; i++) if (String(st[i].uid) === String(uid)) { self = st[i]; break; }
              if (!self) for (var j = 0; j < st.length; j++) if (st[j].isSelf) { self = st[j]; break; }
              if (self && self.FixedViewId > 0) { seats = st; break; }
              // 个别模式没有 FixedViewId（如特殊活动），等 2.5 秒仍为 0 时也返回座位表，避免卡死
              if (performance.now() - t0 > 2500) { seats = st; break; }
            }
          }
          if (performance.now() - t0 > 18000) break;
          await sleep(70);
        }
        try { frameStopReplay(w); } catch (eS) {}
        try { await waitFor(function () { return sceneNameInWin(w) !== 'TableGameScene'; }, 5000, 'leave', 100); } catch (eL2) {}
        if (seats && seats.length) {
          // 用完即销毁隐藏实例，避免常驻占用 CPU；下次选择时按需重新载入（约数秒）
          seatProbe.warmed = true;
          destroySeatProbe();
          return seats;
        }
        throw new Error('未能从回放引擎读取到座次');
      } catch (e) {
        lastErr = e;
        destroySeatProbe();
      }
    }
    throw lastErr || new Error('座次校准失败');
  }
  function seatInfoFromList(seats, uid) {
    if (!seats || !seats.length) return null;
    var self = null;
    for (var i = 0; i < seats.length; i++) if (String(seats[i].uid) === String(uid)) { self = seats[i]; break; }
    if (!self) for (var j = 0; j < seats.length; j++) if (seats[j].isSelf) { self = seats[j]; break; }
    if (!self) return null;
    // Seats 数组可能包含空座位（2v2 牌桌有 8 个座位槽），FixedViewId 只分配给本局实际入座的 N 个玩家（1..N）
    var active = 0;
    for (var k = 0; k < seats.length; k++) if (Number(seats[k].FixedViewId) > 0) active++;
    return { fixedViewId: Number(self.FixedViewId) || 0, seatCount: active || seats.length, seatIndex: Number(self.Index) || 0, engineFigure: Number(self.Figure) || 0 };
  }
  function applySeatInfoToVM(vm, seats, uid) {
    var info = seatInfoFromList(seats, uid);
    if (!info) return null;
    if (info.fixedViewId > 0) vm.seatLabel = info.fixedViewId + '号位';
    if (inGroup('happy', vm.rule)) vm.identity = identityOf(vm.rule, vm.figure, info);
    vm.fixedViewId = info.fixedViewId;
    vm.seatCount = info.seatCount;
    vm.engineFigure = info.engineFigure;
    return info;
  }

  // ================================================================ 后台渲染实例池（预热 / 停泊 / 复用）
  // v3.4.0：隐藏实例的冷启动（载入完整游戏客户端）本身会带来数秒主线程卡顿，是「边玩边导」卡顿的主要来源。
  // 因此在大厅空闲时提前载入一次隐藏实例，载入完成后立即停泊：停止 rAF 泵、还原时钟、静音、冻结回放，
  // 停泊期间不驱动 Laya 帧循环，只保留内存；开始后台导出时直接唤醒复用，省去冷启动等待与卡顿。
  // 导出完成后同样停泊 90 秒供连续导出复用，超时释放内存。
  var bgEngine = { frame: null, win: null, pump: null, parked: false, booting: null, prewarmTried: false, destroyTimer: 0, onProgress: null, lastCb: null, recordsSeenAt: 0, gen: 0, bootAbort: null, prewarmFails: 0, prewarmRetryAt: 0 };

  function bgEngineAlive() {
    return !!(bgEngine.frame && bgEngine.frame.isConnected && bgEngine.win && bgEngine.win.document && frameReady(bgEngine.win));
  }
  function destroyBgEngine() {
    try { if (bgEngine.destroyTimer) clearTimeout(bgEngine.destroyTimer); } catch (e0) {}
    bgEngine.destroyTimer = 0;
    try { if (bgEngine.pump) bgEngine.pump.stop(); } catch (e1) {}
    try {
      if (bgEngine.win) {
        bgEngine.win.requestAnimationFrame = function () { return 0; };
        if (bgEngine.win.__sgsOrigDateNow) bgEngine.win.Date.now = bgEngine.win.__sgsOrigDateNow;
      }
    } catch (e2) {}
    try { if (bgEngine.frame && bgEngine.frame.parentNode) bgEngine.frame.parentNode.removeChild(bgEngine.frame); } catch (e3) {}
    bgEngine.gen++;
    bgEngine.frame = null; bgEngine.win = null; bgEngine.pump = null; bgEngine.parked = false; bgEngine.booting = null; bgEngine.onProgress = null; bgEngine.lastCb = null; bgEngine.bootAbort = null;
  }
  function parkBgEngine(reason) {
    if (!bgEngineAlive()) { destroyBgEngine(); return; }
    var w = bgEngine.win;
    try { if (bgEngine.pump && bgEngine.pump.lastCb) bgEngine.lastCb = bgEngine.pump.lastCb; } catch (eCb) {}
    try { if (bgEngine.pump) bgEngine.pump.stop(); } catch (e0) {}
    try {
      // 冻结 rAF 队列与虚拟时钟：没有帧驱动后舞台不再渲染/推进逻辑，只保留静态内存；
      // 挂起的 Laya 主循环回调由 freezeFrameRaf 保存，唤醒时重新入队以推进「退出上一局回放 → 进入新回放」的场景切换
      freezeFrameRaf(w);
      if (w.__sgsOrigDateNow) w.Date.now = w.__sgsOrigDateNow;
      muteFrameMedia(w);
      if (w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true;
      if (w.__sgsMp4Snd) w.__sgsMp4Snd.logging = false;
    } catch (e1) {}
    bgEngine.parked = true;
    if (bgEngine.destroyTimer) { try { clearTimeout(bgEngine.destroyTimer); } catch (e2) {} bgEngine.destroyTimer = 0; }
    if (reason === 'afterExport') {
      bgEngine.destroyTimer = setTimeout(function () { destroyBgEngine(); }, 90000);
    }
  }
  function resumeBgEngine() {
    if (!bgEngineAlive()) return null;
    if (bgEngine.destroyTimer) { try { clearTimeout(bgEngine.destroyTimer); } catch (e0) {} bgEngine.destroyTimer = 0; }
    var w = bgEngine.win, f = bgEngine.frame;
    try { if (w.__sgsOrigDateNow) w.Date.now = w.__sgsOrigDateNow; } catch (e1) {}
    var pump = createFramePump(f);
    pump.attach();
    // 离线步进结束后 Laya 不会再主动登记下一帧；用停泊前记录的主循环回调重新点火，恢复隐藏实例的场景推进
    try {
      var wq = w.__sgsRafPump;
      if (wq && wq.q && wq.q.length === 0 && bgEngine.lastCb) wq.q.push({ id: wq.id++, cb: bgEngine.lastCb });
    } catch (eSeed) {}
    bgEngine.pump = pump;
    bgEngine.parked = false;
    return w;
  }
  async function ensureBgEngine(onProgress, bootAbort) {
    if (onProgress) bgEngine.onProgress = onProgress;
    if (bootAbort) bgEngine.bootAbort = bootAbort;
    if (bgEngineAlive()) {
      if (bgEngine.parked) resumeBgEngine();
      else if (bgEngine.pump) { bgEngine.pump.paused = false; try { bgEngine.pump.syncChan(); } catch (eSync0) {} }
      muteFrameMedia(bgEngine.win);
      sanitizeFrameDom(bgEngine.win);
      primeReplayUserData(bgEngine.win);
      return { frame: bgEngine.frame, win: bgEngine.win, pump: bgEngine.pump, reused: true };
    }
    if (bgEngine.booting) {
      // v1.3：boot 还在等，但对应 iframe 已被移出文档（取消收尾等）→ 该 boot 已失效，不能把它的 promise 交给调用方空等到超时
      if (bgEngine.frame && bgEngine.frame.isConnected) return bgEngine.booting;
      bgEngine.booting = null;
      try { if (bgEngine.frame && bgEngine.frame.parentNode) bgEngine.frame.parentNode.removeChild(bgEngine.frame); } catch (eOldF) {}
      bgEngine.frame = null; bgEngine.pump = null;
    }
    var myGen = ++bgEngine.gen;
    bgEngine.booting = (async function () {
      var f = createSilentFrame();
      f.id = 'sgs-mp4-render-frame';
      var pump = createFramePump(f);
      bgEngine.frame = f; bgEngine.pump = pump; bgEngine.parked = false;
      var w = null, t0 = performance.now(), lastUi = 0, lastGoClick = 0, loginSince = 0;
      function bootAborted() {
        if (bgEngine.gen !== myGen) return true;
        try { if (bgEngine.bootAbort && bgEngine.bootAbort()) return true; } catch (eAb) { /* ignore */ }
        return false;
      }
      for (;;) {
        if (bootAborted()) throw makeCancelError();
        try {
          w = f.contentWindow;
          if (w && w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true;
          if (frameReady(w)) break;
          var el0 = performance.now() - t0;
          // v1.3：“进入游戏”按钮不再只点一次——页面脚本尚未绑定点击处理时首次点击会落空，
          // 旧实现点击一次后即不再重试，实例会一直停在登录页直到 150 秒超时。改为每 1.5 秒重试点击。
          if (w && w.document && el0 > 1200 && performance.now() - lastGoClick > 1500) {
            var gbtn = w.document.getElementById('goInGameBtn');
            if (gbtn && gbtn.offsetParent !== null) { lastGoClick = performance.now(); try { gbtn.click(); } catch (eBtn) { /* ignore */ } }
          }
          if (w && w.document && el0 > 5000) {
            var inLogin = false;
            try { inLogin = String(w.location.href).indexOf('/login/') >= 0; } catch (eLoc) { inLogin = false; }
            if (inLogin) loginSince = loginSince || performance.now(); else loginSince = 0;
            // 停在登录页超过 30 秒（期间已多次点击“进入游戏”）：自动登录未生效，给出可操作提示，不再空等 150 秒
            if (loginSince && performance.now() - loginSince > 30000) {
              var eLogin = new Error('后台渲染实例无法自动登录：请先在游戏页面退出登录并重新登录，再重试导出');
              eLogin.__noRetry = true;
              throw eLogin;
            }
          }
        } catch (e0) {
          if (e0 && (e0.__cancel || e0.__noRetry)) throw e0;
          /* 跨导航瞬间可能抛错 */
        }
        var el = performance.now() - t0;
        if (el > 150000) {
          var diag = '';
          try {
            diag = '（地址 ' + String(w.location.href).slice(-48) + '，Sgs=' + (typeof w.Sgs) +
              '，preloaded=' + !!(w.Sgs && w.Sgs.preloaded) + '，parseConfiged=' + !!(w.Sgs && w.Sgs.parseConfiged) +
              '，canvas=' + !!(w.document && w.document.getElementById('layaCanvas')) + '）';
          } catch (eDiag) { /* ignore */ }
          throw new Error('后台渲染引擎载入超时，请刷新页面后重试' + diag);
        }
        if (el - lastUi > 500) {
          lastUi = el;
          if (bgEngine.onProgress) { try { bgEngine.onProgress(el); } catch (ePg) {} }
        }
        // 隐藏标签页的 setTimeout 会被节流（长时间隐藏后降为每分钟一次），轮询改用 waitTick（MessageChannel 计时）
        await waitTick(100);
      }
      muteFrameMedia(w);
      sanitizeFrameDom(w);
      primeReplayUserData(w);
      try { w.Laya.SoundManager.muted = true; } catch (e1) { /* ignore */ }
      try { w.__sgsOrigDateNow = w.Date.now; } catch (e2) { /* ignore */ }
      bgEngine.win = w;
      await waitTick(500);
      if (bootAborted()) throw makeCancelError();
      muteFrameMedia(w);
      if (bgEngine.gen === myGen) bgEngine.booting = null;
      return { frame: f, win: w, pump: pump, reused: false };
    })().catch(function (e) {
      if (bgEngine.gen === myGen) {
        bgEngine.booting = null;
        bgEngine.bootAbort = null;
        destroyBgEngine();
      }
      throw e;
    });
    return bgEngine.booting;
  }
  function maybePrewarmBgEngine() {
    if (bgEngineAlive() || bgEngine.booting || state.busy) return;
    var now0 = performance.now();
    if (bgEngine.prewarmTried) {
      // v1.3：预热失败（超时 / 未登录等）后 30 秒允许再预热，最多两次；仍然失败则不再自动预热，导出时按需冷启动
      if (!bgEngine.prewarmRetryAt || now0 < bgEngine.prewarmRetryAt || bgEngine.prewarmFails >= 2) return;
      bgEngine.prewarmRetryAt = 0;
    }
    if (!gameReady() || !inLobby() || totalRecordCount() <= 0) return;
    if (ui.loading || ui.selBusy) return;
    var now = now0;
    if (!bgEngine.recordsSeenAt) bgEngine.recordsSeenAt = now;
    // 列表出现后的前 3 秒是用户最可能在面板里连续点选战绩的时段，此时不启动隐藏实例预热，避免冷启动抢占主线程；
    // 另外要求至少 2 秒没有键鼠输入，用户正在操作时一律让路。前台空闲后预热，载入完成即停泊（不占 CPU）。
    if (now - bgEngine.recordsSeenAt < 3000) return;
    if (lastUserInputAt && now - lastUserInputAt < 2000) return;
    bgEngine.prewarmTried = true;
    ensureBgEngine(null).then(function () {
      if (!state.busy) parkBgEngine('prewarm');
    }).catch(function () {
      // 预热失败不影响正常使用，导出时会重新按需载入；记录失败次数并安排一次冷却后的重试
      bgEngine.prewarmFails = (bgEngine.prewarmFails || 0) + 1;
      bgEngine.prewarmRetryAt = performance.now() + 30000;
    });
  }

  async function doExportBackground() {
    if (state.busy) return;
    if (!ui.selInfo || !ui.selInfo.buf) return;
    var opt = {
      quality: (QUALITY[ui.quality] ? ui.quality : 'high'),
      speed: (SPEEDS.indexOf(Number(ui.speed)) >= 0 ? Number(ui.speed) : 1),
      audio: !!ui.audio,
      fps: normalizeFps(ui.fps),
      format: normalizeFormat(ui.format),
      codecPref: (ui.codecPref === 'avc' || ui.codecPref === 'vp9') ? ui.codecPref : 'auto',
      audioKbps: (AUDIO_KBPS_OPTIONS.indexOf(Number(ui.audioKbps)) >= 0 ? Number(ui.audioKbps) : DEFAULT_AUDIO_KBPS),
      tailMs: Math.round((TAIL_OPTIONS.indexOf(Number(ui.tailSec)) >= 0 ? Number(ui.tailSec) : DEFAULT_TAIL_SEC) * 1000)
    };
    var fmtPre = formatInfo(opt.format);
    if (opt.codecPref === 'avc' && !fmtPre.canAvc) opt.codecPref = 'auto';
    if (opt.codecPref === 'vp9' && !fmtPre.canVp9) opt.codecPref = 'auto';
    var fmt = formatInfo(opt.format);
    var rec = ui.selInfo.rec;
    var buf = ui.selInfo.buf;
    state.busy = true;
    state.cancel = false;
    state.lastResult = null;
    state.lastError = null;
    state.lastErrorStack = '';
    setResultIdle('正在导出，完成后在此显示结果');
    updateControls();
    var frame = null;
    var pump = null;
    var venc = null;
    var audioOn = false;
    var exportOk = false;
    var w = null;
    var snd = { events: [], vt0: 0, logging: false };
    try {
      var tWall0 = performance.now();
      showPhase('preparing', '正在载入后台渲染引擎…');
      setProgress(2, '正在载入后台渲染引擎…');
      var head = ui.selInfo.head || parseHead(buf);
      var totalMs = replayTotalMs(head, buf);

      // 1) 取用后台渲染实例：优先唤醒大厅预热的停泊实例（秒开、无冷启动卡顿）；没有预热实例时才按需冷启动
      var bootProgress = function (bootEl) {
        if (state.cancel) return;
        var pct = 2 + Math.min(6, bootEl / 1000 * 0.4);
        setProgress(pct, '正在载入后台渲染引擎… ' + Math.round(bootEl / 1000) + ' 秒');
      };
      var cancelBoot = function () { return !!state.cancel; };
      // v1.3：实例载入偶发超时不再直接报错——销毁后冷启动重试一次（取消与“无法自动登录”不重试）
      var eng = null;
      for (var bootTry = 0; bootTry < 2; bootTry++) {
        try { eng = await ensureBgEngine(bootProgress, cancelBoot); break; }
        catch (eBoot) {
          if (state.cancel || (eBoot && eBoot.__cancel)) throw makeCancelError();
          if (bootTry >= 1 || (eBoot && eBoot.__noRetry)) throw eBoot;
          try { destroyBgEngine(); } catch (eDest0) { /* ignore */ }
          showPhase('preparing', '正在重新载入后台渲染引擎…');
          setProgress(2, '正在重新载入后台渲染引擎…');
          await waitTick(400);
        }
      }
      if (state.cancel) throw makeCancelError();
      if (bgEngine.win === eng.win && bgEngine.parked) { resumeBgEngine(); eng.frame = bgEngine.frame; eng.win = bgEngine.win; eng.pump = bgEngine.pump; }
      frame = eng.frame; pump = eng.pump; w = eng.win;
      state.bgEngineReused = !!eng.reused;
      bgEngine.onProgress = null;
      if (eng.reused) setProgress(8, '已复用后台渲染引擎，正在准备编码…');
      else setProgress(8, '渲染引擎已就绪，正在准备编码…');
      muteFrameMedia(w);
      sanitizeFrameDom(w);
      primeReplayUserData(w);
      try { if (w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true; } catch (e1) { /* ignore */ }
      // 复用实例可能仍停留在上一局回放的结算/回放场景，先退出再启动新回放
      try {
        if (sceneNameInWin(w) === 'TableGameScene' || (w.__SGS_MP4_RM__ && w.__SGS_MP4_RM__.replayStatus === 1)) {
          frameStopReplay(w);
          try { await waitFor(function () { return sceneNameInWin(w) !== 'TableGameScene'; }, 4000, 'leave', 100); } catch (eLeave) {
            try { frameStopReplay(w); } catch (eStop2) {}
            try { await waitFor(function () { return sceneNameInWin(w) !== 'TableGameScene'; }, 4000, 'leave', 100); } catch (eLeave2) {}
          }
          if (sceneNameInWin(w) === 'TableGameScene') {
            // v1.2：复用实例退不出上一局场景（停在 STOP / 结算面板占位）时，销毁并冷启动一台干净实例，
            // 避免带着旧场景直接 PlayLocalRecord 后卡到“后台回放场景进入超时，请刷新页面后重试”
            try { destroyBgEngine(); } catch (eDes0) {}
            var engFresh = await ensureBgEngine(function (bootEl) {
              if (state.cancel) return;
              setProgress(2 + Math.min(6, bootEl / 1000 * 0.4), '正在载入后台渲染引擎… ' + Math.round(bootEl / 1000) + ' 秒');
            });
            if (state.cancel) throw makeCancelError();
            eng = engFresh;
            frame = engFresh.frame; pump = engFresh.pump; w = engFresh.win;
            state.bgEngineReused = false;
            muteFrameMedia(w);
            sanitizeFrameDom(w);
            primeReplayUserData(w);
            try { if (w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true; } catch (e1c) { /* ignore */ }
          }
        }
      } catch (eLeave0) { /* ignore */ }
      var cv = w.document.getElementById('layaCanvas');
      var W = cv.width, H = cv.height;
      if (!W || !H || W < 320 || H < 180) throw new Error('后台渲染画布尺寸异常');
      var q = QUALITY[opt.quality] || QUALITY.high;
      var bitrate = Math.round(q.mbps * 1000000);
      var fps = opt.fps;
      var vpick = await pickVideoConfig(W, H, bitrate, fps, opt.codecPref, fmt.key);
      var acfg = opt.audio ? await pickAudioConfig(opt.audioKbps, fmt.key) : null;
      state.codecLabel = vpick.label;
      var muxer = createOutputMuxer(fmt, fps, W, H, vpick, acfg);
      var encErr = null;
      venc = new VideoEncoder({
        output: function (chunk, meta) {
          try { muxer.addVideoChunk(chunk, meta); } catch (e) { encErr = e; }
        },
        error: function (e) { encErr = e; }
      });
      venc.configure(Object.assign({}, vpick.config, { width: W, height: H, bitrate: bitrate, framerate: fps }));

      // 2) 在隐藏 iframe 内启动回放（主页面场景完全不动）；v1.3：45 秒内未进入回放场景时销毁当前实例、冷启动新实例重试一次
      var rm = null;
      var playErr = null;
      for (var playTry = 0; playTry < 2; playTry++) {
        installFrameHooks(w, snd);
        setProgress(5, '正在准备对局数据…');
        var dst = new w.Uint8Array(buf.byteLength);
        dst.set(new Uint8Array(buf));
        // 隐藏实例没有登录态：把本账号 uid 交给帧钩子作为 WatchPlayerID，官方视角归属才会按“我”的座位（而非 1 号位）
        try { w.__sgsMp4WatchUid = userId(); } catch (eWu2) { /* ignore */ }
        try { w.Sgs.PlayLocalRecord(dst.buffer); } catch (ePlay) { throw new Error('启动回放失败：' + errText(ePlay)); }
        rm = null;
        var tPlay0 = performance.now();
        var enteredScene = false;
        for (;;) {
          if (state.cancel) throw makeCancelError();
          try {
            rm = w.__SGS_MP4_RM__;
            if (rm && rm.replayStatus === 1 && sceneNameInWin(w) === 'TableGameScene') { enteredScene = true; break; }
          } catch (e2) { /* ignore */ }
          if (performance.now() - tPlay0 > 45000) break;
          await waitTick(80);
        }
        if (enteredScene) { playErr = null; break; }
        var stDiag = '';
        try {
          stDiag = '当前场景 ' + sceneNameInWin(w) + '，回放状态 ' + (w.__SGS_MP4_RM__ ? w.__SGS_MP4_RM__.replayStatus : '无') +
            '，虚拟时钟 ' + (w.__vt ? '已冻结' : '正常') + '，标签页' + (isPageHidden() ? '隐藏' : '可见') + '，渲染泵' + ((pump && pump.chanOn) ? '通道驱动' : '定时器驱动');
        } catch (eDiag0) { /* ignore */ }
        playErr = new Error('后台回放场景进入超时，请刷新页面后重试' + (stDiag ? '（' + stDiag + '）' : ''));
        if (playTry >= 1) break;
        showPhase('preparing', '正在重新载入后台渲染引擎…');
        setProgress(3, '正在重新载入后台渲染引擎…');
        try { destroyBgEngine(); } catch (eDest1) { /* ignore */ }
        await waitTick(400);
        var engRt = await ensureBgEngine(bootProgress, cancelBoot);
        if (state.cancel) throw makeCancelError();
        frame = engRt.frame; pump = engRt.pump; w = engRt.win;
        state.bgEngineReused = false;
        muteFrameMedia(w);
        sanitizeFrameDom(w);
        primeReplayUserData(w);
        try { if (w.Laya && w.Laya.SoundManager) w.Laya.SoundManager.muted = true; } catch (e1d) { /* ignore */ }
      }
      if (playErr) throw playErr;
      // 回放计时器在 StartReplay 内立即启动，场景加载期间可能已消耗开场数秒；场景就绪后先暂停，稍后在虚拟时钟下用 Replay() 回到第 0 秒
      try { if (rm && rm.replayStatus === 1 && typeof rm.Pause === 'function') rm.Pause(); } catch (ePause2) { /* ignore */ }
      // 3) 先让暂停中的回放场景在真实 rAF 下稳定约 0.3 秒（回放时钟不前进），再停掉 rAF 泵，切换虚拟时钟逐帧步进
      await waitTick(300);
      pump.paused = true;
      try { pump.syncChan(); } catch (eSync1) { /* ignore */ }
      muteFrameMedia(w);
      sanitizeFrameDom(w);
      var cleanRefs = findReplayUiInWin(w);
      var replayUiTotal = hideReplayUiInWin(cleanRefs);
      try { if (w.__sgsRafPump) w.__sgsRafPump.q.length = 0; } catch (eQ) { /* ignore */ }
      freezeFrameRaf(w);
      try { if (!w.__sgsOrigDateNow) w.__sgsOrigDateNow = w.Date.now; } catch (eOrigDate) {}
      w.__vt = w.Date.now();
      w.Date.now = function () { return w.__vt; };
      // 回到第 0 秒：官方“重播”入口会重置 playedTime/timeCount 并从首条记录重新下发，保证成片包含完整开场
      try { if (rm && typeof rm.Replay === 'function') rm.Replay(); } catch (eReplay0) { /* ignore */ }
      try { cleanRefs = findReplayUiInWin(w); replayUiTotal += hideReplayUiInWin(cleanRefs); } catch (eCleanR) { /* ignore */ }
      snd.vt0 = w.__vt;
      snd.events = [];
      snd.logging = true;
      // 步进开始时已在播放的背景音乐：记一条 t=0 的循环事件
      try {
        var mch = w.Laya.SoundManager && w.Laya.SoundManager._musicChannel;
        if (mch && mch.url && !mch.isStopped) {
          snd.events.push({ kind: 'play', t: 0, url: mch.url, vol: (typeof mch.volume === 'number' ? mch.volume : 1), loops: 0 });
        }
      } catch (e4) { /* ignore */ }

      var speed = opt.speed || 1;
      var dt = (1000 / fps) * speed;
      // 兜底清零：即使 Replay() 不可用，也从 0 起算，避免把加载期间消耗的时间算进成片
      try { rm.playedTime = 0; rm.timeCount = 0; } catch (eRew0) { /* ignore */ }
      // v1.2 回放时钟与官方 100 ms 定时器解耦：
      // 官方 onTimer 由 Laya.Timer.loop(loop=100ms) 调度，虚拟时钟一帧只前进 dt（1× 时 33.3ms），
      // 定时器每 3 帧（2× 时每 2 帧）才触发一次且 Laya.Timer 每帧最多补发一次；旧实现把 speed 设为 dt/loop 补偿，
      // 结果 1× 时 playedTime 每 3 帧只加 33.3ms（只走成片时间的 1/3），回放到不了终局，撞上 maxFrames 后被静默截断保存。
      // 现清掉回放定时器，每帧把 playedTime 直接设为确定的媒体时间并调用 checkAndPlayNext 下发到期记录
      // （顺序与官方一致：先下发记录、再渲染本帧）；STOP 之后不再调用，避免重放末条记录。
      var replayManualClock = false;
      try {
        if (rm && typeof rm.checkAndPlayNext === 'function') {
          if (rm.replayTimer && typeof rm.replayTimer.clear === 'function') rm.replayTimer.clear(rm, rm.onTimer);
          rm.speed = 1;
          replayManualClock = true;
        }
      } catch (eTim0) { replayManualClock = false; }
      if (!replayManualClock) {
        try { rm.speed = dt / (Number(rm.loop) || 100); } catch (eSpd) { /* ignore */ }
        try { if (rm.replayStatus === 2 && typeof rm.Continue === 'function') rm.Continue(); } catch (eCont) { /* ignore */ }
      }
      var framesGrace = Math.max(1, Math.round(opt.tailMs / dt));
      var maxFrames = Math.max(60, Math.ceil((totalMs + 30000) / dt)) + framesGrace + 30;
      var frameNo = 0, endAt = -1, outFrame = 0, endByLastRecord = false;
      var tRender0 = performance.now();
      var pacer = createBackgroundPacer();
      var stepCostSum = 0, stepCostMax = 0;
      showPhase('rendering', '正在后台渲染…');
      // v1.2 空白帧守卫参数与最近一帧正常画面的快照（空白期间用它替代纯黑帧，时间轴保持不变）
      var BLANK_HOLD_MS = 4000;
      var blankSnap = null, blankSnapCtx = null, blankFreezeFrames = 0, blankHoldEvents = 0, blankHoldMs = 0, lastEncodedBlank = false;
      function rememberGoodFrame(srcCv) {
        try {
          if (!blankSnap) {
            blankSnap = w.document.createElement('canvas');
            blankSnap.width = W; blankSnap.height = H;
            blankSnapCtx = blankSnap.getContext('2d');
          }
          if (blankSnapCtx && ((frameNo % 6) === 0 || lastEncodedBlank)) blankSnapCtx.drawImage(srcCv, 0, 0, W, H);
          lastEncodedBlank = false;
        } catch (eSnap) { /* ignore */ }
      }
      for (;;) {
        if (state.cancel) throw makeCancelError();
        if (encErr) throw encErr;
        var stepT0 = performance.now();
        if (replayManualClock) {
          try {
            rm.playedTime = frameNo * dt;
            if (rm.replayStatus === 1) rm.checkAndPlayNext(rm.playedTime);
          } catch (eClock) { throw new Error('回放记录下发失败：' + errText(eClock)); }
        }
        w.__vt += dt;
        w.Laya.stage._loop();
        // 重播/开场阶段回放操作条会延迟重建并带淡出动画：前 60 帧逐帧复查并隐藏，之后每 60 帧复查新增节点
        if (frameNo < 60 || (frameNo % 60) === 0) { cleanRefs = findReplayUiInWin(w); replayUiTotal += hideReplayUiInWin(cleanRefs); }
        // v1.2 空白帧守卫：整幅画面纯黑时不把黑帧写进成片。
        // 阶段一：冻结回放时钟只驱动帧循环最多 BLANK_HOLD_MS，等待画面自行恢复（恢复后本帧按正常路径重录）；
        // 阶段二：仍未恢复时保持时间轴不变，用最近一帧正常画面替代本帧，并在结果中如实计数；无可替代或超上限则中止导出。
        var frameBlank = (outFrame > 0 && rm.replayStatus === 1) ? isBlankCanvas(cv) : false;
        if (frameBlank) {
          blankHoldEvents++;
          var holdT0 = performance.now();
          while (performance.now() - holdT0 < BLANK_HOLD_MS) {
            if (state.cancel) throw makeCancelError();
            if (encErr) throw encErr;
            await yieldTask();
            try { w.Laya.stage._loop(); } catch (eHold0) { break; }
            if (!isBlankCanvas(cv)) { frameBlank = false; break; }
          }
          blankHoldMs += performance.now() - holdT0;
        }
        if (frameBlank && rm.replayStatus !== 1) frameBlank = false;
        if (frameBlank) {
          if (!blankSnap) throw new Error('画面持续空白且没有可替代的正常帧（回放进度 ' + ((rm.playedTime || 0) / 1000).toFixed(1) + ' 秒，第 ' + outFrame + ' 帧），已中止导出，未保存不完整视频');
          blankFreezeFrames++;
          if (blankFreezeFrames > Math.max(150, outFrame * 0.25)) throw new Error('画面持续空白超过上限（已替代 ' + blankFreezeFrames + ' 帧，回放进度 ' + ((rm.playedTime || 0) / 1000).toFixed(1) + ' 秒），已中止导出，未保存不完整视频');
          lastEncodedBlank = true;
        } else {
          rememberGoodFrame(cv);
        }
        var tsUs = Math.round(outFrame * 1e6 / fps);
        var tsNext = Math.round((outFrame + 1) * 1e6 / fps);
        var vf = new VideoFrame(frameBlank ? blankSnap : cv, { timestamp: tsUs, duration: tsNext - tsUs });
        venc.encode(vf, { keyFrame: (outFrame % fps) === 0 });
        vf.close();
        outFrame++;
        // 终局主判据：官方回放在末条记录（MsgGameOver）下发后把 replayStatus 置 3（STOP）
        if (rm.replayStatus === 3 && endAt < 0) endAt = outFrame;
        // 终局第二判据：回放媒体时间已超过末条记录时间（totalMs + 一帧）仍未置 STOP 时，按对局结束记录时间为准收尾，
        // 不再干等到 maxFrames 才报错（totalMs 来自录像头 totalTime 或记录区末条 startTime，本局为 MsgGameOver 的 226s）
        if (endAt < 0 && totalMs > 0 && typeof rm.playedTime === 'number' && rm.playedTime >= totalMs + dt) { endAt = outFrame; endByLastRecord = true; }
        frameNo++;
        if (endAt >= 0 && outFrame > endAt + framesGrace) break;
        if (frameNo >= maxFrames) {
          if (endAt < 0) {
            throw new Error('回放未到达终局（已渲染 ' + outFrame + ' 帧，回放进度 ' + ((rm.playedTime || 0) / 1000).toFixed(1) + ' 秒，上限 ' + (maxFrames / fps * speed).toFixed(1) + ' 秒），已中止导出，未保存不完整的视频');
          }
          break;
        }
        var stepCost = performance.now() - stepT0;
        stepCostSum += stepCost; if (stepCost > stepCostMax) stepCostMax = stepCost;
        await pacer.end(stepCost);
        // 编码队列积压时用短定时等待，不再用 MessageChannel 空转占用主线程
        while (venc.encodeQueueSize > 4) {
          if (state.cancel) throw makeCancelError();
          if (encErr) throw encErr;
          // 隐藏标签页的 setTimeout 会被节流，改用 MessageChannel 让编码器线程消化队列
          if (isPageHidden()) await yieldTask();
          else await sleep(2);
        }
        if ((frameNo % 6) === 0) {
          var pct, detail;
          if (totalMs > 0 && typeof rm.playedTime === 'number') {
            pct = 6 + Math.min(0.88, Math.max(0, rm.playedTime / totalMs)) * 88;
          } else {
            pct = 6 + Math.min(0.88, frameNo / maxFrames) * 88;
          }
          var wallMs = performance.now() - tRender0;
          var renderSpeed = (frameNo / fps * speed) / Math.max(0.001, wallMs / 1000);
          var remainFrames = 0;
          if (totalMs > 0) remainFrames = Math.max(0, Math.ceil((totalMs - (rm.playedTime || 0)) / dt)) + framesGrace;
          var eta = remainFrames > 0 ? Math.round(remainFrames * (wallMs / Math.max(1, frameNo)) / 1000) : 0;
          detail = '后台渲染 ' + Math.round(pct) + '% · ' + speed + '× 倍速 · 处理 ' + renderSpeed.toFixed(1) + '× 实时' + (eta > 0 ? ' · 剩余约 ' + eta + ' 秒' : '');
          setProgress(pct, detail);
          setStatus('正在后台渲染 ' + Math.round(pct) + '%…', 'busy');
        }
      }
      snd.logging = false;
      showPhase('rendering', '正在完成视频编码…');
      setProgress(94, '正在完成视频编码…');
      await venc.flush();
      venc.close();
      venc = null;
      if (encErr) throw encErr;
      var outDur = outFrame / fps;

      // 4) 音频：离线混音 + AAC/Opus 编码 + 封装
      if (acfg) {
        showPhase('mixing', '正在合成音频…');
        setProgress(95, '正在合成音频…');
        var events = snd.events.slice();
        var mixRes = null;
        try {
          mixRes = await buildAudioTrack(events, outDur, speed, function (p) {
            setProgress(95 + p * 2, '正在合成音频…');
          });
        } catch (eMix) { mixRes = null; }
        if (mixRes && mixRes.buffer) {
          showPhase('muxing', '正在封装 ' + fmt.label + '…');
          setProgress(97, '正在封装 ' + fmt.label + '…');
          await addAudioToMuxer(muxer, mixRes.buffer, outDur, acfg);
          audioOn = mixRes.sourceCount > 0;
          state.lastAudioInfo = { sources: mixRes.sourceCount, total: mixRes.totalSources, codec: acfg.label };
        } else {
          var silent = new OfflineAudioContext(2, Math.max(1, Math.ceil(outDur * AUDIO_SR)), AUDIO_SR);
          var sb = await silent.startRendering();
          await addAudioToMuxer(muxer, sb, outDur, acfg);
          state.lastAudioInfo = { sources: 0, total: events.length, silent: true, codec: acfg.label };
        }
      } else if (opt.audio) {
        state.lastAudioInfo = { sources: 0, total: 0, silent: true, unsupported: true };
      }
      setProgress(99, '正在封装 ' + fmt.label + '…');
      var outBuffer = muxer.finalize();
      var blob = new Blob([outBuffer], { type: fmt.mime });
      var size = blob.size;
      var d = new Date((Number(rec.raw.gameStartTime) || 0) * 1000);
      var base = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes()) +
        '_' + safeName(rec.modeName) + '_' + safeName(rec.generalName) +
        (rec.seatLabel ? '_' + safeName(rec.seatLabel) : '') + (rec.identity ? safeName(rec.identity) : '');
      var fileName = (safeName(base) || 'sanguosha_replay') + '.' + fmt.ext;
      triggerDownload(blob, fileName);
      var elapsed = ((performance.now() - tWall0) / 1000);
      state.lastResult = { fileName: fileName, format: fmt.key, size: size, dur: outDur, frames: outFrame, fps: fps, audio: !!acfg && audioOn, speed: speed, wall: elapsed, codec: vpick.label, audioCodec: acfg ? acfg.label : '', audioKbps: acfg ? Math.round(acfg.bitrate / 1000) : 0, replayUiHidden: replayUiTotal,
        stepAvgMs: Math.round(stepCostSum / Math.max(1, frameNo) * 10) / 10, stepMaxMs: Math.round(stepCostMax * 10) / 10,
        renderWall: Math.round((performance.now() - tRender0) / 100) / 10,
        blankFreezeFrames: blankFreezeFrames, blankHoldEvents: blankHoldEvents, blankHoldMs: Math.round(blankHoldMs),
        endByLastRecord: endByLastRecord };
      var audioLabel = !opt.audio ? ' · 静音' : (!acfg ? ' · 音频编码不可用，已静音' : (audioOn ? ' · 含声音' : ' · 无声音事件'));
      var codecNote = vpick.family === 'avc' ? '' : (' · ' + vpick.label + ' 编码');
      var blankNote = blankFreezeFrames > 0 ? (' · 空白替代 ' + blankFreezeFrames + ' 帧') : '';
      exportOk = true;
      finishExportUI(true, '已保存 ' + fileName + ' · ' + fmtSize(size) + ' · ' + fmtClock(outDur) + ' · ' + fps + ' FPS' + audioLabel + codecNote + blankNote + ' · 用时 ' + elapsed.toFixed(1) + ' 秒');
    } catch (e) {
      var isCancel = !!(e && e.__cancel);
      if (venc) { try { venc.close(); } catch (e2) { /* ignore */ } venc = null; }
      snd.logging = false;
      if (!isCancel) state.lastError = errText(e);
      if (!isCancel) state.lastErrorStack = String((e && e.stack) || '');
      if (!isCancel) state.lastResult = null;
      finishExportUI(false, isCancel ? '已取消导出' : ('导出失败：' + errText(e)));
      if (isCancel) setStatus('已取消', 'idle');
    } finally {
      // 收尾：成功则停泊隐藏实例供下次复用（90 秒后自动释放）；失败/取消则销毁，避免残留异常状态
      if (exportOk && w && frame && bgEngine.win === w && bgEngine.frame === frame) {
        parkBgEngine('afterExport');
      } else if (w && bgEngine.win === w) {
        destroyBgEngine();
      } else {
        if (pump) { try { pump.stop(); } catch (eP) { /* ignore */ } }
        if (frame) { try { frame.remove(); } catch (eRm) { /* ignore */ } }
      }
      pump = null; frame = null;
      state.busy = false;
      updateControls();
    }
  }

  // ================================================================ 当前窗口实时渲染
  // 与后台模式的区别：直接用主窗口的游戏实例播放回放（用户能看到回放画面/听到声音），
  // 按真实时间抓取画布并以 30/60fps 编码；倍速取设置中的倍速档位（0.5/1/2/4/8）。
  // 导出画面只取 canvas，面板等 DOM 浮层不会进入成片；回放操作条等舞台节点仍然隐藏。
  // 结束后自动退出回放回到大厅。
  async function doExportLive() {
    if (state.busy) return;
    if (!ui.selInfo || !ui.selInfo.buf) return;
    var opt = {
      quality: (QUALITY[ui.quality] ? ui.quality : 'high'),
      speed: (SPEEDS.indexOf(Number(ui.speed)) >= 0 ? Number(ui.speed) : 1),
      audio: !!ui.audio,
      fps: normalizeFps(ui.fps),
      format: normalizeFormat(ui.format),
      codecPref: (ui.codecPref === 'avc' || ui.codecPref === 'vp9') ? ui.codecPref : 'auto',
      audioKbps: (AUDIO_KBPS_OPTIONS.indexOf(Number(ui.audioKbps)) >= 0 ? Number(ui.audioKbps) : DEFAULT_AUDIO_KBPS),
      tailMs: Math.round((TAIL_OPTIONS.indexOf(Number(ui.tailSec)) >= 0 ? Number(ui.tailSec) : DEFAULT_TAIL_SEC) * 1000)
    };
    var fmtPre = formatInfo(opt.format);
    if (opt.codecPref === 'avc' && !fmtPre.canAvc) opt.codecPref = 'auto';
    if (opt.codecPref === 'vp9' && !fmtPre.canVp9) opt.codecPref = 'auto';
    var fmt = formatInfo(opt.format);
    var rec = ui.selInfo.rec;
    var buf = ui.selInfo.buf;
    if (!gameReady()) { finishExportUI(false, '导出失败：游戏尚未就绪'); return; }
    var curScene = '';
    try { curScene = currentSceneName(); } catch (e) {}
    var rmNow = null; try { rmNow = rmMgr(); } catch (eR) {}
    if (curScene === 'TableGameScene' || (rmNow && (rmNow.replayStatus === 1 || rmNow.isReplaying))) {
      finishExportUI(false, '导出失败：当前窗口正在对局或回放中，请先回到大厅，或改用「后台渲染」');
      return;
    }
    state.busy = true;
    state.cancel = false;
    state.lastResult = null;
    state.lastError = null;
    state.lastErrorStack = '';
    setResultIdle('正在导出，完成后在此显示结果');
    updateControls();
    var venc = null, audioOn = false, switched = false, restored = false;
    var replayUiTotal = 0;
    var audioEvents = [];
    var totalMs = 0;
    async function restoreLive() {
      if (restored || !switched) { restored = true; return; }
      restored = true;
      try { audioRec.active = false; } catch (e0) {}
      try {
        var r = rmMgr();
        if (r && (r.replayStatus === 1 || r.replayStatus === 2 || r.isReplaying) && typeof r.StopReplay === 'function') r.StopReplay();
      } catch (e1) {}
      try { leaveGame(); } catch (e2) {}
      try { await waitLobby(12000); } catch (e3) {}
    }
    try {
      var tWall0 = performance.now();
      showPhase('preparing', '正在切换当前窗口到回放画面…');
      setProgress(2, '正在准备当前窗口渲染…');
      var head = ui.selInfo.head || parseHead(buf);
      totalMs = replayTotalMs(head, buf);
      if (fmt.key === 'mp4' && (typeof window.Mp4Muxer === 'undefined' || !window.Mp4Muxer.Muxer)) throw new Error('MP4 封装模块未加载');
      state.lobbyKids = snapshotKids();
      state.lobbySig = snapshotSig();
      var dst = new Uint8Array(buf.byteLength);
      dst.set(new Uint8Array(buf));
      switched = true;
      try { window.Sgs.PlayLocalRecord(dst.buffer); } catch (ePlay) { throw new Error('启动回放失败：' + errText(ePlay)); }
      var rm = null, tPlay0 = performance.now();
      for (;;) {
        if (state.cancel) throw makeCancelError();
        try {
          rm = rmMgr();
          if (rm && rm.replayStatus === 1 && currentSceneName() === 'TableGameScene') break;
        } catch (e2) {}
        if (performance.now() - tPlay0 > 45000) throw new Error('回放场景进入超时');
        await sleep(80);
      }
      // 进入回放后先暂停官方回放，等编码器/音频钩子就绪并开始录制首帧后再继续，
      // 避免高倍速/慢编码器初始化期间对局已经推进数秒导致成片缺少开头、总时长变短。
      var livePausedForSetup = false;
      try {
        if (rm && rm.replayStatus === 1 && typeof rm.Pause === 'function' && typeof rm.Continue === 'function') {
          rm.Pause();
          livePausedForSetup = true;
        }
      } catch (ePause0) { livePausedForSetup = false; }
      await sleep(160);
      var cv = pickCanvas();
      if (!cv) throw new Error('未找到游戏画布');
      var W = cv.width, H = cv.height;
      if (!W || !H || W < 320 || H < 180) throw new Error('当前窗口画布尺寸异常');
      try { rm.Speed = opt.speed; } catch (eSp) {}
      try { rm.speed = opt.speed; } catch (eSp2) {}
      var q = QUALITY[opt.quality] || QUALITY.high;
      var bitrate = Math.round(q.mbps * 1000000);
      var fps = opt.fps;
      var vpick = await pickVideoConfig(W, H, bitrate, fps, opt.codecPref, fmt.key);
      var acfg = opt.audio ? await pickAudioConfig(opt.audioKbps, fmt.key) : null;
      state.codecLabel = vpick.label;
      var muxer = createOutputMuxer(fmt, fps, W, H, vpick, acfg);
      var encErr = null;
      venc = new VideoEncoder({
        output: function (chunk, meta) {
          try { muxer.addVideoChunk(chunk, meta); } catch (e) { encErr = e; }
        },
        error: function (e) { encErr = e; }
      });
      venc.configure(Object.assign({}, vpick.config, { width: W, height: H, bitrate: bitrate, framerate: fps }));
      // 当前窗口模式同样会因场景加载在回放计时器上消耗开场数秒；编码器就绪后用官方 Replay() 回到第 0 秒，
      // 立即暂停等待首帧录制回路挂好，再由首帧 tick 后的 rAF 恢复播放，避免成片缺少开场。
      var liveResetForStart = false;
      if (livePausedForSetup && rm && rm.replayStatus === 2 && typeof rm.Replay === 'function') {
        try {
          rm.Replay();
          if (typeof rm.Pause === 'function') rm.Pause();
          liveResetForStart = true;
        } catch (eResetLive) { liveResetForStart = false; }
      }
      if (liveResetForStart) { try { rm.speed = opt.speed; } catch (eSpdLive) { /* ignore */ } }
      var cleanRefs = findReplayUiInWin(window);
      replayUiTotal += hideReplayUiInWin(cleanRefs);
      // 主页面保持可听：只记录播放事件，不压低音量（与后台模式不同）
      audioRec.events = [];
      audioRec.busy = false;
      window.__vt = 0;
      audioRec.vt0 = 0;
      audioRec.active = true;
      try {
        var mch = window.Laya.SoundManager && window.Laya.SoundManager._musicChannel;
        if (mch && mch.url && !mch.isStopped) {
          audioRec.events.push({ kind: 'play', t: 0, url: mch.url, vol: (typeof mch.volume === 'number' ? mch.volume : 1), loops: 0 });
        }
      } catch (eM) {}
      var speed = opt.speed || 1;
      var wallStart = performance.now();
      // v3.4.3：当前窗口模式以官方回放引擎的 playedTime 为媒体时钟（真实回放进度，单位毫秒），
      // 不再用 wall time 决定帧数/超时。窗口被遮挡、最小化或切到后台时浏览器暂停/节流 rAF，
      // 引擎与录制同步停在同一进度；恢复后从该进度续录，因此不会出现冻结空档或提前截断。
      function readPlayedMs() {
        try {
          if (rm && typeof rm.playedTime === 'number' && isFinite(rm.playedTime)) return Math.max(0, rm.playedTime);
        } catch (eRd) {}
        return null;
      }
      var playedStart = readPlayedMs();
      var engineClock = playedStart !== null;
      if (!engineClock) playedStart = 0;
      var expectedMediaMs = totalMs > 0
        ? Math.max(1000, totalMs - Math.min(playedStart, totalMs)) / speed + opt.tailMs / speed
        : Math.max(1000, (totalMs + opt.tailMs) / speed);
      var mediaNow = 0, outFrame = 0, endAtFrame = 0;
      var graceFrames = Math.max(1, Math.round(opt.tailMs / speed * fps / 1000));
      var lastUiHide = wallStart, lastProgReal = wallStart, lastTickReal = wallStart;
      var stallMs = 0, LIVE_STALL_MS = 20000, SLOW_TICK_MS = 180;
      var mediaCapMs = expectedMediaMs + 60000;
      // 降级路径（极少数没有 playedTime 的录像）仍排除页面隐藏时长；引擎时钟路径下该变量仅用于降级
      var hiddenAtLive = isPageHidden() ? wallStart : 0, hiddenTotalLive = 0;
      function liveOnVisibility() {
        var t = performance.now();
        if (isPageHidden()) { if (!hiddenAtLive) hiddenAtLive = t; }
        else if (hiddenAtLive) { hiddenTotalLive += Math.max(0, t - hiddenAtLive); hiddenAtLive = 0; }
      }
      document.addEventListener('visibilitychange', liveOnVisibility);
      if (livePausedForSetup && !liveResetForStart) {
        try { rm.Continue(); } catch (eCont) {}
        livePausedForSetup = false;
      }
      showPhase('rendering', '当前窗口实时渲染中…');
      setStatus('当前窗口渲染中…', 'busy');
      try {
      await new Promise(function (resolve, reject) {
        function fail(e) { reject(e); }
        function tick() {
          if (state.cancel) return fail(makeCancelError());
          if (encErr) return fail(encErr);
          var nowReal = performance.now();
          var deltaReal = Math.max(0, nowReal - lastTickReal);
          lastTickReal = nowReal;
          var playedNow = engineClock ? readPlayedMs() : null;
          if (engineClock) {
            if (playedNow !== null) {
              var m = Math.max(0, (playedNow - playedStart) / speed);
              if (m > mediaNow + 0.01) { mediaNow = m; stallMs = 0; }
            }
          } else {
            // 降级路径：回放管理器没有 playedTime 时，用排除隐藏时长的 wall 时钟
            mediaNow = Math.max(mediaNow, Math.max(0, nowReal - wallStart - hiddenTotalLive));
          }
          // 仅在页面可见且 tick 节拍正常（间隔 ≤180ms）时累计停滞看门狗；
          // 遮挡/最小化时 rAF 暂停或被节流（tick 间隔变大）不计入停滞，恢复后继续等待回放。
          if (engineClock && !endAtFrame && !isPageHidden() && deltaReal <= SLOW_TICK_MS) stallMs += deltaReal;
          window.__vt = mediaNow;
          if (outFrame < 5 || nowReal - lastUiHide > 180) {
            lastUiHide = nowReal;
            cleanRefs = findReplayUiInWin(window);
            replayUiTotal += hideReplayUiInWin(cleanRefs);
          }
          var targetFrames;
          if (endAtFrame > 0) targetFrames = endAtFrame;
          else targetFrames = Math.floor(mediaNow * fps / 1000) + 1;
          if (targetFrames > outFrame + 6) targetFrames = outFrame + 6;
          // 编码队列背压：队列超过 8 时暂缓添加新帧，等编码器消化后在后续 rAF 继续补帧，
          // 避免恢复可见瞬间一次灌入数百帧把编码器队列撑爆。
          while (outFrame < targetFrames && (venc.encodeQueueSize || 0) <= 8) {
            var tsUs = Math.round(outFrame * 1e6 / fps);
            var tsNext = Math.round((outFrame + 1) * 1e6 / fps);
            var vf = new VideoFrame(cv, { timestamp: tsUs, duration: tsNext - tsUs });
            venc.encode(vf, { keyFrame: (outFrame % fps) === 0 });
            vf.close();
            outFrame++;
          }
          if (rm && rm.replayStatus === 3 && endAtFrame === 0) {
            // 回放真实终局：以引擎 playedTime 换算的最终媒体时长 + 结算宽限帧作为收尾帧数
            var endMedia = mediaNow;
            if (engineClock && playedNow !== null) endMedia = Math.max(endMedia, Math.max(0, (playedNow - playedStart) / speed));
            endAtFrame = Math.max(outFrame, Math.ceil(endMedia * fps / 1000)) + graceFrames;
          }
          if (endAtFrame > 0 && outFrame >= endAtFrame) return resolve();
          if (!endAtFrame && engineClock && mediaNow > mediaCapMs) {
            return fail(new Error('回放进度异常：已超出录像预计时长仍未到达终局，已取消导出以避免生成截断视频'));
          }
          if (!endAtFrame && !engineClock && mediaNow > expectedMediaMs + 60000) {
            return fail(new Error('回放进度异常：等待超时，已取消导出以避免生成截断视频'));
          }
          if (!endAtFrame && engineClock && stallMs > LIVE_STALL_MS) {
            return fail(new Error('回放进度停滞超过 ' + Math.round(LIVE_STALL_MS / 1000) + ' 秒，已取消导出以避免生成截断视频'));
          }
          if (nowReal - lastProgReal > 250) {
            lastProgReal = nowReal;
            var pct = 6;
            if (totalMs > 0 && playedNow !== null) pct = 6 + Math.min(0.88, Math.max(0, playedNow / totalMs)) * 88;
            else pct = 6 + Math.min(0.88, mediaNow / Math.max(1, expectedMediaMs)) * 88;
            var remain = Math.max(0, (expectedMediaMs - mediaNow) / 1000);
            setProgress(pct, '当前窗口渲染 ' + Math.round(pct) + '% · ' + speed + '× 实时' + (remain > 0 ? ' · 剩余约 ' + Math.ceil(remain) + ' 秒' : ''));
            setStatus('当前窗口渲染 ' + Math.round(pct) + '%…', 'busy');
          }
          // 固定由 rAF 驱动：窗口遮挡/最小化时随浏览器暂停与恢复；不依赖可能被节流的 setTimeout。
          window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
        if (liveResetForStart && livePausedForSetup) {
          // 首帧 tick 已挂入 rAF 队列；下一拍再由官方 Continue() 启动回放计时（与 tick 同帧，先录首帧再前进）
          window.requestAnimationFrame(function () {
            if (livePausedForSetup) {
              try { rm.speed = opt.speed; if (rm.replayStatus === 2 && typeof rm.Continue === 'function') rm.Continue(); } catch (eContR) {}
              livePausedForSetup = false;
            }
          });
        }
      });
      } finally {
        document.removeEventListener('visibilitychange', liveOnVisibility);
        if (hiddenAtLive) {
          // 若在隐藏期间直接结束（例如取消/出错），恢复可见后无须再累积这段已结束的时长
          hiddenAtLive = 0;
        }
      }
      audioRec.active = false;
      audioEvents = audioRec.events.slice();
      try { if (rm && rm.replayStatus === 1 && typeof rm.StopReplay === 'function') rm.StopReplay(); } catch (eStop) {}
      showPhase('rendering', '正在完成视频编码…');
      setProgress(94, '正在完成视频编码…');
      await venc.flush();
      venc.close();
      venc = null;
      if (encErr) throw encErr;
      await restoreLive();
      var outDur = outFrame / fps;

      // 音频：事件时间戳本身就是真实播放时间（主窗口实时播放），因此不再按 speed 二次压缩
      if (acfg) {
        showPhase('mixing', '正在合成音频…');
        setProgress(95, '正在合成音频…');
        var events = audioEvents.slice();
        var mixRes = null;
        try {
          mixRes = await buildAudioTrack(events, outDur, 1, function (p) {
            setProgress(95 + p * 2, '正在合成音频…');
          });
        } catch (eMix) { mixRes = null; }
        if (mixRes && mixRes.buffer) {
          showPhase('muxing', '正在封装 ' + fmt.label + '…');
          setProgress(97, '正在封装 ' + fmt.label + '…');
          await addAudioToMuxer(muxer, mixRes.buffer, outDur, acfg);
          audioOn = mixRes.sourceCount > 0;
          state.lastAudioInfo = { sources: mixRes.sourceCount, total: mixRes.totalSources, codec: acfg.label };
        } else {
          var silent = new OfflineAudioContext(2, Math.max(1, Math.ceil(outDur * AUDIO_SR)), AUDIO_SR);
          var sb = await silent.startRendering();
          await addAudioToMuxer(muxer, sb, outDur, acfg);
          state.lastAudioInfo = { sources: 0, total: events.length, silent: true, codec: acfg.label };
        }
      } else if (opt.audio) {
        state.lastAudioInfo = { sources: 0, total: 0, silent: true, unsupported: true };
      }
      setProgress(99, '正在封装 ' + fmt.label + '…');
      var outBuffer = muxer.finalize();
      var blob = new Blob([outBuffer], { type: fmt.mime });
      var size = blob.size;
      var d = new Date((Number(rec.raw.gameStartTime) || 0) * 1000);
      var base = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes()) +
        '_' + safeName(rec.modeName) + '_' + safeName(rec.generalName) +
        (rec.seatLabel ? '_' + safeName(rec.seatLabel) : '') + (rec.identity ? safeName(rec.identity) : '');
      var fileName = (safeName(base) || 'sanguosha_replay') + '.' + fmt.ext;
      triggerDownload(blob, fileName);
      var elapsedWall = ((performance.now() - tWall0) / 1000);
      state.lastResult = { fileName: fileName, format: fmt.key, size: size, dur: outDur, frames: outFrame, fps: fps, audio: !!acfg && audioOn, speed: speed, wall: elapsedWall, codec: vpick.label, audioCodec: acfg ? acfg.label : '', audioKbps: acfg ? Math.round(acfg.bitrate / 1000) : 0, replayUiHidden: replayUiTotal, renderMode: 'live' };
      var audioLabel = !opt.audio ? ' · 静音' : (!acfg ? ' · 音频编码不可用，已静音' : (audioOn ? ' · 含声音' : ' · 无声音事件'));
      var codecNote = vpick.family === 'avc' ? '' : (' · ' + vpick.label + ' 编码');
      finishExportUI(true, '已保存 ' + fileName + ' · ' + fmtSize(size) + ' · ' + fmtClock(outDur) + ' · ' + fps + ' FPS' + audioLabel + codecNote + ' · 用时 ' + elapsedWall.toFixed(1) + ' 秒');
    } catch (e) {
      var isCancel = !!(e && e.__cancel);
      if (venc) { try { venc.close(); } catch (e2) {} venc = null; }
      try { audioRec.active = false; } catch (eA) {}
      if (switched && !restored) {
        try { showPhase('preparing', '正在恢复大厅画面…'); } catch (eS0) {}
        await restoreLive();
      }
      if (!isCancel) state.lastError = errText(e);
      if (!isCancel) state.lastErrorStack = String((e && e.stack) || '');
      if (!isCancel) state.lastResult = null;
      finishExportUI(false, isCancel ? '已取消导出' : ('导出失败：' + errText(e)));
      if (isCancel) setStatus('已取消', 'idle');
    } finally {
      if (switched && !restored) { try { await restoreLive(); } catch (eF) {} }
      state.busy = false;
      updateControls();
    }
  }

  async function doExport() {
    if (state.busy) return;
    if (!ui.selInfo || !ui.selInfo.buf) return;
    if (ui.renderMode === 'live') return doExportLive();
    return doExportBackground();
  }

  function triggerDownload(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a);
    try { a.click(); } catch (e) { /* ignore */ }
    setTimeout(function () {
      try { a.remove(); } catch (e2) { /* ignore */ }
      try { URL.revokeObjectURL(url); } catch (e3) { /* ignore */ }
    }, 60000);
  }

  // ================================================================ 本地 .sgs 兜底
  function onLocalFile(ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var buf = reader.result;
        var head = parseHead(buf);
        var gid = '__local__' + Date.now();
        var vm = buildVM({ gameID: gid, modeID: head.modeId, gameStartTime: head.startRecordStamp || head.startStamp || 0, usingCharacters: [], figure: 0, gameResult: 0 });
        vm.modeName = (DATA.modes[String(head.modeId)] || {}).n || vm.modeName;
        vm.generalName = '本地录像';
        vm.result = ''; vm.timeText = head.author || (f.name || '').replace(/\.sgs$/i, '');
        if (ui.tab !== 'recent') {
          ui.tab = 'recent';
          ui.selectedId = null; ui.selInfo = null; ui.selBuf = null;
          saveUiPref();
        }
        ui.records = ui.recordsByTab.recent;
        ui.records.unshift(vm);
        bufCache[gid] = { buf: buf, head: head, seatLabel: '', totalTime: head.totalTime || 0 };
        vm.totalTime = head.totalTime || 0;
        onSelectRecord(gid);
      } catch (e) {
        setResultMessage(false, '本地文件无法解析：' + errText(e));
      }
    };
    reader.readAsArrayBuffer(f);
    ev.target.value = '';
  }

  // ================================================================ 面板样式与 DOM
  var CSS = [
    '#sgs-mp4-exporter{position:fixed;right:16px;bottom:16px;width:320px;z-index:2147483000;color:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","PingFang SC","Segoe UI","Microsoft YaHei",sans-serif;font-size:13px;line-height:1.4;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;user-select:none;letter-spacing:.005em}',
    '#sgs-mp4-exporter *{box-sizing:border-box}',
    '#sgs-mp4-exporter .sgs-card{position:relative;border-radius:20px;background:rgba(28,28,30,.68);-webkit-backdrop-filter:blur(36px) saturate(190%);backdrop-filter:blur(36px) saturate(190%);box-shadow:0 24px 64px rgba(0,0,0,.46),0 2px 10px rgba(0,0,0,.28),inset 0 0 0 1px rgba(255,255,255,.085),inset 0 1px 0 rgba(255,255,255,.14);overflow:hidden;transition:box-shadow .3s ease}',
    '#sgs-mp4-exporter .sgs-card::before{content:"";position:absolute;left:14%;right:14%;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.38),transparent);pointer-events:none}',
    '#sgs-mp4-exporter .sgs-head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 8px 8px 12px;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none}',
    '#sgs-mp4-exporter.dragging .sgs-head{cursor:grabbing}',
    '#sgs-mp4-exporter.dragging .sgs-card{transition:none}',
    '#sgs-mp4-exporter.dragging .sgs-appicon{transform:none!important;transition:none}',
    '#sgs-mp4-exporter .sgs-head img,#sgs-mp4-restore img{-webkit-user-drag:none;user-drag:none;pointer-events:none}',
    '#sgs-mp4-exporter .sgs-head-actions{display:flex;align-items:center;gap:5px;flex:none}',
    '#sgs-mp4-exporter.hidden{display:none}',
    '#sgs-mp4-restore{position:fixed;right:16px;bottom:16px;width:34px;height:34px;border:0;padding:0;border-radius:10px;z-index:2147483000;display:none;place-items:center;cursor:grab;background:none;box-shadow:none;touch-action:none;-webkit-user-select:none;user-select:none;transition:transform .14s ease,filter .16s ease}',
    '#sgs-mp4-restore.show{display:grid}',
    '#sgs-mp4-restore:hover{filter:brightness(1.07);transform:scale(1.05)}',
    '#sgs-mp4-restore:active{transform:scale(.94)}',
    '#sgs-mp4-restore.dragging{cursor:grabbing;transform:none!important;transition:none;filter:none}',
    '#sgs-mp4-restore .sgs-restore-ic{width:100%;height:100%;display:grid;place-items:center;background:none;box-shadow:none;border-radius:inherit;filter:drop-shadow(0 5px 10px rgba(0,0,0,.38))}',
    '#sgs-mp4-restore .sgs-restore-ic img{width:100%;height:100%;display:block}',
    '#sgs-mp4-exporter .sgs-title-wrap{display:flex;align-items:center;gap:9px;min-width:0}',
    '#sgs-mp4-exporter .sgs-appicon{width:28px;height:28px;border-radius:8px;flex:none;display:grid;place-items:center;background:none;box-shadow:none;filter:drop-shadow(0 4px 8px rgba(0,0,0,.34))}',
    '#sgs-mp4-exporter .sgs-appicon img{width:100%;height:100%;display:block}',
    '#sgs-mp4-exporter .sgs-title{font-size:13.5px;font-weight:600;letter-spacing:.01em;line-height:1.2}',
    '#sgs-mp4-exporter .sgs-sub{display:flex;align-items:center;gap:5px;margin-top:2px;font-size:10.5px;letter-spacing:.01em;color:rgba(235,235,245,.62);max-width:208px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-exporter .sgs-dot{width:6px;height:6px;border-radius:50%;flex:none;background:#8E8E93;transition:background .25s ease,box-shadow .25s ease}',
    '#sgs-mp4-exporter .sgs-dot[data-tone="ok"]{background:#30D158;box-shadow:0 0 6px rgba(48,209,88,.65)}',
    '#sgs-mp4-exporter .sgs-dot[data-tone="busy"]{background:#0A84FF;box-shadow:0 0 8px rgba(10,132,255,.8);animation:sgsPulse 1.2s ease-in-out infinite}',
    '#sgs-mp4-exporter .sgs-dot[data-tone="err"]{background:#FF453A;box-shadow:0 0 6px rgba(255,69,58,.6)}',
    '@keyframes sgsPulse{0%,100%{opacity:1}50%{opacity:.35}}',
    '#sgs-mp4-exporter .sgs-icon-btn{width:24px;height:24px;border-radius:50%;border:0;display:grid;place-items:center;background:rgba(255,255,255,.07);color:rgba(235,235,245,.75);cursor:pointer;transition:background .16s ease,transform .12s ease,color .16s ease}',
    '#sgs-mp4-exporter .sgs-icon-btn:hover{background:rgba(255,255,255,.14);color:#fff}',
    '#sgs-mp4-exporter .sgs-icon-btn:active{transform:scale(.92);background:rgba(255,255,255,.2)}',
    '#sgs-mp4-exporter .sgs-icon-btn svg{width:11px;height:11px;display:block;transition:transform .28s cubic-bezier(.3,.9,.3,1)}',
    '#sgs-mp4-exporter .sgs-icon-btn.on{background:rgba(10,132,255,.34);color:#B9DDFF}',
    '#sgs-mp4-exporter.collapsed{width:32px}',
    '#sgs-mp4-exporter.collapsed .sgs-card{border-radius:10px;background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;overflow:visible}',
    '#sgs-mp4-exporter.collapsed .sgs-card::before{display:none}',
    '#sgs-mp4-exporter.collapsed .sgs-head{width:32px;height:32px;padding:0;justify-content:center;cursor:pointer}',
    '#sgs-mp4-exporter.collapsed .sgs-title-wrap>div:last-child{display:none}',
    '#sgs-mp4-exporter.collapsed .sgs-head-actions{display:none}',
    '#sgs-mp4-exporter.collapsed .sgs-appicon{width:32px;height:32px;border-radius:10px;filter:drop-shadow(0 5px 10px rgba(0,0,0,.38));transition:transform .14s ease,filter .16s ease}',
    '#sgs-mp4-exporter.collapsed .sgs-head:hover .sgs-appicon{filter:brightness(1.07) drop-shadow(0 5px 10px rgba(0,0,0,.38));transform:scale(1.05)}',
    '#sgs-mp4-exporter.collapsed .sgs-head:active .sgs-appicon{transform:scale(.94)}',
    '#sgs-mp4-exporter.collapsed .sgs-body{display:none}',
    '#sgs-mp4-exporter .sgs-body{padding:0 0 8px}',
    '#sgs-mp4-exporter .sgs-main[hidden],#sgs-mp4-exporter .sgs-settings[hidden]{display:none}',
    '#sgs-mp4-exporter .sgs-sec{padding:0 10px 4px}',
    '#sgs-mp4-exporter .sgs-sec-head{display:flex;align-items:center;gap:6px;padding:4px 3px 5px;font-size:10px;font-weight:600;letter-spacing:.06em;color:rgba(235,235,245,.52)}',
    '#sgs-mp4-exporter .sgs-sec-meta{font-weight:400;letter-spacing:.02em;color:rgba(235,235,245,.4);flex:1}',
    '#sgs-mp4-exporter .sgs-text-btn{border:0;background:none;padding:2px 3px;border-radius:6px;font:inherit;font-size:10.5px;color:#64B5FF;cursor:pointer;transition:opacity .16s ease,background .16s ease}',
    '#sgs-mp4-exporter .sgs-text-btn:hover{background:rgba(10,132,255,.14)}',
    '#sgs-mp4-exporter .sgs-text-btn:active{opacity:.6}',
    '#sgs-mp4-exporter .sgs-text-btn:disabled{opacity:.35;cursor:default;background:none}',
    '#sgs-mp4-exporter .sgs-tabs{display:flex;background:rgba(255,255,255,.065);border-radius:9px;padding:2px;gap:2px;margin:0 0 6px}',
    '#sgs-mp4-exporter .sgs-tabs button{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;border:0;background:transparent;color:rgba(235,235,245,.68);font:inherit;font-size:11px;font-weight:500;padding:4px 4px;border-radius:7px;cursor:pointer;letter-spacing:.01em;white-space:nowrap;transition:background .18s ease,color .18s ease,box-shadow .18s ease,transform .1s ease}',
    '#sgs-mp4-exporter .sgs-tabs button:hover{color:#fff}',
    '#sgs-mp4-exporter .sgs-tabs button:active{transform:scale(.97)}',
    '#sgs-mp4-exporter .sgs-tabs button.on{background:rgba(255,255,255,.17);color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.18)}',
    '#sgs-mp4-exporter .sgs-tabs button:disabled{cursor:default;opacity:.55}',
    '#sgs-mp4-exporter .sgs-tab-n{font-size:9.5px;font-weight:600;line-height:1.55;padding:0 5px;border-radius:5px;background:rgba(255,255,255,.1);color:rgba(235,235,245,.62);font-variant-numeric:tabular-nums}',
    '#sgs-mp4-exporter .sgs-tabs button.on .sgs-tab-n{background:rgba(10,132,255,.34);color:#B9DDFF}',
    '#sgs-mp4-exporter .sgs-list{height:300px;overflow-y:auto;margin:0 -3px;padding:1px 3px 2px;display:flex;flex-direction:column;gap:3px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent;overscroll-behavior:contain}',
    '#sgs-mp4-exporter .sgs-list::-webkit-scrollbar{width:6px}',
    '#sgs-mp4-exporter .sgs-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}',
    '#sgs-mp4-exporter .sgs-list::-webkit-scrollbar-track{background:transparent}',
    '#sgs-mp4-exporter .sgs-rec{position:relative;display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:10px;cursor:pointer;background:rgba(255,255,255,.045);box-shadow:inset 0 0 0 1px rgba(255,255,255,0);transition:background .16s ease,box-shadow .16s ease,transform .16s cubic-bezier(.3,1.3,.5,1)}',
    '#sgs-mp4-exporter .sgs-rec:hover{background:rgba(255,255,255,.085)}',
    '#sgs-mp4-exporter .sgs-rec:active{transform:scale(.985)}',
    '#sgs-mp4-exporter .sgs-rec.sel{background:rgba(10,132,255,.2);box-shadow:inset 0 0 0 1px rgba(10,132,255,.62)}',
    '#sgs-mp4-exporter .is-busy .sgs-rec{pointer-events:none;opacity:.55}',
    '#sgs-mp4-exporter .is-busy .sgs-rec.sel{opacity:.9}',
    '#sgs-mp4-exporter .sgs-rec-av{position:relative;width:28px;height:28px;border-radius:8px;flex:none;display:grid;place-items:center;overflow:hidden;font-size:12px;font-weight:600;color:#fff;letter-spacing:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(0,0,0,.16)}',
    '#sgs-mp4-exporter .sgs-rec-face{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block;border-radius:inherit;z-index:1}',
    '#sgs-mp4-exporter .sgs-rec-ch{position:relative;z-index:0;pointer-events:none}',
    '#sgs-mp4-exporter .sgs-rec-av.has-face .sgs-rec-ch{display:none}',
    '#sgs-mp4-exporter .sgs-rec-av.win{background:linear-gradient(150deg,#FF8A73,#E0452B)}',
    '#sgs-mp4-exporter .sgs-rec-av.lose{background:linear-gradient(150deg,#9BBBDD,#4E76A6)}',
    '#sgs-mp4-exporter .sgs-rec-av.tie{background:linear-gradient(150deg,#88D69A,#3D9360)}',
    '#sgs-mp4-exporter .sgs-rec-main{flex:1;min-width:0}',
    '#sgs-mp4-exporter .sgs-rec-line1{display:flex;align-items:baseline;gap:5px;min-width:0}',
    '#sgs-mp4-exporter .sgs-rec-name{font-size:12.5px;font-weight:600;letter-spacing:.01em;color:#fff;white-space:nowrap}',
    '#sgs-mp4-exporter .sgs-rec-mode{font-size:10.5px;color:rgba(235,235,245,.58);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-exporter .sgs-rec-line2{display:flex;align-items:center;gap:4px;margin-top:1px;font-size:10px;color:rgba(235,235,245,.5);font-variant-numeric:tabular-nums}',
    '#sgs-mp4-exporter .sgs-badge{display:inline-block;padding:0 5px;border-radius:5px;font-size:9.5px;line-height:1.6;letter-spacing:.02em}',
    '#sgs-mp4-exporter .sgs-badge-seat{background:rgba(255,255,255,.1);color:rgba(235,235,245,.82)}',
    '#sgs-mp4-exporter .sgs-badge-load{background:rgba(10,132,255,.22);color:#8CC6FF}',
    '#sgs-mp4-exporter .sgs-rec-right{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px;min-width:38px}',
    '#sgs-mp4-exporter .sgs-rec-res{font-size:10.5px;font-weight:600;letter-spacing:.02em;white-space:nowrap}',
    '#sgs-mp4-exporter .sgs-rec-res.win{color:#FF897A}',
    '#sgs-mp4-exporter .sgs-rec-res.lose{color:#9EBEDD}',
    '#sgs-mp4-exporter .sgs-rec-res.tie{color:#8DD89E}',
    '#sgs-mp4-exporter .sgs-rec-id{font-size:9.5px;color:rgba(235,235,245,.62);letter-spacing:.03em}',
    '#sgs-mp4-exporter .sgs-empty{margin:auto;padding:0 14px;text-align:center;font-size:11px;line-height:1.65;color:rgba(235,235,245,.5);white-space:normal}',
    '#sgs-mp4-exporter .sgs-skel{height:38px;border-radius:10px;background:linear-gradient(100deg,rgba(255,255,255,.045) 30%,rgba(255,255,255,.09) 50%,rgba(255,255,255,.045) 70%);background-size:200% 100%;animation:sgsShimmer 1.4s linear infinite}',
    '@keyframes sgsShimmer{0%{background-position:180% 0}100%{background-position:-80% 0}}',
    '#sgs-mp4-exporter .sgs-row{display:flex;align-items:center;gap:7px;padding:2px 2px}',
    '#sgs-mp4-exporter .sgs-label{width:26px;flex:none;font-size:10.5px;font-weight:500;color:rgba(235,235,245,.74);letter-spacing:.02em}',
    '#sgs-mp4-exporter .sgs-seg{flex:1;display:flex;background:rgba(255,255,255,.065);border-radius:8px;padding:2px;gap:1px}',
    '#sgs-mp4-exporter .sgs-seg button{flex:1;min-width:0;border:0;background:transparent;color:rgba(235,235,245,.68);font:inherit;font-size:10.5px;font-weight:500;padding:3px 0;border-radius:5px;cursor:pointer;letter-spacing:.01em;white-space:nowrap;transition:background .18s ease,color .18s ease,box-shadow .18s ease,transform .1s ease}',
    '#sgs-mp4-exporter .sgs-seg button:hover{color:#fff}',
    '#sgs-mp4-exporter .sgs-seg button:active{transform:scale(.96)}',
    '#sgs-mp4-exporter .sgs-seg button.on{background:rgba(255,255,255,.17);color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.18)}',
    '#sgs-mp4-exporter .is-busy .sgs-seg button,#sgs-mp4-exporter .is-busy .sgs-seg button:hover{pointer-events:none}',
    '#sgs-mp4-exporter .sgs-q-hint{display:none}',
    '#sgs-mp4-exporter .sgs-sec-head .sgs-text-btn{font-size:10px;padding:2px 4px}',
    '#sgs-mp4-exporter .sgs-row-inline{gap:8px}',
    '#sgs-mp4-exporter .sgs-switch{position:relative;display:inline-block;width:32px;height:18px;flex:none;cursor:pointer}',
    '#sgs-mp4-exporter .sgs-switch input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer;z-index:2}',
    '#sgs-mp4-exporter .sgs-switch-track{position:absolute;inset:0;border-radius:9px;background:rgba(120,120,128,.36);transition:background .22s ease;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}',
    '#sgs-mp4-exporter .sgs-switch-knob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35),0 0 0 .5px rgba(0,0,0,.08);transition:transform .26s cubic-bezier(.32,.72,0,1),width .2s ease}',
    '#sgs-mp4-exporter .sgs-switch input:checked + .sgs-switch-track{background:#30D158}',
    '#sgs-mp4-exporter .sgs-switch input:checked + .sgs-switch-track .sgs-switch-knob{transform:translateX(14px)}',
    '#sgs-mp4-exporter .sgs-switch input:active + .sgs-switch-track .sgs-switch-knob{width:16px}',
    '#sgs-mp4-exporter .sgs-est{flex:1;text-align:right;font-size:10.5px;color:rgba(235,235,245,.6);font-variant-numeric:tabular-nums;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-exporter .sgs-main-foot{padding:0 10px}',
    '#sgs-mp4-exporter .sgs-summary{width:100%;height:32px;display:flex;align-items:center;justify-content:space-between;gap:8px;border:0;border-radius:10px;padding:0 9px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);color:rgba(235,235,245,.8);font:inherit;font-size:10.5px;letter-spacing:.01em;cursor:pointer;transition:background .16s ease,box-shadow .16s ease,transform .1s ease}',
    '#sgs-mp4-exporter .sgs-summary:hover{background:rgba(255,255,255,.09);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}',
    '#sgs-mp4-exporter .sgs-summary:active{transform:scale(.985)}',
    '#sgs-mp4-exporter .sgs-summary-flow{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}',
    '#sgs-mp4-exporter .sgs-summary-edit{flex:none;color:#64B5FF;font-size:10px}',
    '#sgs-mp4-exporter .sgs-est-wrap{padding:4px 4px 0}',
    '#sgs-mp4-exporter .sgs-action{padding:6px 0 0}',
    '#sgs-mp4-exporter .sgs-cta-slot{position:relative;height:34px}',
    '#sgs-mp4-exporter .sgs-msg-slot{height:46px;margin-top:6px;overflow:hidden}',
    '#sgs-mp4-exporter .sgs-primary{width:100%;height:34px;border:0;border-radius:10px;font:inherit;font-size:12.5px;font-weight:600;letter-spacing:.02em;color:#fff;cursor:pointer;background:linear-gradient(180deg,#3AA0FF 0%,#0A84FF 52%,#0A74F0 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 6px 16px rgba(10,120,255,.34);transition:transform .1s ease,filter .16s ease,opacity .2s ease,box-shadow .2s ease}',
    '#sgs-mp4-exporter .sgs-primary:hover{filter:brightness(1.07)}',
    '#sgs-mp4-exporter .sgs-primary:active{transform:scale(.985);filter:brightness(.9)}',
    '#sgs-mp4-exporter .sgs-primary:disabled{background:rgba(255,255,255,.07);color:rgba(235,235,245,.34);box-shadow:none;cursor:default;filter:none;transform:none}',
    '#sgs-mp4-exporter .sgs-progress{height:34px;padding:2px 1px 3px;display:flex;flex-direction:column;justify-content:center}',
    '#sgs-mp4-exporter .sgs-progress[hidden],#sgs-mp4-exporter .sgs-result[hidden],#sgs-mp4-exporter .sgs-primary[hidden]{display:none}',
    '#sgs-mp4-exporter .sgs-bar{height:3px;border-radius:1.5px;background:rgba(255,255,255,.1);overflow:hidden}',
    '#sgs-mp4-exporter .sgs-bar-fill{height:100%;width:0;border-radius:1.5px;background:linear-gradient(90deg,#0A84FF,#64B5FF);transition:width .25s linear}',
    '#sgs-mp4-exporter .sgs-progress-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:5px;font-size:10.5px;color:rgba(235,235,245,.7);font-variant-numeric:tabular-nums}',
    '#sgs-mp4-exporter .sgs-result{height:100%;overflow-y:auto;font-size:10.5px;line-height:1.45;padding:6px 8px;border-radius:8px;word-break:break-all;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent}',
    '#sgs-mp4-exporter .sgs-result::-webkit-scrollbar{width:5px}',
    '#sgs-mp4-exporter .sgs-result::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}',
    '#sgs-mp4-exporter .sgs-result.idle{display:flex;align-items:center;justify-content:center;text-align:center;background:rgba(255,255,255,.03);color:rgba(235,235,245,.38);box-shadow:inset 0 0 0 1px rgba(255,255,255,.055);letter-spacing:.01em}',
    '#sgs-mp4-exporter .sgs-result.ok{background:rgba(48,209,88,.13);color:#A8E9B8;box-shadow:inset 0 0 0 1px rgba(48,209,88,.24)}',
    '#sgs-mp4-exporter .sgs-result.err{background:rgba(255,69,58,.13);color:#FFB3AC;box-shadow:inset 0 0 0 1px rgba(255,69,58,.26)}',
    '#sgs-mp4-exporter .sgs-list .sgs-skel{flex:none}',
    '#sgs-mp4-exporter .sgs-settings{padding:2px 10px 10px;display:flex;flex-direction:column;min-height:0}',
    '#sgs-mp4-exporter .sgs-settings[hidden]{display:none}',
    '#sgs-mp4-exporter .sgs-set-head{flex:none;display:flex;align-items:center;gap:6px;padding:2px 1px 8px}',
    '#sgs-mp4-exporter .sgs-set-back{border:0;background:rgba(255,255,255,.07);color:rgba(235,235,245,.82);font:inherit;font-size:10.5px;font-weight:500;padding:3px 8px;border-radius:7px;cursor:pointer;transition:background .16s ease,transform .1s ease}',
    '#sgs-mp4-exporter .sgs-set-back:hover{background:rgba(255,255,255,.14);color:#fff}',
    '#sgs-mp4-exporter .sgs-set-back:active{transform:scale(.96)}',
    '#sgs-mp4-exporter .sgs-set-title{flex:1;text-align:center;font-size:11.5px;font-weight:600;letter-spacing:.03em;color:rgba(245,245,247,.9)}',
    '#sgs-mp4-exporter .sgs-set-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.2) transparent;margin:0 -2px;padding:1px 2px 3px;display:flex;flex-direction:column;justify-content:space-between;gap:8px}',
    '#sgs-mp4-exporter .sgs-set-scroll::-webkit-scrollbar{width:5px}',
    '#sgs-mp4-exporter .sgs-set-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}',
    '#sgs-mp4-exporter .sgs-set-card{flex:0 0 auto;padding:5px 9px 6px;border-radius:12px;background:rgba(255,255,255,.045);box-shadow:inset 0 0 0 1px rgba(255,255,255,.055);margin-bottom:0}',
    '#sgs-mp4-exporter .sgs-set-card-title{padding:4px 2px 3px;font-size:10.5px;font-weight:600;letter-spacing:.08em;color:rgba(235,235,245,.5)}',
    '#sgs-mp4-exporter .sgs-set-row{display:flex;align-items:center;gap:8px;min-height:35px;padding:3px 0}',
    '#sgs-mp4-exporter .sgs-set-row .sgs-label{width:48px;font-size:11px;color:rgba(235,235,245,.82)}',
    '#sgs-mp4-exporter .sgs-set-row .sgs-seg{padding:2px;border-radius:7px;background:rgba(255,255,255,.055)}',
    '#sgs-mp4-exporter .sgs-set-row .sgs-seg button{font-size:11px;padding:4px 0;border-radius:5px}',
    '#sgs-mp4-exporter .sgs-set-row .sgs-seg button:disabled{opacity:.38;cursor:default}',
    '#sgs-mp4-exporter .sgs-set-row.is-disabled{opacity:.5}',
    '#sgs-mp4-exporter .sgs-set-tip{padding:2px 2px 5px;font-size:10px;line-height:1.45;color:rgba(235,235,245,.46)}',
    '#sgs-mp4-exporter .sgs-set-note{margin-left:auto;font-size:10px;color:rgba(235,235,245,.46);white-space:nowrap}',
    '#sgs-mp4-exporter .sgs-set-about{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;padding:1px 4px 3px;font-size:10.5px;color:rgba(235,235,245,.46);letter-spacing:.01em}',
    '#sgs-mp4-exporter .sgs-set-about b{font-weight:600;color:rgba(235,235,245,.7);letter-spacing:.01em}',
    '#sgs-mp4-exporter .sgs-ver{font-size:9.5px;font-weight:600;padding:1px 6px;border-radius:5px;background:rgba(255,255,255,.07);color:rgba(235,235,245,.62);font-variant-numeric:tabular-nums}',
    '@media (prefers-reduced-transparency: reduce){#sgs-mp4-exporter .sgs-card{background:rgba(28,28,30,.95);-webkit-backdrop-filter:none;backdrop-filter:none}#sgs-mp4-mask{background:#050506;-webkit-backdrop-filter:none;backdrop-filter:none}}',
    '@media (prefers-reduced-motion: reduce){#sgs-mp4-exporter *,#sgs-mp4-mask *{animation:none !important;transition:opacity .15s linear !important}}',
    '@media (prefers-contrast: more){#sgs-mp4-exporter .sgs-card{background:#1C1C1E;box-shadow:0 0 0 1px #fff}}',
    // 全屏导出遮罩：导出期间完全盖住游戏画面（回放场景在遮罩下离线渲染），用户只看到转换进度
    '#sgs-mp4-mask{position:fixed;inset:0;z-index:2147483200;display:none;align-items:center;justify-content:center;color:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","PingFang SC","Helvetica Neue",Arial,sans-serif;background:radial-gradient(120% 95% at 50% 32%,#1B1B1F 0%,#0D0D10 58%,#050506 100%);-webkit-backdrop-filter:blur(30px) saturate(120%);backdrop-filter:blur(30px) saturate(120%);-webkit-user-select:none;user-select:none}',
    '#sgs-mp4-mask.show{display:flex}',
    '#sgs-mp4-mask .sgs-mask-card{width:min(460px,calc(100vw - 48px));padding:36px 32px 26px;border-radius:30px;background:linear-gradient(180deg,rgba(54,54,60,.56) 0%,rgba(30,30,34,.62) 100%);box-shadow:0 36px 90px rgba(0,0,0,.6),0 2px 10px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.075);display:flex;flex-direction:column;align-items:center;text-align:center;animation:sgsMaskIn .32s cubic-bezier(.2,.9,.3,1) both}',
    '@keyframes sgsMaskIn{from{opacity:0;transform:scale(.96) translateY(10px)}to{opacity:1;transform:none}}',
    '#sgs-mp4-mask .sgs-mask-icon{position:relative;width:64px;height:64px;border-radius:18px;display:grid;place-items:center;background:linear-gradient(150deg,#5BB0FF 0%,#0A84FF 46%,#0A54D8 100%);box-shadow:0 12px 30px rgba(10,120,255,.42),inset 0 1px 0 rgba(255,255,255,.45)}',
    '#sgs-mp4-mask .sgs-mask-icon svg{width:34px;height:34px;display:block}',
    '#sgs-mp4-mask .sgs-mask-icon::after{content:"";position:absolute;inset:-9px;border-radius:24px;border:1px solid rgba(80,170,255,.38);animation:sgsMaskPulse 2.2s ease-out infinite}',
    '@keyframes sgsMaskPulse{0%{transform:scale(.92);opacity:.7}70%{transform:scale(1.18);opacity:0}100%{transform:scale(1.18);opacity:0}}',
    '#sgs-mp4-mask .sgs-mask-title{margin-top:20px;font-size:20px;font-weight:600;letter-spacing:.01em}',
    '#sgs-mp4-mask .sgs-mask-sub{margin-top:6px;font-size:12.5px;color:rgba(235,235,245,.58);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-mask .sgs-mask-pct{margin-top:16px;font-size:58px;line-height:1;font-weight:600;letter-spacing:-.035em;font-variant-numeric:tabular-nums;background:linear-gradient(180deg,#FFFFFF 20%,#B8C6D9 100%);-webkit-background-clip:text;background-clip:text;color:transparent}',
    '#sgs-mp4-mask .sgs-mask-pct small{font-size:22px;font-weight:500;letter-spacing:0;margin-left:2px;color:rgba(235,235,245,.55);-webkit-text-fill-color:rgba(235,235,245,.55)}',
    '#sgs-mp4-mask .sgs-mask-bar{width:100%;height:5px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:18px}',
    '#sgs-mp4-mask .sgs-mask-fill{height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#0A84FF,#64C8FF);box-shadow:0 0 12px rgba(40,150,255,.6);transition:width .25s linear}',
    '#sgs-mp4-mask .sgs-mask-detail{margin-top:12px;min-height:17px;font-size:12px;color:rgba(235,235,245,.66);font-variant-numeric:tabular-nums;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sgs-mp4-mask .sgs-mask-note{margin-top:14px;font-size:11px;line-height:1.55;color:rgba(235,235,245,.4)}',
    '#sgs-mp4-mask .sgs-mask-cancel{margin-top:18px;border:0;cursor:pointer;font:inherit;font-size:12.5px;font-weight:500;color:rgba(235,235,245,.8);padding:8px 22px;border-radius:999px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);transition:background .16s ease,transform .1s ease}',
    '#sgs-mp4-mask .sgs-mask-cancel:hover{background:rgba(255,255,255,.16)}',
    '#sgs-mp4-mask .sgs-mask-cancel:active{transform:scale(.95)}'
  ].join('\n');

  function buildPanel() {
    if (document.getElementById('sgs-mp4-exporter')) return;
    if (!document.body) return;
    var style = document.createElement('style');
    style.id = 'sgs-mp4-style';
    style.textContent = CSS;
    document.head.appendChild(style);

    var formatBtns = '';
    FORMATS.forEach(function (f) {
      formatBtns += '<button type="button" data-format="' + f.key + '" role="radio" title="' + f.tip + '">' + f.label + '</button>';
    });
    var qBtns = '';
    Object.keys(QUALITY).forEach(function (k) {
      qBtns += '<button type="button" data-q="' + k + '" role="radio">' + QUALITY[k].label + '</button>';
    });
    var sBtns = '';
    SPEEDS.forEach(function (s) {
      sBtns += '<button type="button" data-s="' + s + '" role="radio">' + s + '×</button>';
    });
    var fpsBtns = '';
    FPS_OPTIONS.forEach(function (f) {
      fpsBtns += '<button type="button" data-fps="' + f + '" role="radio">' + f + ' FPS</button>';
    });
    var codecBtns = '';
    CODEC_PREFS.forEach(function (c) {
      codecBtns += '<button type="button" data-codec="' + c.key + '" role="radio">' + c.label + '</button>';
    });
    var tailBtns = '';
    TAIL_OPTIONS.forEach(function (s) {
      tailBtns += '<button type="button" data-tail="' + s + '" role="radio">' + s + 's</button>';
    });
    var akbpsBtns = '';
    AUDIO_KBPS_OPTIONS.forEach(function (k) {
      akbpsBtns += '<button type="button" data-akbps="' + k + '" role="radio">' + k + 'k</button>';
    });

    var root = document.createElement('div');
    root.id = 'sgs-mp4-exporter';
    root.innerHTML = '' +
      '<div class="sgs-card">' +
        '<div class="sgs-head">' +
          '<div class="sgs-title-wrap">' +
            '<div class="sgs-appicon" aria-hidden="true">' +
              '<img class="sgs-logo" src="' + LOGO_URL + '" alt="" draggable="false">' +
            '</div>' +
            '<div>' +
              '<div class="sgs-title">录像导出</div>' +
              '<div class="sgs-sub" id="sgs-mp4-status"><span class="sgs-dot" id="sgs-mp4-dot"></span><span id="sgs-mp4-status-text">正在等待游戏就绪…</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="sgs-head-actions">' +
            '<button type="button" class="sgs-icon-btn" id="sgs-mp4-settings" aria-label="导出设置" title="导出设置"><svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="2.4" stroke="currentColor" stroke-width="1.35"/><path d="M8 1.8v1.5M8 12.7v1.5M2.7 4.1l1.3.75M12 11.15l1.3.75M2.7 11.9l1.3-.75M12 4.85l1.3-.75" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></button>' +
            '<button type="button" class="sgs-icon-btn" id="sgs-mp4-hide" aria-label="隐藏面板" title="隐藏面板"><svg viewBox="0 0 16 16" fill="none"><path d="M2 8s2.2-4.2 6-4.2S14 8 14 8s-2.2 4.2-6 4.2S2 8 2 8z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/><path d="M3.2 12.8L12.8 3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>' +
            '<button type="button" class="sgs-icon-btn" id="sgs-mp4-collapse" aria-label="收起或展开面板" title="收起 / 展开"><svg viewBox="0 0 12 12" fill="none"><path d="M2 8l4-4 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<div class="sgs-body">' +
          '<div class="sgs-main" id="sgs-mp4-main">' +
            '<section class="sgs-sec">' +
              '<div class="sgs-sec-head"><span>战绩录像</span><span class="sgs-sec-meta" id="sgs-mp4-count"></span><button type="button" class="sgs-text-btn" id="sgs-mp4-local" title="从本地 .sgs 文件导出">本地 .sgs</button><button type="button" class="sgs-text-btn" id="sgs-mp4-refresh">刷新</button></div>' +
              '<div class="sgs-tabs" id="sgs-mp4-tabs" role="tablist" aria-label="战绩来源">' +
                '<button type="button" data-tab="recent" role="tab" aria-selected="true">最近 30 局<b class="sgs-tab-n" id="sgs-mp4-n-recent">0</b></button>' +
                '<button type="button" data-tab="keep" role="tab" aria-selected="false">收藏对局<b class="sgs-tab-n" id="sgs-mp4-n-keep">0</b></button>' +
              '</div>' +
              '<div class="sgs-list" id="sgs-mp4-records"></div>' +
            '</section>' +
            '<div class="sgs-main-foot">' +
              '<button type="button" class="sgs-summary" id="sgs-mp4-summary" title="打开导出设置"><span class="sgs-summary-flow" id="sgs-mp4-summary-flow">后台渲染 · 高清 · 1× · 30 FPS · 含声音</span><span class="sgs-summary-edit">设置 ›</span></button>' +
              '<div class="sgs-est-wrap"><div class="sgs-est" id="sgs-mp4-est">选择一条战绩后显示预计大小</div></div>' +
              '<div class="sgs-action">' +
                '<div class="sgs-cta-slot">' +
                  '<button type="button" class="sgs-primary" id="sgs-mp4-export" disabled>导出 MP4 视频</button>' +
                  '<div class="sgs-progress" id="sgs-mp4-progress-wrap" hidden>' +
                    '<div class="sgs-bar"><div class="sgs-bar-fill" id="sgs-mp4-progress"></div></div>' +
                    '<div class="sgs-progress-row"><span id="sgs-mp4-progress-text">准备中…</span><button type="button" class="sgs-text-btn" id="sgs-mp4-cancel">取消</button></div>' +
                  '</div>' +
                '</div>' +
                '<div class="sgs-msg-slot"><div class="sgs-result idle" id="sgs-mp4-result">导出完成后在此显示结果</div></div>' +
                '<input type="file" id="sgs-mp4-file" accept=".sgs" hidden>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="sgs-settings" id="sgs-mp4-settings-view" hidden>' +
            '<div class="sgs-set-head">' +
              '<button type="button" class="sgs-set-back" id="sgs-mp4-back">‹ 返回</button>' +
              '<div class="sgs-set-title">导出设置</div>' +
              '<button type="button" class="sgs-text-btn" id="sgs-mp4-reset">恢复默认</button>' +
            '</div>' +
            '<div class="sgs-set-scroll">' +
              '<div class="sgs-set-card">' +
                '<div class="sgs-set-card-title">视频</div>' +
                '<div class="sgs-set-row"><div class="sgs-label">格式</div><div class="sgs-seg" id="sgs-mp4-format" role="radiogroup" aria-label="视频格式">' + formatBtns + '</div></div>' +
                '<div class="sgs-set-tip" id="sgs-mp4-format-tip">' + FORMATS[0].tip + '</div>' +
                '<div class="sgs-set-row"><div class="sgs-label">渲染</div><div class="sgs-seg" id="sgs-mp4-render" role="radiogroup" aria-label="渲染模式"><button type="button" data-rm="background" role="radio">后台渲染</button><button type="button" data-rm="live" role="radio">当前窗口</button></div></div>' +
                '<div class="sgs-set-row"><div class="sgs-label">画质</div><div class="sgs-seg" id="sgs-mp4-quality" role="radiogroup" aria-label="画质">' + qBtns + '</div></div>' +
                '<div class="sgs-set-row"><div class="sgs-label">帧率</div><div class="sgs-seg" id="sgs-mp4-fps" role="radiogroup" aria-label="帧率">' + fpsBtns + '</div></div>' +
                '<div class="sgs-set-tip">帧率最低 30 FPS；60 FPS 更流畅，后台渲染耗时相应增加。</div>' +
                '<div class="sgs-set-row"><div class="sgs-label">编码</div><div class="sgs-seg" id="sgs-mp4-codec" role="radiogroup" aria-label="编码偏好">' + codecBtns + '</div></div>' +
              '</div>' +
              '<div class="sgs-set-card">' +
                '<div class="sgs-set-card-title">回放与声音</div>' +
                '<div class="sgs-set-row"><div class="sgs-label">倍速</div><div class="sgs-seg" id="sgs-mp4-speed" role="radiogroup" aria-label="倍速">' + sBtns + '</div></div>' +
                '<div class="sgs-set-row"><div class="sgs-label">结尾</div><div class="sgs-seg" id="sgs-mp4-tail" role="radiogroup" aria-label="结尾停留">' + tailBtns + '</div></div>' +
                '<div class="sgs-set-row"><div class="sgs-label">声音</div><label class="sgs-switch"><input type="checkbox" id="sgs-mp4-audio" aria-label="包含声音"><span class="sgs-switch-track"><span class="sgs-switch-knob"></span></span></label><span class="sgs-set-note">实时导出仍可听</span></div>' +
                '<div class="sgs-set-row" id="sgs-mp4-akbps-row"><div class="sgs-label">音频码率</div><div class="sgs-seg" id="sgs-mp4-akbps" role="radiogroup" aria-label="音频码率">' + akbpsBtns + '</div></div>' +
              '</div>' +
              '<div class="sgs-set-about"><span>作者 <b>@softbad123</b> · GitHub</span><span class="sgs-ver">v1.5</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    dom.root = root;
    dom.body = root.querySelector('.sgs-body');
    dom.status = root.querySelector('#sgs-mp4-status-text');
    dom.dot = root.querySelector('#sgs-mp4-dot');
    dom.list = root.querySelector('#sgs-mp4-records');
    dom.count = root.querySelector('#sgs-mp4-count');
    dom.refreshBtn = root.querySelector('#sgs-mp4-refresh');
    dom.est = root.querySelector('#sgs-mp4-est');
    dom.mainView = root.querySelector('#sgs-mp4-main');
    dom.settingsView = root.querySelector('#sgs-mp4-settings-view');
    dom.settingsBtn = root.querySelector('#sgs-mp4-settings');
    dom.summaryBtn = root.querySelector('#sgs-mp4-summary');
    dom.summaryFlow = root.querySelector('#sgs-mp4-summary-flow');
    dom.backBtn = root.querySelector('#sgs-mp4-back');
    dom.resetBtn = root.querySelector('#sgs-mp4-reset');
    dom.akbpsRow = root.querySelector('#sgs-mp4-akbps-row');
    dom.formatTip = root.querySelector('#sgs-mp4-format-tip');
    dom.exportBtn = root.querySelector('#sgs-mp4-export');
    dom.progressWrap = root.querySelector('#sgs-mp4-progress-wrap');
    dom.progressFill = root.querySelector('#sgs-mp4-progress');
    dom.progressText = root.querySelector('#sgs-mp4-progress-text');
    dom.cancelBtn = root.querySelector('#sgs-mp4-cancel');
    dom.result = root.querySelector('#sgs-mp4-result');
    dom.audioInput = root.querySelector('#sgs-mp4-audio');
    dom.localBtn = root.querySelector('#sgs-mp4-local');
    dom.fileInput = root.querySelector('#sgs-mp4-file');
    dom.collapseBtn = root.querySelector('#sgs-mp4-collapse');
    dom.hideBtn = root.querySelector('#sgs-mp4-hide');
    dom.tabRecentN = root.querySelector('#sgs-mp4-n-recent');
    dom.tabKeepN = root.querySelector('#sgs-mp4-n-keep');

    // 恢复悬浮球（面板隐藏后点击重新打开）
    var restore = document.createElement('button');
    restore.type = 'button';
    restore.id = 'sgs-mp4-restore';
    restore.setAttribute('aria-label', '打开录像导出面板');
    restore.title = '打开录像导出面板';
    restore.innerHTML = '<span class="sgs-restore-ic"><img class="sgs-logo" src="' + LOGO_URL + '" alt="" draggable="false"></span>';
    document.body.appendChild(restore);
    dom.restore = restore;

    function viewport() {
      return { w: window.innerWidth || document.documentElement.clientWidth || 1280, h: window.innerHeight || document.documentElement.clientHeight || 720 };
    }
    // 界面位置用“边锚点 + 边距”保存：靠近右/下边界时锚定右/下边，
    // 折叠、隐藏与展开只改变朝屏幕内侧伸缩的方向（右边缘 / 下边缘保持不动），
    // 不会因宽度/高度变化触发夹取而把保存的坐标改掉，来回切换不挪位。
    var PANEL_W_FALLBACK = 320, PANEL_H_FALLBACK = 560, COLLAPSED_FALLBACK = 32, RESTORE_SIZE = 34;
    // 视口高度不足时只压缩顶部战绩/收藏对局列表：宽度、底部操作区与字号保持原尺寸，不做整体缩放
    var LIST_MAX_H = 300, LIST_MIN_H = 40, PANEL_MARGIN = 8;
    var nonListH = PANEL_H_FALLBACK - LIST_MAX_H;   // 标题区 + 底部操作区实测高度（缓存）
    function listTargetForViewport(vp) {
      // 预留视口另一侧的 8px 安全边 + 当前锚点边距，避免压缩后仍被 placeByAnchor 夹紧而出现 1–8px 挪位
      var anchorInset = (hasAnchor() && typeof ui.oy === 'number' && isFinite(ui.oy)) ? Math.max(PANEL_MARGIN, ui.oy) : 16;
      var avail = Math.floor(vp.h - PANEL_MARGIN - anchorInset - nonListH);
      return Math.max(LIST_MIN_H, Math.min(LIST_MAX_H, avail));
    }
    function fitListHeight(vp) {
      if (!dom.list) return;
      if (ui.view !== 'main') return;   // 设置页不测量/改动主列表高度，返回主视图后重新按视口计算
      // 展开且可见时实时测量非列表区（包含摘要、进度槽与固定高度结果区）；收起/隐藏时沿用缓存值
      if (!ui.hidden && !ui.collapsed && root.offsetWidth && dom.list.offsetHeight > 0) {
        var measured = root.offsetHeight - dom.list.offsetHeight;
        if (measured > 60) nonListH = measured;
      }
      var next = listTargetForViewport(vp) + 'px';
      if (dom.list.style.height !== next) dom.list.style.height = next;
    }
    // 主视图与导出设置页保持同一面板高度：设置页自身撑满到「非列表区 + 目标列表高」
    function sizeSettingsView(vp) {
      if (!dom.settingsView) return;
      var headEl = root.querySelector('.sgs-head');
      var headH = (headEl && headEl.offsetHeight) ? headEl.offsetHeight : 52;
      var targetPaneH = nonListH + listTargetForViewport(vp);
      var h = Math.max(120, targetPaneH - headH - 8);   // 8px = .sgs-body 底部内边距
      var next = h + 'px';
      if (dom.settingsView.style.height !== next) dom.settingsView.style.height = next;
    }
    function hasAnchor() {
      return (ui.ax === 'left' || ui.ax === 'right') && (ui.ay === 'top' || ui.ay === 'bottom') &&
        typeof ui.ox === 'number' && isFinite(ui.ox) && typeof ui.oy === 'number' && isFinite(ui.oy);
    }
    function captureAnchor(nx, ny, w, h, vp) {
      var right = (nx + w / 2) > (vp.w / 2);
      var bottom = (ny + h / 2) > (vp.h / 2);
      ui.ax = right ? 'right' : 'left';
      ui.ay = bottom ? 'bottom' : 'top';
      ui.ox = Math.max(8, right ? (vp.w - (nx + w)) : nx);
      ui.oy = Math.max(8, bottom ? (vp.h - (ny + h)) : ny);
      ui.px = Math.round(nx);
      ui.py = Math.round(ny);
    }
    function placeByAnchor(el, w, h, vp) {
      var left = ui.ax === 'right' ? vp.w - w - ui.ox : ui.ox;
      var top = ui.ay === 'bottom' ? vp.h - h - ui.oy : ui.oy;
      left = Math.min(Math.max(8, left), Math.max(8, vp.w - w - 8));
      top = Math.min(Math.max(8, top), Math.max(8, vp.h - h - 8));
      left = Math.round(left); top = Math.round(top);
      el.style.left = left + 'px';
      el.style.top = top + 'px';
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      return { x: left, y: top };
    }
    function applyLayout() {
      var vp = viewport();
      root.classList.toggle('collapsed', !!ui.collapsed);
      if (ui.hidden) { root.classList.add('hidden'); restore.classList.add('show'); }
      else { root.classList.remove('hidden'); restore.classList.remove('show'); }
      fitListHeight(vp);
      if (!ui.hidden && !ui.collapsed) sizeSettingsView(vp);
      var w = 0, h = 0;
      if (!ui.hidden) {
        w = root.offsetWidth || (ui.collapsed ? COLLAPSED_FALLBACK : PANEL_W_FALLBACK);
        h = root.offsetHeight || (ui.collapsed ? COLLAPSED_FALLBACK : PANEL_H_FALLBACK);
        if (!ui.collapsed && root.offsetWidth) { ui.pw = root.offsetWidth; ui.ph = root.offsetHeight; }
      }
      // 首次布局（含旧版本保存的左上角坐标）：把保存的坐标或当前可见对象的左上角换算成边锚点
      if (!hasAnchor()) {
        var legacyXY = typeof ui.px === 'number' && typeof ui.py === 'number' && isFinite(ui.px) && isFinite(ui.py);
        if (ui.hidden) {
          if (legacyXY) captureAnchor(ui.px, ui.py, PANEL_W_FALLBACK, PANEL_H_FALLBACK, vp);
          // 否则与 CSS 初始位置一致：右下角（right:16px; bottom:16px）
          else { ui.ax = 'right'; ui.ay = 'bottom'; ui.ox = 16; ui.oy = 16; }
        } else if (legacyXY) {
          captureAnchor(ui.px, ui.py, w || PANEL_W_FALLBACK, h || PANEL_H_FALLBACK, vp);
        } else {
          var r0 = root.getBoundingClientRect();
          captureAnchor(r0.left, r0.top, w || PANEL_W_FALLBACK, h || PANEL_H_FALLBACK, vp);
        }
      }
      if (hasAnchor()) {
        if (ui.hidden) {
          // 恢复球与面板共用同一组边锚点：拖动恢复球后重新展开，面板从恢复球所在角向内展开
          var rp = placeByAnchor(restore, RESTORE_SIZE, RESTORE_SIZE, vp);
          restore.style.left = rp.x + 'px';
          restore.style.top = rp.y + 'px';
        } else {
          var pp = placeByAnchor(root, w, h, vp);
          ui.px = pp.x; ui.py = pp.y;
          placeByAnchor(restore, RESTORE_SIZE, RESTORE_SIZE, vp);
        }
      }
    }
    dom.relayout = applyLayout;
    function syncViewUI() {
      var isSet = ui.view === 'settings';
      if (dom.mainView) dom.mainView.hidden = isSet;
      if (dom.settingsView) dom.settingsView.hidden = !isSet;
      if (dom.settingsBtn) {
        dom.settingsBtn.classList.toggle('on', isSet);
        dom.settingsBtn.title = isSet ? '返回导出面板' : '导出设置';
        dom.settingsBtn.setAttribute('aria-label', isSet ? '返回导出面板' : '导出设置');
      }
      if (dom.relayout) dom.relayout();
    }
    function setView(v) {
      var next = v === 'settings' ? 'settings' : 'main';
      if (ui.view === next) return;
      ui.view = next;
      syncViewUI();
    }
    function setCollapsed(v, persist) {
      ui.collapsed = !!v;
      applyLayout();
      if (persist !== false) saveUiPref();
      updateEstimate();
    }

    // 标题栏拖动（pointer events，支持鼠标/触屏；排除按钮）
    var head = root.querySelector('.sgs-head');
    var drag = null;
    function preventNativeDrag(el) {
      el.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
    }
    preventNativeDrag(root);
    preventNativeDrag(restore);
    head.addEventListener('pointerdown', function (ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      if (ev.target && ev.target.closest && ev.target.closest('button')) return;
      var r = root.getBoundingClientRect();
      drag = { id: ev.pointerId, dx: ev.clientX - r.left, dy: ev.clientY - r.top, moved: false, sx: ev.clientX, sy: ev.clientY };
      try { head.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
      if (ev.cancelable) ev.preventDefault();
    });
    head.addEventListener('pointermove', function (ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(ev.clientX - drag.sx) < 4 && Math.abs(ev.clientY - drag.sy) < 4) return;
      drag.moved = true;
      root.classList.add('dragging');
      var vp = viewport();
      var w = root.offsetWidth || (ui.collapsed ? COLLAPSED_FALLBACK : PANEL_W_FALLBACK);
      var h = root.offsetHeight || (ui.collapsed ? COLLAPSED_FALLBACK : 64);
      var nx = Math.min(Math.max(8, ev.clientX - drag.dx), Math.max(8, vp.w - w - 8));
      var ny = Math.min(Math.max(8, ev.clientY - drag.dy), Math.max(8, vp.h - h - 8));
      ui.px = Math.round(nx);
      ui.py = Math.round(ny);
      root.style.left = ui.px + 'px';
      root.style.top = ui.py + 'px';
      root.style.right = 'auto';
      root.style.bottom = 'auto';
    });
    function endDrag(ev, cancelled) {
      if (!drag) return;
      var d = drag;
      drag = null;
      root.classList.remove('dragging');
      try { head.releasePointerCapture(d.id); } catch (e) { /* ignore */ }
      if (d.moved) {
        // 拖动结束按当前所在半区记录边锚点：贴近右/下边界则锚定该边，收起/展开时贴边伸缩不挪位
        captureAnchor(ui.px, ui.py, root.offsetWidth || ui.pw || (ui.collapsed ? COLLAPSED_FALLBACK : PANEL_W_FALLBACK),
          root.offsetHeight || ui.ph || (ui.collapsed ? COLLAPSED_FALLBACK : 64), viewport());
        applyLayout();
        saveUiPref();
      } else if (ui.collapsed && !cancelled) {
        // 收起态只保留一个干净的圆角图标，点击图标（未拖动且未被取消）即展开
        setCollapsed(false);
      }
    }
    head.addEventListener('pointerup', function (ev) { endDrag(ev, false); });
    head.addEventListener('pointercancel', function (ev) { endDrag(ev, true); });

    // 隐藏态恢复球拖动：与面板共用边锚点，拖动不触发展开，未移动点击才展开
    var rdrag = null;
    restore.addEventListener('pointerdown', function (ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      // 用布局坐标而非 getBoundingClientRect：hover 的 scale(1.05) 会放大包围盒，拖动开始后取消缩放会造成 1–2px 跳位
      var rl = parseFloat(restore.style.left), rt = parseFloat(restore.style.top);
      if (!isFinite(rl) || !isFinite(rt)) { var rr = restore.getBoundingClientRect(); rl = rr.left; rt = rr.top; }
      rdrag = { id: ev.pointerId, dx: ev.clientX - rl, dy: ev.clientY - rt, moved: false, sx: ev.clientX, sy: ev.clientY };
      try { restore.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
      if (ev.cancelable) ev.preventDefault();
    });
    restore.addEventListener('pointermove', function (ev) {
      if (!rdrag || ev.pointerId !== rdrag.id) return;
      if (!rdrag.moved && Math.abs(ev.clientX - rdrag.sx) < 4 && Math.abs(ev.clientY - rdrag.sy) < 4) return;
      rdrag.moved = true;
      restore.classList.add('dragging');
      var vp = viewport();
      var nx = Math.min(Math.max(8, ev.clientX - rdrag.dx), Math.max(8, vp.w - RESTORE_SIZE - 8));
      var ny = Math.min(Math.max(8, ev.clientY - rdrag.dy), Math.max(8, vp.h - RESTORE_SIZE - 8));
      restore.style.left = Math.round(nx) + 'px';
      restore.style.top = Math.round(ny) + 'px';
      restore.style.right = 'auto';
      restore.style.bottom = 'auto';
    });
    function endRestoreDrag(ev, cancelled) {
      if (!rdrag) return;
      var d = rdrag;
      rdrag = null;
      restore.classList.remove('dragging');
      try { restore.releasePointerCapture(d.id); } catch (e) { /* ignore */ }
      if (d.moved) {
        var rl = parseFloat(restore.style.left), rt = parseFloat(restore.style.top);
        if (!isFinite(rl) || !isFinite(rt)) { var rr = restore.getBoundingClientRect(); rl = rr.left; rt = rr.top; }
        captureAnchor(rl, rt, RESTORE_SIZE, RESTORE_SIZE, viewport());
        applyLayout();
        saveUiPref();
      } else if (!cancelled) {
        ui.hidden = false;
        saveUiPref();
        applyLayout();
      }
    }
    restore.addEventListener('pointerup', function (ev) { endRestoreDrag(ev, false); });
    restore.addEventListener('pointercancel', function (ev) { endRestoreDrag(ev, true); });

    dom.collapseBtn.addEventListener('click', function () { setCollapsed(!ui.collapsed); });
    dom.hideBtn.addEventListener('click', function () {
      ui.hidden = true;
      saveUiPref();
      applyLayout();
    });
    restore.addEventListener('click', function (ev) {
      // 鼠标 / 触屏点击已由 pointerup 处理；这里只保留键盘触发（detail=0），并拦截拖动后补发的 click
      if (ev && ev.detail > 0) return;
      ui.hidden = false;
      saveUiPref();
      applyLayout();
    });
    window.addEventListener('resize', function () { applyLayout(); });
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.key !== 'Escape') return;
      if (ui.view === 'settings') { setView('main'); return; }
      if (ui.hidden) { ui.hidden = false; saveUiPref(); applyLayout(); }
    });

    loadUiPref();
    ui.view = 'main';
    syncViewUI();
    root.querySelector('#sgs-mp4-refresh').addEventListener('click', function () { loadRecords(true); });
    root.querySelector('#sgs-mp4-tabs').addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-tab]') : null;
      if (!b || state.busy || ui.loading || ui.selBusy) return;
      setTab(b.getAttribute('data-tab'));
    });
    root.querySelector('#sgs-mp4-export').addEventListener('click', function () { doExport(); });
    root.querySelector('#sgs-mp4-settings').addEventListener('click', function () { setView(ui.view === 'settings' ? 'main' : 'settings'); });
    root.querySelector('#sgs-mp4-summary').addEventListener('click', function () { if (!state.busy) setView('settings'); });
    root.querySelector('#sgs-mp4-back').addEventListener('click', function () { setView('main'); });
    root.querySelector('#sgs-mp4-reset').addEventListener('click', function () {
      if (state.busy) return;
      ui.quality = 'high'; ui.speed = 1; ui.audio = true; ui.renderMode = 'background';
      ui.fps = DEFAULT_FPS; ui.format = DEFAULT_FORMAT; ui.codecPref = 'auto'; ui.audioKbps = DEFAULT_AUDIO_KBPS; ui.tailSec = DEFAULT_TAIL_SEC;
      state.codecLabel = '';
      saveUiPref();
      updateControls(); updateEstimate();
      setResultIdle('已恢复默认导出设置');
    });
    root.querySelector('#sgs-mp4-cancel').addEventListener('click', function () { if (state.busy) { state.cancel = true; setProgress(0, '正在取消…'); } });
    root.querySelector('#sgs-mp4-local').addEventListener('click', function () { try { dom.fileInput.click(); } catch (e) { /* ignore */ } });
    root.querySelector('#sgs-mp4-file').addEventListener('change', onLocalFile);

    var formatBox = root.querySelector('#sgs-mp4-format');
    formatBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-format]') : null;
      if (!b || state.busy) return;
      ui.format = normalizeFormat(b.getAttribute('data-format'));
      var fmtNowClick = formatInfo(ui.format);
      if (ui.codecPref === 'avc' && !fmtNowClick.canAvc) ui.codecPref = 'auto';
      if (ui.codecPref === 'vp9' && !fmtNowClick.canVp9) ui.codecPref = 'auto';
      state.codecLabel = '';
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var qBox = root.querySelector('#sgs-mp4-quality');
    qBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-q]') : null;
      if (!b || state.busy) return;
      ui.quality = b.getAttribute('data-q');
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var fpsBox = root.querySelector('#sgs-mp4-fps');
    fpsBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-fps]') : null;
      if (!b || state.busy) return;
      ui.fps = normalizeFps(b.getAttribute('data-fps'));
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var codecBox = root.querySelector('#sgs-mp4-codec');
    codecBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-codec]') : null;
      if (!b || state.busy) return;
      var codecClicked = b.getAttribute('data-codec');
      if (codecClicked !== 'avc' && codecClicked !== 'vp9') codecClicked = 'auto';
      var fmtCodec = formatInfo(ui.format);
      if (codecClicked === 'avc' && !fmtCodec.canAvc) return;
      if (codecClicked === 'vp9' && !fmtCodec.canVp9) return;
      ui.codecPref = codecClicked;
      state.codecLabel = '';
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var tailBox = root.querySelector('#sgs-mp4-tail');
    tailBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-tail]') : null;
      if (!b || state.busy) return;
      var v = Number(b.getAttribute('data-tail'));
      ui.tailSec = TAIL_OPTIONS.indexOf(v) >= 0 ? v : DEFAULT_TAIL_SEC;
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var kbpsBox = root.querySelector('#sgs-mp4-akbps');
    kbpsBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-akbps]') : null;
      if (!b || state.busy || !ui.audio) return;
      var v = Number(b.getAttribute('data-akbps'));
      ui.audioKbps = AUDIO_KBPS_OPTIONS.indexOf(v) >= 0 ? v : DEFAULT_AUDIO_KBPS;
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var rBox = root.querySelector('#sgs-mp4-render');
    rBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-rm]') : null;
      if (!b || state.busy) return;
      ui.renderMode = b.getAttribute('data-rm') === 'live' ? 'live' : 'background';
      saveUiPref();
      updateControls(); updateEstimate();
    });
    var sBox = root.querySelector('#sgs-mp4-speed');
    sBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button[data-s]') : null;
      if (!b || state.busy) return;
      ui.speed = Number(b.getAttribute('data-s')) || 1;
      saveUiPref();
      updateControls(); updateEstimate();
    });
    root.querySelector('#sgs-mp4-audio').addEventListener('change', function (ev) {
      ui.audio = !!ev.target.checked;
      saveUiPref();
      updateControls(); updateEstimate();
    });
  }

  // ================================================================ 战绩加载与轮询
  async function loadRecords(manual) {
    if (ui.loading) return;
    if (!gameReady()) { if (manual) setStatus('游戏尚未就绪', 'idle'); return; }
    ui.loading = true;
    ui.loadError = '';
    if (!manual) state.lobbyKids = state.lobbyKids || snapshotKids();
    renderList();
    updateControls();
    try {
      var lists = await fetchRecords();
      ui.recordsByTab.recent = (lists.recent || []).map(buildVM);
      ui.recordsByTab.keep = (lists.keep || []).map(buildVM);
      ui.records = ui.recordsByTab[ui.tab] || ui.recordsByTab.recent;
      // 若选中项仍在当前选单里，保留选中状态并指向新视图模型；否则清除
      var keptVM = null;
      for (var i = 0; i < ui.records.length; i++) if (ui.records[i].gameID === ui.selectedId) keptVM = ui.records[i];
      if (keptVM) { if (ui.selInfo) ui.selInfo.rec = keptVM; }
      else { ui.selectedId = null; ui.selInfo = null; ui.selBuf = null; }
      ui.loading = false;
      renderList();
      updateControls();
      updateEstimate();
      if (!state.busy) setStatus('已就绪 · 战绩 ' + ui.recordsByTab.recent.length + ' 条 · 收藏 ' + ui.recordsByTab.keep.length + ' 条', 'ok');
      // v3.4.0：座次默认走回放二进制快速解析，不再在后台自动启动隐藏实例（仅在缺少证据的记录上按需兜底）
    } catch (e) {
      ui.loading = false;
      ui.loadError = '战绩读取失败：' + errText(e);
      renderList();
      updateControls();
      if (!state.busy) setStatus('战绩读取失败', 'err');
      if (!manual) setTimeout(function () { if (!state.busy && totalRecordCount() === 0) loadRecords(false); }, 4000);
    }
  }

  function detectVideoLabel() {
    if (state.codecLabel) return;
    if (typeof VideoEncoder === 'undefined') { state.codecLabel = '不可用'; return; }
    var q = QUALITY[ui.quality] || QUALITY.high;
    pickVideoConfig(1280, 720, q.mbps * 1000000, normalizeFps(ui.fps), ui.codecPref, ui.format).then(function (pick) {
      state.codecLabel = pick.label;
      if (dom.root) updateEstimate();
    }).catch(function () {
      state.codecLabel = '不可用';
      if (dom.root) updateEstimate();
    });
  }

  function boot() {
    state.lobbyKids = snapshotKids();
    buildPanel();
    if (!dom.root) return;
    detectVideoLabel();
    updateControls();
    updateEstimate();
    renderList();
    var started = false;
    setInterval(function () {
      if (!dom.root) { buildPanel(); if (!dom.root) return; }
      if (state.busy) return;
      if (!gameReady()) {
        ui.ready = false;
        setStatus('正在等待进入游戏…', 'idle');
        started = false;
        return;
      }
      ui.ready = true;
      var rmNow = rmMgr();
      if (rmNow && rmNow.replayStatus === 0 && !rmNow.isReplaying) {
        state.idleSig = snapshotSig();
        if (!state.lobbySig) state.lobbySig = state.idleSig;
        else if (snapshotSig() === state.lobbySig || !findSceneExit()) state.lobbySig = state.idleSig;
      }
      if (inLobby()) state.lobbyKids = snapshotKids();
      if (!started) {
        // v1.5：“已连接”只取决于战绩管理器（战绩列表所需）；回放管理器只在读取录像地址与当前窗口实时回放时用到，
        // 不应阻塞面板就绪，否则某一实例未捕获时面板会一直停在“正在连接游戏服务…”，而刷新其实已能读到战绩。
        if (!zjMgr()) { setStatus('正在连接游戏服务…', 'idle'); return; }
        started = true;
        if (!state.lobbySig) state.lobbySig = snapshotSig();
        if (totalRecordCount() === 0 && !ui.loading) loadRecords(false);
        else if (!state.busy) setStatus('已就绪', 'ok');
      }
      maybePrewarmBgEngine();
      updateControls();
    }, 600);
  }

  // 等 body 就绪后启动
  if (document.body) boot();
  else {
    var bootTimer = setInterval(function () {
      if (document.body) { clearInterval(bootTimer); boot(); }
    }, 50);
  }

  // 调试句柄（端到端测试读取内部状态）
  window.__SGS_MP4_APP__ = { state: state, ui: ui, data: DATA, api: { currentUid: userId, selfUidFromGame: selfUidFromGame, mgrFlags: function () { return { zj: !!zjMgr(), rm: !!rmMgr(), wb: !!wbMgr() }; }, recoverMgrs: recoverMgrsFromNet, parseHead: parseHead, doExport: doExport, doExportBackground: doExportBackground, doExportLive: doExportLive, loadRecords: loadRecords, setTab: setTab, fetchReplayBytes: fetchReplayBytes, probeSeatsForBuffer: probeSeatsForBuffer, generalName: generalNameOf, buildVM: buildVM, headUrlOf: headUrlOf, headUrls: headUrlsOf, pickVideoConfig: pickVideoConfig, pickAudioConfig: pickAudioConfig, bgEngineInfo: function () { return { alive: bgEngineAlive(), parked: !!bgEngine.parked, booting: !!bgEngine.booting, prewarmTried: !!bgEngine.prewarmTried, reused: !!state.bgEngineReused }; }, lastInputAge: function () { return lastUserInputAt ? Math.round(performance.now() - lastUserInputAt) : -1; } } };
})();