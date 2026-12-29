# 三国杀网页版 · 录像导出 MP4（浏览器插件 v1.5）

作者：@softbad123（GitHub：https://github.com/softbad123）。版本号自 v3.4.3 起统一重置为 v1.1。

本版本（v1.5）修复同一浏览器两个窗口登录不同账号时，偶尔其中一个窗口一直显示「正在连接游戏服务…」而实际已能读到战绩的问题：旧版面板就绪要求战绩管理器与回放管理器同时被钩子捕获，回放管理器在进入登录场景时就已注册、容易早于钩子安装而漏捕；现改为从官方网络管理器的监听表回收两者实例，且就绪只看战绩管理器。详见下方「v1.5 更新」与「v1.5 实测」。

此前 v1.4 修复多账号共用同一浏览器配置时战绩列表与视角串号：插件旧实现从 localStorage 枚举 `<uid>lastLoginTime` 键取第一个账号，多个账号的键同时存在时所有窗口都会落到同一个账号上；现优先向当前窗口官方代码取内存中的登录账号（`UserData.Self.ClientId`），失败才回落旧枚举。详见下方「v1.4 更新」与「v1.4 实测」。

此前 v1.3 修复两处问题：① 部分录像进入后按对局 1 号位而非“我”的座位取视角（隐藏渲染实例没有大厅登录态，官方座位归属落到首个非机器人座位）；② 后台渲染启动阶段偶发卡住并报错（隐藏页深度定时器节流下轮询停摆、登录页“进入游戏”按钮只点一次、取消不生效与失效 boot 被复用；现加自动重试与可操作提示）。详见下方「v1.3 更新」与「v1.3 实测」。

本版本（v1.2）修复后台渲染在 1× / 2× 倍速下回放进度落后、成片在对局未结束时被静默截断的问题，并把截断改为显式报错、不保存不完整视频；同时修复“导出超时”误报（隐藏标签页节流导致的引擎预热 / 进入回放超时）与整屏空白帧守卫（详见下方「v1.2 更新」与「v1.2 实测」）。

在三国杀网页版内读取当前登录账号的战绩记录 → 从列表里选一条对局 → 在「导出设置」页选择渲染模式、画质、帧率、视频格式、编码偏好、倍速、结尾停留、声音与音频码率（面板实时显示**预计大小与时长**）→ 点「导出 MP4 / AVI / MOV 视频」→
插件在**后台隐藏渲染实例**（或当前窗口实时模式）里调用游戏自己的回放引擎，用**虚拟时钟离线步进渲染**（后台模式不是实时录屏）→ 用 WebCodecs 与对应封装器编成所选格式并直接下载：MP4（H.264 / VP9 / AV1 + AAC / Opus）、AVI（H.264 + AAC，RIFF 封装）、MOV（H.264 + AAC，QuickTime 封装）。

本版本（v1.1）在 v3.4.3 的防截断基础上完成四项改动：① 输出帧率最低 30 FPS，设置页可选 30 FPS / 60 FPS；② 主面板改为固定 46px 结果槽，导出完成/失败提示不再把位于页面底部的面板撑出视口；③ 版本号重置为 v1.1 并在插件源码、manifest、油猴脚本与本说明署名作者 @softbad123；④ 主面板只保留战绩列表、当前参数摘要、导出按钮与结果区，把渲染模式、画质、帧率、编码偏好、倍速、结尾停留、声音与音频码率收纳进专属「导出设置」页，战绩列表高度提升至 300px。同时修复后台与当前窗口两种模式在场景加载期间消耗开场、导致成片缺少开头的问题（见下方 v1.1 更新）。本轮修订进一步统一主面板与「导出设置」页尺寸，设置页加入视频格式选项栏（MP4 / AVI / MOV），并把设置卡片纵向均分、作者栏贴底，消除底部大块留白。

v3.4.1 修复最小化状态下的拖动与点击判定（见下方「v3.4.1 修复」）。v3.4.0 在 v3.3.3 基础上完成三项改动（用户否定 v3.3.3 的「蓝底白三角」Logo，同时反馈 2v2 等模式读取座次过慢、后台渲染性能占用偏高）：

1. **Logo 重新设计（Blender 5.3.1 建模渲染）**：放弃扁平蓝底白三角，改为黑曜石圆角底座（Inox 外圈 + 深色玻璃内面）+ 冰青→湖蓝→钴蓝→靛紫→兰紫极光渐变圆角三角环（倒角 0.030，自发光 0.62 + 清漆 0.95）+ 银铬细边；极光光晕衰减 POWER 1.9、半径 1.06、强度 0.26，两条掠射边光（顶部青 30W / 底部紫 36W）勾勒底座倒角；正交相机、1024×1024 RGBA 透明底，Cycles CPU 128 采样（`工作区\录像格式\分析\logo_blender.py`）。已同步重新生成 `icons/icon16.png`（1,032 字节）、`icon48.png`（3,497 字节）、`icon128.png`（12,771 字节）与 128px 内嵌 data URL（17,050 字符）；面板展开态 Logo 28×28、收起态 32×32、隐藏恢复球 34×34 的尺寸与布局保持不变。
2. **座次/身份读取提速**：不再为每次选择启动隐藏游戏实例，改为直接解析回放记录：① 优先取 `logicmsg.ModeGameActionOrderListNotify`（pid=200485954，`actionSeatId` + `actionOrderIndex`，`FixedViewId = actionOrderIndex + 1`）；② 其次取 `MsgFirstPhaseRole`（pid=2500360928，首座列表按 `Seat.Index` 升序循环赋 1..N）；③ 仅在两者都缺失时才回退隐藏实例探针。同时删除页面加载时自动启动常驻探针预热的调用。实测 30/30 条真实战绩全部命中 `actionOrder`，选择耗时中位数 168ms（最大 367ms），无隐藏探针实例；结果与 v3.3.0 引擎基线逐条完全一致（军争演武 于吉 6号位/反贼；2v2演武 蒋钦 4号位/先手、诸葛亮 3号位/后手）。
3. **后台渲染性能优化（保持完整导出、音画同步、无浮层）**：① 大厅空闲 3 秒且 2 秒无键鼠输入时预热隐藏实例，载入完成即停泊（停 rAF 泵、还原时钟、静音），导出直接唤醒复用，导出成功后停泊 90 秒供连续导出复用；② 活跃输入驱动的自适应节拍：最近 2 秒内有键鼠输入时按单帧耗时 ÷ 0.45 让出主线程（后台最多占约 45%），挂机时累计约 8ms 步进再让出一次任务队列；③ 编码队列阈值 8→4、整树回放浮层清理从每帧改为每 60 帧复查一次。实测 8× 军争于吉（完整 41.17s / 1,235 帧 / H.264+AAC）：边玩边导 wall 19.7s、主线程长任务合计 665ms（v3.3.3 基线 3,142ms，-79%）、最长长任务 219ms（基线 484ms）、>50ms 长帧 11 次（基线 41 次）；连续第二次导出复用实例 wall 14.9s、长任务合计 57ms。

## v1.5 更新：管理器实例兜底回收，“已连接”判定与回放管理器解耦

1. **现象**：同一浏览器两个窗口登录不同账号时，偶尔其中一个窗口的面板一直显示「正在连接游戏服务…」，但状态栏下方的战绩列表实际已经能读出来（点「刷新」即可加载），且刷新后状态很快又变回「正在连接游戏服务…」。
2. **根因**（`exporter.js` 取证）：
   - 旧 `boot()` 的 600 ms 轮询里，`started` 门要求 `zjMgr()` 与 `rmMgr()` 同时存在，缺一个就持续 `setStatus('正在连接游戏服务…')`；而 `__SGS_RM2__`（官方 `GameReplayManager` 单例）只由 `installHooks` 的 10 ms `setInterval` 轮询安装的 `EventDispatcher.prototype.on` 钩子捕获。官方 `main.min.js` 中 `LoginScene` 构造函数内即执行 `GameReplayManager.GetInstance()`，其构造时调用 `WBMgr.GetInstance().AddEventListener(ProtoBufId.CMSG_CRESPGETVIDEODATA, this, this.onRespGetVideoData)`——早于登录后 `ZhanJiManager.GetInstance().AddEventListener()` 的注册。窗口被节流或时序错峰时钩子安装可能晚于该注册，`rm` 永远抓不到，而之后注册的 `zj` 仍能抓到 → `zj` 有、`rm` 空；
   - 「刷新」按钮直接走 `loadRecords(true)` → `fetchRecords()`，只要求 `zjMgr()`，所以战绩能读出并短暂显示「已就绪 · 战绩 N 条 …」，≤600 ms 又被 `boot()` 轮询覆写回「正在连接游戏服务…」。
3. **修法**：
   - 新增 `recoverMgrsFromNet()`：官方所有协议监听都登记在 `WBMgr` 实例的 `_events` 表（Laya `EventDispatcher._createListener`：`this._events[type]` 为单个 `Handler{caller, method}` 或 `Handler` 数组，逐键容错），按 `caller` 形状回收单例——含 `reqGetVideoData` / `onRespGetVideoData` 的是 `GameReplayManager`，含 `ReqGetNewGameRecord` + `GetRecordDataByUserID` 的是 `ZhanJiManager`；`WBMgr` 实例优先取 `__SGS_WB__`，缺失时走官方访问器 `zj.proxy`（`ManagerBase` 的 `get proxy(){return WBMgr.GetInstance()}`）。`rmMgr()` / `zjMgr()` / `wbMgr()` 缺失时懒回收，不依赖钩子安装时机；
   - `boot()` 的 `started` 门只要求 `zjMgr()`：回放管理器只在读取录像地址（`fetchReplayBytes`，缺失时如实报「回放模块尚未就绪」）与当前窗口实时回放时用到，不再阻塞面板就绪；
   - `__SGS_MP4_APP__.api` 增 `mgrFlags()`（`{zj, rm, wb}` 是否可得）与 `recoverMgrs()`，`manifest.json` version = `1.5`，exporter 头部、设置页底部徽标、油猴脚本 `@version 1.5` 同步。

## v1.5 实测（2026-12-26；离线 A/B，`复现_20261225\测试_v15_管理器恢复_离线.py`，回执 `offline_mgr_ctl.json` / `offline_mgr_fix.json`）

测试账号登录态已过期（`e2e_profile` 提示自动登录已失效），本轮同样未做真实站点端到端复验。离线页面构造与官方同形的对象：`zj`（`ReqGetNewGameRecord` 30 ms 后写入一条战绩、`GetRecordDataByUserID` 返回之）、`rm`（`reqGetVideoData` 触发 `downLoadComplete` 回 `{code:1,msg:'stub-refused'}`）、`wb`（`_events` 含 `zj`/`rm` 的 Handler 监听及 `null / 42 / 字符串 / 空数组` 等杂项），注入前只设 `__SGS_ZJ__`（复现“zj 已捕获、rm 未捕获”的卡住状态），注入后等 2.2 s 读状态栏 `#sgs-mp4-status-text`、记录数与 `api.mgrFlags()`：

| 用例 | v1.4（对照，`exporter_v1.4_backup.js`） | v1.5（修复） |
| --- | --- | --- |
| A `WBMgr` 经 `zj.proxy` 可达 | 状态「正在连接游戏服务…」，战绩 0 条，`__SGS_RM2__` 为空 | 从 `_events` 回收 rm（`rmIsStub=true`），状态「已就绪 · 战绩 1 条 · 收藏 0 条」 |
| B `WBMgr` 仅经 `__SGS_WB__` 可达 | 同上卡住 | 回收 rm 成功，已就绪、战绩 1 条 |
| C `zj`、`rm` 均未捕获，仅 `__SGS_WB__` 可达 | 同上卡住 | 两者一并回收（`rmIsStub=true`），已就绪、战绩 1 条 |
| D `rm` 完全不可回收（无 WBMgr） | 同上卡住，战绩 0 条 | 不再卡：仅凭 zj 就绪并自动加载，战绩 1 条 |
| E 同 D，再手动 `loadRecords(true)`（对应点「刷新」） | 战绩 1 条出现，但状态仍为「正在连接游戏服务…」（轮询覆写） | 状态与战绩一致，1.3 s 后仍为「已就绪 · 战绩 1 条 · 收藏 0 条」 |
| F 回收后 `fetchReplayBytes` 取录像地址 | 报「回放模块尚未就绪」 | 进入官方 `reqGetVideoData`（桩返回 `stub-refused`） |
| G `rm` 确实不可得时 `fetchReplayBytes` | 报「回放模块尚未就绪」 | 如实报「回放模块尚未就绪」，面板状态仍为已就绪 |

- 用例 E 在 v1.4 上复现了用户描述的全部特征：面板一直显示「正在连接游戏服务…」而战绩实际已可读；v1.5 在 A–E 全部恢复正常；
- **静态门禁**：`实时导出防截断门禁.py` 全项通过（含新增 v1.5 管理器回收 / 就绪解耦 11 项判据）。

## v1.4 更新：多账号共用同一浏览器配置时战绩与视角不再串号

1. **现象与根因**：同一浏览器配置的两个窗口登录不同游戏账号时，两个窗口的战绩列表都读成同一个账号的数据。插件旧 `userId()` 从 `localStorage` 枚举以 `lastLoginTime` 结尾的键并取第一个的数字前缀；官方 `StorageUtils` 的存储键是「`UserData.Self.ClientId` + 名称」（`<uid>lastLoginTime`，`main.min.js` 原文 `addString(e,t){UserData.Self&&(e=UserData.Self.ClientId+e),Laya.LocalStorage.setItem(e,t)}`），同一配置登录过多个账号后这些键同时存在，`Object.keys(localStorage)` 的枚举首位对两个窗口是同一个键，于是两窗口都落到那一个账号上。同一 uid 还用于选取录像的 `player_id`（`fetchReplayBytes(gid, uid)`）与后台渲染视角 `__sgsMp4WatchUid`，一并受影响；官方自身各窗口都以内存里的 `UserData.Self.ClientId` 为准。
2. **修法**：新增 `selfUidFromGame()`，向当前窗口官方代码取「此刻内存里的登录账号」：官方 `ZhanJiManager.GetIsRecordKeepedByGameID` 固定以 `UserData.Self.ClientId` 调用 `userRecordData.getNumberKey`（`main.min.js` 原文 `GetRecordDataByUserID(e){return this.userRecordData.getNumberKey(e)}`、`GetIsRecordKeepedByGameID(e){let t=this.GetRecordDataByUserID(UserData.Self.ClientId);return!(!t||!t.keepRecordList||…`），插件临时包住该实例方法、调用一次只读接口，取官方自己传入的 uid 后在 `finally` 立即还原，不改任何战绩状态。`userId()` 优先返回该值，只有取不到（未登录 / 官方无此接口）才回落旧的 `localStorage` 枚举。
3. **附带**：`__SGS_MP4_APP__.api.currentUid` / `api.selfUidFromGame` 暴露给诊断脚本；`manifest.json` version = `1.4`，exporter 头部、设置页底部徽标、油猴脚本 `@version 1.4` 同步；门禁新增「账号 uid 归属」判据（`selfUidFromGame`、只读接口反射与还原、`userId` 先内存后 `localStorage`、两处 `var uid = userId();`、`__sgsMp4WatchUid`、诊断接口）。

## v1.4 实测（2026-12-26；离线 A/B，`复现_20261225\测试_v14_多账号uid_离线.py`，回执 `offline_uid_ctl.json` / `offline_uid_fix.json`）

测试账号的登录态已过期（`e2e_profile` 打开登录页提示「对不起，自动登录已失效，请重新登录」，环境变量 `SGS_ACCOUNT` / `SGS_PASSWORD` 未配置），本轮未在真实站点登录做端到端复验。改为在本地页面用 `main.min.js` **原文**的 `Dictionary` 类与 `ZhanJiManager.GetRecordDataByUserID / GetIsRecordKeepedByGameID` 拼出与官方同形的对象（`UserData.Self.ClientId` 为闭包变量，代表当前窗口内存登录态），`localStorage` 同时放两个账号的 `lastLoginTime` 键且另一账号排在枚举首位，注入插件后调用官方战绩加载 `loadRecords(true)`，用桩 `ReqGetNewGameRecord` 记录插件实际请求的 uid：

| 用例（内存登录账号 = 1105817581257167；localStorage 枚举首位键 = 1105817585297608lastLoginTime） | 插件请求的 uid | 得到的战绩 | 结论 |
| --- | --- | --- | --- |
| v1.3（对照，`exporter_v1.3_backup.js`） | 1105817585297608（外来账号） | 桩返回外来账号记录（gameID 尾号 104608） | 复现串号：窗口登录的是 …1257167，读到的却是 …297608 账号的战绩 |
| v1.4（修复） | 1105817581257167（内存登录账号） | 桩返回本账号记录（gameID 尾号 64167） | 正确，`currentUid()=1105817581257167` |

- **随窗口内存账号切换**：把闭包里的 `UserData.Self.ClientId` 换成 1105817585297608 → `currentUid()` 立即为 1105817585297608；换回 → 1105817581257167。账号归属只跟当前窗口内存登录态有关，与 `localStorage` 键的顺序和数量无关。
- **包装已还原、官方接口不受影响**：两次调用后 `userRecordData.getNumberKey` 与原型方法引用一致（`true` / `true`）；官方 `GetIsRecordKeepedByGameID(42)` 在真实账号与外来账号下均正确命中各自收藏记录（`true` / `true`）。
- **无登录态回落**：`UserData.Self = null` 时 `currentUid()` 回落旧枚举 = 1105817585297608（仅兜底，不影响已登录窗口）。
- **静态门禁**：`实时导出防截断门禁.py` 全项通过（含新增 v1.4 账号 uid 归属 9 项判据）。

## v1.3 更新：回放视角按登录账号归属、后台渲染启动加固与偶发卡住修复

1. **回放视角归属（部分录像进入后是 1 号位视角）**：官方 `GameReplayManager` 在 SERVER / HIGHLIGHT 回放时按 `WatchPlayerID`（`seatInfo.some(t => { userId == WatchPlayerID })`）决定 `SelfSeatIndex`，其次 `UserData.Self.ClientId`，再次“首个非机器人座位”。后台渲染的隐藏 iframe 没有大厅登录态（`UserData.Self` 回落到内置 `replaySelf`，`ClientId` 为空），`WatchPlayerID` 恒为 0，于是落到“首个非机器人座位”（斗地主三真人即 seatId 0，界面上就是 1 号位视角）。现由导出流程把登录账号 uid（本地 `*lastLoginTime` 键的数字前缀，已用本账号 6 条战绩核对 `seatInfo.userId` 6/6 命中）写入隐藏窗口的 `__sgsMp4WatchUid`，帧钩子在 `StartReplay()` 内的 `Laya.Timer.prototype.loop` 捕获时把 `GameReplayManager.WatchPlayerID` 设为该 uid（早于首条记录下发与座次归属），官方即按“我”的座位计算 `ViewId` / `FixedViewId`。主页面实时导出不受影响（主窗口本来就有登录态）。
2. **后台渲染启动偶发卡住并报错**：
   - **隐藏页定时器深度节流下轮询停摆**：Chrome 对隐藏 ≥5 分钟的页面把定时器降到约每分钟一次。引擎载入轮询、进入回放场景轮询、退出旧场景等待、暂停稳定等待原先都用 `setTimeout`（`sleep`）。新增 `waitTick(ms)`：隐藏态用不受节流的 MessageChannel 计时，可见态仍走 `setTimeout`，上述等待与轮询全部改用它。
   - **“进入游戏”按钮只点一次**：页面脚本尚未绑定点击处理时首次点击会落空，旧实现点击一次即置位 `clickedGo` 不再重试，实例会停在登录页直到 150 秒超时。现按 1.5 秒间隔重试点击（渲染实例与座次探针一致）；停在登录页超过 30 秒直接给出「后台渲染实例无法自动登录：请先在游戏页面退出登录并重新登录，再重试导出」，不再空等 150 秒。
   - **取消不生效与失效 boot**：boot 循环加代际号 `bgEngine.gen` 与取消判定，载入途中取消 0.3 秒内生效并移除隐藏 iframe；`destroyBgEngine()` 代际 +1；`ensureBgEngine` 发现 `booting` 对应的 iframe 已不在文档时丢弃旧 promise、重新载入（不再把失效的 boot 交给调用方空等超时）。
   - **自动重试**：实例载入失败销毁后冷启动重试一次；进入回放场景 45 秒未成功则销毁当前实例、冷启动干净实例重试一次；两次都失败才报错。预热失败 30 秒后允许再预热一次（最多两次）。
3. **版本与门禁**：`manifest.json` version = `1.3`，exporter 头部、设置页底部徽标、油猴脚本 `@version 1.3` 同步；`实时导出防截断门禁.py` 更新为 v1.3 判据（视角归属 3 处标记、`waitTick`、按钮重试、代际与取消、启动 / 场景重试、预热重试、无 `clickedGo`、后台启动路径不再用 `sleep` 轮询），v1.2 全部判据保留。

## v1.3 实测（2026-12-25，无头 Edge（SwiftShader 软件渲染）、`--mute-audio`、e2e_profile 真实账号、本地 `20261224173346.sgs`（斗地主，seat0 丘告然 1105817581257183 地主 / seat1 1105817585297608 / seat2 罒麻子 1105817586871544），1440×900；脚本与回执均在 `工作区\录像格式\测试\复现_20261225\`）

1. **视角归属 A/B**（`诊断_视角_修复验证.py <sgs> <tag> 8 <fakeUid>`：把 localStorage `lastLoginTime` 键前缀临时换成 seat1 账号 uid，测完自动恢复）：

| 用例 | WatchPlayerID | selfSeatIndex | 座次 ViewId / IsSelf | 结论 |
| --- | --- | --- | --- | --- |
| 对照组（`对照_无视角修复.user.js`，`diag_viewfix_control.json`） | 0 | 0 | Seats[0]{ViewId 1, IsSelf true}、Seats[1]{ViewId 2} | 同一账号仍为 1 号位视角（问题现场） |
| v1.3（`diag_viewfix2.json`，加固版油猴脚本） | 1105817585297608 | 1 | Seats[0]{FixedViewId 1, ViewId 3, IsSelf false}、Seats[1]{FixedViewId 2, ViewId 1, IsSelf true}、Seats[2]{FixedViewId 3, ViewId 2} | 屏幕下方 = 2 号位（我），官方视角正确 |

   首版修复回执 `diag_viewfix1.json` 与截图 `diag_viewfix1_shot.jpg`：底部台词为「你是第二个行动，请选择你的武将」。
2. **启动加固 A/B**（`复现_隐藏页深度节流.py`：列表就绪后把页面切为隐藏并模拟深度节流——`setTimeout` 最短 60 秒、`setInterval` 回调每分钟放行一次、隐藏态 rAF 不产帧；等插件自行预热实例 → 20 秒后回到页面并点导出）：
   - 修复前（v1.2，`probe_deep1.json`）：预热启动 20 秒后 iframe 早已 `preloaded=true, parseConfiged=true, canvas=true`，但 `booting` 仍为 true（轮询停摆）；点导出后停在「正在载入后台渲染引擎…」约 95 秒（导出总计 160.7 秒），最终报错「后台回放场景进入超时，请刷新页面后重试（当前场景 LoginScene，回放状态 1，虚拟时钟 正常，标签页 可见，渲染泵 定时器驱动）」。
   - v1.3（`probe_deepfix1.json`）：相同节流条件下预热实例 20 秒内完成载入并停泊（`parked=true, booting=false`）；回到页面点导出即复用停泊实例，35.5 秒完成，无报错。
3. **载入途中取消 → 再次导出**（`诊断_取消启动后重试.py`，8×）：对照（`对照_未加固.user.js`，`probe_cancelctl.json`）取消要 4.05 秒后才生效（等实例载完，实例残留 `alive=true, parked=false` 仍在跑），再次导出复用该实例 15.2 秒完成；v1.3（`probe_cancelfix.json`）取消 0.29 秒生效、隐藏 iframe 已移除、`alive=false`，再次导出冷启动并完成（863 帧 / 28.77s / 空白替代 0 帧 / 50.2 秒）。
4. **回归**：`复现_v12_预热停泊后导出.py <userjs> prewarm2 3 8 0` 连续 3 轮 8× 全部成功——863 帧 / 28.77s / 空白替代 0 帧，wall 31.1 / 46.4 / 37.2 秒，`reused=true`；`诊断_视角_修复验证.py` 见第 1 项；`实时导出防截断门禁.py` 全项通过。

## v1.2 更新：后台 1× 截断根因修复、触顶报错不保存、隐藏标签页假超时与空白帧守卫

用户反馈：后台渲染 · 高清 · 1× · 30 FPS · 含声音导出的一局斗地主（星太史慈·体验，1 号位地主，录像 totalTime=226s）成片 4:20.61 / 7,818 帧，末尾在对局未结束时被截断，中途有 6 秒纯黑段；而上一次导出曾提示“导出超时”。

1. **1× / 2× 截断根因：回放时钟与 Laya 100 ms 定时器错位，回放只走到成片时间的 1/3（2× 为 2/3）**。后台虚拟时钟每帧推进 `dt = (1000 / fps) × speed`（30 FPS 1× 为 33.33 ms）。旧实现每帧把 `rm.speed` 设为 `dt / (rm.loop || 100)`（1× 为 0.333）去“补偿”官方的 `Laya.Timer.loop(loop + delay = 100 ms)` 回放定时器，但 Laya 定时器按真实帧推进累计 100 ms 才触发一次，且**单帧最多补发一次**：1× 时定时器每 3 帧触发一次，`onTimer` 每次只给 `playedTime` 加 `(loop + delay) × speed = 33.3 ms`，即每 3 帧（成片 100 ms）只前进 33.3 ms（成片时间的 1/3）；2× 时每 2 帧触发一次，每次加 `(loop + delay) × speed = 66.7 ms`，即走成片的 2/3；4× / 8× 定时器每帧都触发、每次加 133 / 267 ms，恰好 1:1，所以只有 1× / 2× 出问题。后果：回放 `replayStatus` 永不进入 STOP(3)，循环靠上限兜底 `maxFrames = ceil((totalMs + 30000) / dt) + framesGrace + 30`（226s 对局、30 FPS、1×、3.6s 结尾 → `ceil(256 / 0.0333) + 108 + 30 = 7,818`，恰为用户成片的 7,818 帧）静默 `break`，随后照常编码、合成音频、封装、下载并在结果区提示“已保存”。**修复**：循环开始前清掉回放定时器 `rm.replayTimer.clear(rm, rm.onTimer)`、置 `rm.speed = 1`，每帧在 `Laya.stage._loop()` **之前**把 `rm.playedTime = frameNo × dt`（确定的媒体时间），并仅在 `replayStatus === 1`（PLAYING）时调用 `rm.checkAndPlayNext(rm.playedTime)` 下发所有到期记录（STOP 后不再调用，避免重放末条记录）；`rm.checkAndPlayNext` 不可用时才回退原 `dt / loop` 补偿分支。`Replay()` 仍负责回到第 0 秒并下发首条记录。
2. **触顶不再静默保存**：`frameNo >= maxFrames` 且 `endAt < 0`（尚未观测到 `replayStatus === 3`）时抛出「回放未到达终局（已渲染 N 帧，回放进度 X 秒，上限 Y 秒），已中止导出，未保存不完整的视频」，走统一异常处理：不封装、不 `triggerDownload`、`lastResult = null`，结果区显示错误。只有真正到达 STOP 后才按「终局帧 + 结尾宽限帧」收尾。
3. **总时长回退**：`parseHead` 的 `totalTime` 仅 `clientType` 为 2 / 3（SERVER / HIGHLIGHT）时存在；本地 `.sgs` 录制没有该字段时，由 `scanReplayTotalMs(buf, head)` 扫描记录区（逐条 `startTime / tag / pid / len`）取末条记录时间估算 `totalMs`，供 `maxFrames`、进度百分比与剩余时间使用，后台与当前窗口两条链路共用 `replayTotalMs(head, buf)`。
4. **“导出超时”假报错**：`createFramePump` 原先依赖 `setInterval(tick, 16)` 与父页 `requestAnimationFrame`。标签页隐藏 / 最小化后浏览器暂停 rAF、把 `setInterval` 节流到 1 秒（长时间隐藏进一步降到 1 分钟），隐藏 iframe 的 Laya 主循环随之降到约 1 fps：后台引擎预热（150 秒上限）与 `PlayLocalRecord` 后进入 `TableGameScene`（45 秒上限）会远超上限而误报「后台渲染引擎载入超时」「后台回放场景进入超时」。**修复**：隐藏且帧泵未暂停时改用不受后台定时器节流的 `MessageChannel` 自驱 `tick`（约 60 fps，`pump.syncChan()` 在帧泵创建、`visibilitychange`、`pump.paused` 切换处同步开关）；导出步进阶段本就用 `MessageChannel` 让出任务队列，不受影响。另有两处收紧：① 复用停泊实例后若退不出上一局 `TableGameScene`（`frameStopReplay` 后两次 4 秒等待仍在场景内），改为销毁实例并冷启动一台干净实例，不再带着旧场景直接 `PlayLocalRecord` 硬等 45 秒；② 进入回放场景超时的文案追加现场诊断（当前场景、回放状态、虚拟时钟、标签页是否隐藏、渲染泵驱动方式），便于用户反馈时直接定位。
5. **空白帧守卫**：用户成片 99.133–105.133s 存在 180 帧整幅纯黑（按 1× 时钟对应回放约 33–35s）。该现象在无头 msedge（SwiftShader）、Chrome + ANGLE D3D11（GTX 1050 Ti，1440×810 与 1920×911）、冷 / 热缓存的自动环境里均未复现（0 黑帧），用户账号视角与该环境的差异（明牌手牌、官阶卡片、星太史慈炫彩皮肤金框）无法在自动环境中还原，因此 v1.2 以守卫兜底，保证黑帧不进入成片：每帧编码前用 64×30 采样检测整幅画面是否纯黑（RGB 各分量均 ≤ 6，且处于播放中 `replayStatus === 1`、非首帧）；**阶段一**：冻结回放时钟（不改 `playedTime`、不推进虚拟时钟），只重复调用 `Laya.stage._loop()` 重渲染，最多等待 4,000 ms，画面恢复则本帧按正常路径编码；**阶段二**：仍未恢复则用最近一帧正常画面的全尺寸快照替代本帧（时间轴不变，每 6 帧及刚恢复时刷新快照），并计入 `blankFreezeFrames`；无可用快照或替代帧数超过 `max(150, outFrame × 0.25)` 时抛错中止并**不保存**。导出结果区在发生替代时追加「空白替代 N 帧」，`state.lastResult` 记录 `blankFreezeFrames / blankHoldEvents / blankHoldMs`。
6. **版本与门禁**：`manifest.json` version = `1.2`，exporter 头部、设置页底部徽标、油猴脚本 `@version 1.2` 同步；`实时导出防截断门禁.py` 更新为 v1.2 判据（回放手控时钟、触顶报错、totalMs 回退、帧泵通道驱动、复用冷启动兜底、空白帧守卫、结果统计字段），并校验 README 与本说明。

7. **终局判据以对局结束记录为准，不靠时间猜**：主判据仍是官方 `replayStatus === 3`（STOP）——它由 `GameReplayManager.checkAndPlayNext` 在末条记录（本局为 226s 的 `MsgGameOver`）下发、回放数据耗尽后置位；实测该状态与末条记录时间同帧到达（`playedTime = 226,000 ms` 时由 1 → 3）。另加第二道判据：回放媒体时间超过末条记录时间（`totalMs` = 录像头 `totalTime` 或记录区末条 `startTime`）再加一帧、仍未置 STOP 时，直接认定到达终局并接着录结尾停留帧（结果字段 `endByLastRecord: true`），不再干等到 `maxFrames` 才报错。`maxFrames` 只是“既没 STOP、又超过末条记录时间”时的异常保险，触顶仍报错、不保存。虚拟时钟本身不累计误差：每帧 `playedTime = frameNo × dt`、输出时间戳 `= outFrame / fps` 都是确定值（30 FPS 1× 下每帧 33.33 ms），226s 对局固定对应 6,780 帧，与墙钟快慢无关；旧版 1/3 偏差来自另有一路按 Laya 100 ms 定时器走的 `onTimer` 同时在改 `playedTime`，v1.2 已清掉该定时器。

## v1.2 实测（2026-12-25，无头 Edge（SwiftShader 软件渲染）、`--mute-audio`、e2e_profile 真实账号、本地 `20261224173346.sgs`（斗地主 星太史慈·体验 1 号位地主，totalTime=226s，末条记录 MsgGameOver 226s），1440×900 视口）

配置：后台渲染 · 高清 · 1× · 30 FPS · 含声音 · 结尾停留 3.6 秒 · MP4 自动编码。脚本 `工作区\录像格式\测试\复现_20261225\复现_1x后台导出.py`（注入当前 `三国杀网页版_录像导出MP4.user.js`），回执 `probe_v12_full.json`、`repro_v12_full.out.txt`。

| 指标 | v1.1（用户成片，问题现场） | v1.2 实测 |
| --- | --- | --- |
| 成片时长 | 4:20.61（260.6s，对局 226s 未放完） | 229.67s（= 对局 226s + 结尾 3.6s） |
| 成片帧数 | 7,818（= maxFrames 上限） | 6,890（终局帧 + 108 结尾宽限帧，末帧 `replayStatus=3`） |
| 回放末帧 playedTime | 约 86.7s（成片时间的 1/3） | 229,633 ms（STOP，状态 3） |
| 黑帧（探针逐帧采样 mean < 2） | 180 帧（成片 99.133–105.133s） | 0 |
| 空白守卫计数 | — | `blankFreezeFrames=0`、`blankHoldEvents=0`、`blankHoldMs=0` |
| 异常 | 无报错，提示“已保存” | `state.lastError=null`，结果区正常完成 |
| 编码与封装 | VP9 + AAC，1920×911，209.9 MB | H.264 + AAC 128 kbps，1440×810，100,102,240 B |
| 耗时 | — | 渲染 252.0s（stepAvg 13.1 ms、stepMax 484.2 ms），总 wall 265.4s |

逐帧探针：首帧 `played=66.7 ms`（i=0，回放起点），i=30 → 1,066.7 ms，i=300 → 10,066.7 ms，i=600 → 20,066.7 ms，末帧 i=6887 → 229,633 ms、`replayStatus=3`：回放进度按 33.33 ms/帧线性推进，进度百分比与 playedTime 对应（n=3,208 → 48%）。1× 实测在旧实现下只走到成片时间的 1/3，用户成片 7,818 帧与 `maxFrames` 公式逐位吻合；v1.2 在同样输入、同样配置下到达真实终局并完整收尾。

黑屏部分如实说明：上述 180 帧纯黑段在自动环境（无头 msedge SwiftShader、Chrome + ANGLE D3D11 真实 GTX 1050 Ti、1440×810 与 1920×911、冷 / 热缓存、抽帧脚本）中均未复现（各次 0 黑帧）；该段按 1× 时钟换算落在回放 33–35s（对应接口 33s 批次下发后、34s `ReplayServerRecordKeyPointNotify` 关键点快照期间、35s 批次下发后恢复），用户成片为「明牌对手手牌 + 官阶卡片 + 星太史慈炫彩皮肤金框」的账号视角，与自动账号（无明牌、无金框）不同。v1.2 的空白帧守卫保证无论黑帧来源为何，均不再写入成片（4 秒内自愈则等待后正常编码，否则以最近正常帧替代并如实计数，超上限则中止不保存）。

### v1.2 专项验证（2026-12-25，同一自动环境，脚本与回执均在 `工作区\录像格式\测试\复现_20261225\`）

1. **隐藏标签页仿真**：`复现_v12_隐藏标签页.py` 在发起导出前把页面切为隐藏（`document.visibilityState='hidden'` 并派发 `visibilitychange`、顶层 `requestAnimationFrame` 暂停、`setTimeout/setInterval` 最短延时抬到 1,000 ms）。v1.2：引擎载入约 10 秒，发起导出后 18.4 秒出首帧，探针 40 帧内 `playedTime` 从 133 ms 推进到 1,433 ms，无超时（`probe_v12_hidden.json`）。**对照**：去掉 `MessageChannel`（等价 v1.1 的帧泵，隐藏态只剩 1 秒一次的 `setInterval`）在同一仿真下也在 9.5 秒载入完成、12.9 秒出首帧（1 Hz 帧泵已足够在 45 秒内进入回放场景），回执 `probe_v11_nochan.json`。**如实说明**：“导出超时”在自动环境中未能复现。v1.1 的超时提示共五处：「后台渲染引擎载入超时」（150 秒）、「后台回放场景进入超时」（45 秒）、「回放场景进入超时」（当前窗口，45 秒）、「座次校准引擎载入超时」（150 秒）、「获取录像地址超时」（20 秒）；用户未提供失败截图或日志，无法唯一确定当时命中的是哪一处。v1.2 对与“长时间在后台 / 连续导出复用上次实例”最相关的两处做了处理（隐藏页 `MessageChannel` 帧泵、旧场景退不出即销毁并冷启动干净实例），并给前两处超时文案加上现场诊断（当前场景、回放状态、虚拟时钟、标签页、渲染泵驱动方式）；其余超时点判据未改动。
2. **连续两次导出（复用停泊实例）**：`复现_v12_连续两次导出.py`（后台 8× · 高清 · 30 FPS · 含声音）：第 1 次（冷启动）22.6 秒 / 863 帧 / 28.77 秒；紧接着第 2 次（复用停泊实例 `bgEngineReused=true`）13.0 秒 / 863 帧 / 28.77 秒，均无报错（`probe_v12_pair.json`）。同配置 v1.1 对照两次也都成功（30.9 秒 / 39.2 秒，各 862 帧，`probe_v11_pair.json`），说明“复用停泊实例导致超时”同样未在自动环境复现，v1.2 的冷启动兜底属防御性修复。
3. **空白帧守卫**（用变体油猴脚本强制 `isBlankCanvas()` 返回空白，仅测试变体、不改产品）：① 瞬态空白 400 ms（`BLANK_HOLD_MS=4000`，8×）：冻结等待 367 ms 后判定恢复，正常编码完成，863 帧 / 28.77 秒，`blankFreezeFrames=0`、`blankHoldEvents=1`（`probe_v12_blank_timedA.json`）；② 空白超过 hold 窗口（`BLANK_HOLD_MS=250`，空白 400 ms）：以最近正常帧替代 1 帧，`blankHoldEvents=2`、`blankHoldMs=369`，导出正常完成（`probe_v12_blank_timedB.json`）；③ 持续空白（上限缩到 `max(3, outFrame × 0.25)`）：替代 4 帧后报「画面持续空白超过上限（已替代 4 帧，回放进度 0.1 秒），已中止导出，未保存不完整视频」，`lastResult=null`、下载 0 次（`probe_v12_blank_always.json`）。

## v1.1 更新：30/60 FPS、固定结果槽与导出设置页

1. **帧率最低 30 FPS**：`DEFAULT_FPS = 30`、`FPS_OPTIONS = [30, 60]`、`normalizeFps(v)` 只接受 60，其余一律按 30 处理；旧常量 `OUT_FPS` 已全部移除。后台虚拟时钟步进、结尾宽限帧、`VideoEncoder` 的 `framerate` 与关键帧间隔（`outFrame % fps`）、`mp4-muxer` 的 `frameRate`，以及当前窗口实时模式的帧时间戳、结束帧与宽限帧全部按所选 `fps` 换算。后台 8× 同时长下 30 FPS 为 258 帧 / 60 FPS 为 516 帧，成片时长一致。
2. **结果区固定高度，不再撑高面板**：主面板底部新增固定 46px 的 `.sgs-msg-slot`；`setResultMessage` 写入结果后调用 `dom.relayout()` 重新按边锚点夹取面板。面板位于视口底部时，两行导出结果完整落在槽内，面板高度与底边不变。
3. **设置页收纳不常用选项**：头部新增齿轮按钮（`#sgs-mp4-settings`），切到「导出设置」视图（`#sgs-mp4-settings-view`）：渲染模式（后台渲染 / 当前窗口）、画质（极致 / 高清 / 标准 / 小体积）、帧率（30 FPS / 60 FPS）、编码偏好（自动 / H.264 / VP9）、倍速（0.5× / 1× / 2× / 4× / 8×）、结尾停留（1.8 / 3.6 / 5.4 秒）、声音开关、音频码率（128 / 192 / 256 kbps）与「恢复默认」。设置页底部显示「作者 @softbad123 · GitHub」与 `v1.1` 徽标；`Escape` 优先返回主界面。关闭声音时音频码率行自动禁用。
4. **主面板以对局列表为主体**：主视图只保留标题、最近 30 局 / 收藏对局选单、战绩列表（上限 252→300px）、可点击的参数摘要（如 `后台渲染 · 高清 · 1× · 30 FPS · 含声音`）、34px 导出按钮与固定结果槽；展开尺寸 320×566，仍初始停靠右下角，视口高度不足时只压缩顶部列表，底部控件字号与高度不变。
5. **双模式回到第 0 秒再开录**：实测发现官方 `PlayLocalRecord` 启动后 `GameReplayManager` 计时器立即以 speed=1 消耗 `playedTime`，场景加载与稳定期间会吃掉数秒开场（8× 下 30 FPS 曾只录 8.4s，60 FPS 因加载更久只录 7.77s，且首帧落在对局中段）。修复：后台模式在 `TableGameScene` 就绪后先 `rm.Pause()` 冻结计时，设置虚拟时钟后用官方 `rm.Replay()` 重置 `playedTime/timeCount` 并重新下发首条记录，再按 `dt = (1000 / fps) * speed` 设置 `rm.speed`；当前窗口模式在编码器与音频钩子就绪后执行 `rm.Replay(); rm.Pause();`（`liveResetForStart`），在首个 rAF 录下第 0 秒画面后再 `rm.Continue()` 开始回放，旧录像无 `rm.Replay` 时回退原 `Continue()` 路径。后台重播后的前 60 帧逐帧清理回放操作条，避免官方 UI 延迟重建。两种帧率在同样倍速与结尾时长下成片完全一致。
6. **防截断门禁同步到 v1.1**：`实时导出防截断门禁.py` 更新为 v1.1 判据，静态锁定最低 30 FPS、设置页、固定结果槽与双模式 `rm.Replay()` 回导，并可用 `--evidence` 核对 `探测\v11_实测` 的四份回执与成片。
7. **主面板与「导出设置」页同宽同高同位置**：`sizeSettingsView(vp)` 按「非列表区高度 + `listTargetForViewport(vp)`」计算设置页目标高度（`targetPaneH`），设置页 `.sgs-settings` 改为纵向 flex 容器、`.sgs-set-scroll` 占满剩余高度并内部滚动；`applyLayout()` 在 `fitListHeight(vp)` 之后同步计算设置页高度。主界面与设置页在 1440×900 实测均为 `x=1104 y=318 w=320 h=566 right=1424 bottom=884`；视口 480 时两者均为 `x=1104 y=8 w=320 h=456`，设置页内部滚动区 `scrollH=392 > clientH=354`，切换视图不跳位、不改变面板尺寸。
8. **视频格式选项栏（MP4 / AVI / MOV）**：设置页视频卡片顶部新增「格式」分段控件 `#sgs-mp4-format` 与说明文案 `#sgs-mp4-format-tip`，沿用现有分段按钮样式；偏好写入 `sgs_mp4_ui_pref_v2` 的 `format` 字段，恢复默认为 `mp4`。`MP4` 继续用 `mp4-muxer`（H.264 / VP9 / AV1 + AAC / Opus，兼容性最佳）；`AVI` 用内置 RIFF/AVI 封装器（H.264 Annex B + AAC，`video/x-msvideo`）；`MOV` 复用 MP4 封装并把 `ftyp` 主品牌改为 `qt  `（H.264 + AAC，`video/quicktime`）。AVI 与 MOV 限定 H.264 + AAC，选中时 VP9 按钮置灰、编码偏好归一为自动，导出按钮与完成文案随格式显示 `导出 MP4/AVI/MOV 视频`、扩展名与 MIME 类型。浏览器 WebCodecs 不提供 WMV3 / VC-1 与 WMA 编码器，无法生成真正的 WMV；常见格式以 AVI / MOV 补齐（见「限制」）。
9. **AVI（RIFF）封装器**：新增 `createAviMuxer(fps, W, H, vpick, acfg)`：把 WebCodecs 输出的 AVCC 样本按 NAL 长度转成 Annex B（`00 00 00 01` 起始码），在每个关键帧前写入 avcC 中的 SPS/PPS；音频写 `WAVEFORMATEX`（`wFormatTag=0x00FF` RAW_AAC1、2 声道 48kHz、AudioSpecificConfig 0x11 0x90）；`avih` flags `0x910`，视频 `strh` `vids/H264`、音频 `auds` scale 1024；`movi` 中 `00dc`/`01wb` 按时间戳交错并偶数填充，`idx1` 偏移以 `movi` 四字符起算（首块 offset=4），关键帧索引 flags `0x10`。
10. **MOV 封装与容器过滤**：`createOutputMuxer(fmt, fps, W, H, vpick, acfg)` 对 `mov` 复用 `mp4-muxer`，`finalize()` 后调用 `patchMovFtyp(buf)` 把 `ftyp` 偏移 8..12 与首个兼容品牌 16..20 改为 `qt  `；`pickVideoConfig` / `pickAudioConfig` 对 AVI/MOV 只保留 H.264 与 AAC，H.264 不可用时给出明确错误并提示改用 MP4；`normalizeFormat` 只接受 `mp4/avi/mov`，旧偏好里的 `webm/mkv` 自动回落到 `mp4`。
11. **设置页底部留白消除与紧凑化**：`.sgs-set-scroll` 改为纵向 flex 容器（`display:flex;flex-direction:column;justify-content:space-between;gap:8px`），两张设置卡片不伸缩并去掉固定底边距，卡片内边距 `5px 9px 6px`，作者栏 `.sgs-set-about` 贴底。字号与行高同步放大以填满面板并减少留白：标签 10.5→11px、分段按钮 10→11px（`padding:4px 0`）、卡片标题 9.5→10.5px、说明文字 9.5→10px、作者栏 10→10.5px，设置行高 29→35px；说明文字颜色由 `.38` 提到 `.46` 改善可读性。900 高视口实测 `scrollH=clientH=464`、`aboutBottom=863 / scrollBottom=866`（底部 3px 内边距，两张卡片间距 8px，无 30px 级大块空白）；480 高视口 `scrollH=463 > clientH=354` 内部滚动，滚到底 `aboutBottom=442 / scrollBottom=446`。

## v3.4.3 更新：当前窗口实时模式防截断## v3.4.3 更新：当前窗口实时模式防截断（媒体时钟 + 结束帧 + 看门狗 + rAF 驱动）

用户反馈选择「当前窗口 · 1× · 极致」导出时，浏览器窗口被其他软件遮挡后成片再次被截断。复现与根因：实时模式原先以 wall time（`performance.now`）计算 `targetFrames`、`maxWall` 与 `endAtWall`；Edge 被遮挡/最小化且仍上报 `visibilityState=visible` 时，`requestAnimationFrame` 暂停而墙钟继续走，真实回放进度（`rm.playedTime`）停滞 24 秒只推进 2.4 秒，恢复后按墙钟一次性补入 638 个编码任务，成片多出 24 秒冻结画面；1× 下 `maxWall` 还会在回放尚未结束时提前 resolve，导致成片截断。v3.4.2 的 `visibilitychange` / `hiddenTotalLive` 只覆盖 `hidden` 事件，覆盖不到“visible 但被遮挡/节流”。

1. **以回放引擎的 `playedTime` 为媒体时钟**：输出帧时间戳、进度与音频事件时间戳全部跟随 `GameReplayManager.playedTime` 的真实进度，不再由墙钟决定；遮挡/最小化期间引擎暂停，录制同步停在同一进度，恢复后从该点续录，不产生冻结空档。
2. **结束帧由真实终局决定**：仅当 `replayStatus === 3` 时，以 `playedTime` 换算的最终媒体帧数 + 结算宽限帧（`round(3.6s ÷ speed × 30fps)`，1× 为 108 帧）作为 `endAtFrame`；删除 `maxWall` / `endAtWall` / 30 秒墙钟硬超时，代之以「预计媒体时长 + 60 秒」硬上限与「页面可见且 tick 节拍正常时，回放进度连续 20 秒不推进」看门狗。触发任一上限/看门狗均明确报错并取消导出，**不下载任何成片**，绝不静默保存截断文件。
3. **rAF 固定驱动 + 编码队列背压**：实时 tick 只由 `requestAnimationFrame` 驱动，不依赖会被后台节流的 `setTimeout`；每 tick 最多补 6 帧，编码队列 `encodeQueueSize > 8` 时暂缓添加新帧，等编码器消化后在后续 rAF 继续，恢复可见时不再一次灌入数百帧。
4. **进入回放先暂停再开录**：`PlayLocalRecord` 进入 `TableGameScene` 后先调用 `rm.Pause()`，等画布、编码器、音频钩子与首帧计时就绪后再 `rm.Continue()`，避免初始化期间回放已推进约 2 秒导致成片缺开头；`restoreLive()` 在 `replayStatus` 为 1/2 或 `isReplaying` 时都能清理回放。
5. **长效回归门禁**：新增 `工作区\录像格式\测试\实时导出防截断门禁.py`（静态断言实时导出仍保留媒体时钟、结束帧、看门狗、队列背压与 rAF 驱动，禁止 `maxWall` / `endAtWall` 回流），并保留可复跑的运行时回归脚本（模拟 rAF 暂停 45 秒、`playedTime` 停滞看门狗、真实窗口最小化、真实窗口遮挡）。改动实时导出后先跑静态门禁；涉及时钟或结束判定时必须跑运行时回归。

## v3.4.2 更新：初始右下角、响应式压缩列表与最小化导出修复

1. **初始位置改到屏幕右下角**：`#sgs-mp4-exporter` 由 `top:14px; right:14px` 改为 `right:16px; bottom:16px`，隐藏恢复球 `#sgs-mp4-restore` 由 `right:12px; top:120px` 改为 `right:16px; bottom:16px`；无保存锚点时默认 `ax=right / ay=bottom / ox=16 / oy=16`，与 CSS 初始位置一致。为避免旧版自动保存的右上角偏好覆盖新初始位置，位置偏好 key 升至 `sgs_mp4_ui_pref_v2`（保存时带 `layout:2`）：没有 v2 时只从 v1 迁移 `collapsed / hidden / renderMode / tab`，**忽略 v1 的位置锚点与 `x/y`**，因此老用户升级后首次也落在右下角；用户拖动后的 v2 锚点正常持久化，刷新后精确还原（实测 `ax=left, ay=top, ox=100, oy=120` 还原于 `(100,120)`）。
2. **窗口尺寸变化不整体缩放，只压缩顶部列表**：面板宽度恒定 320px，底部操作区、按钮高度与字号不参与缩放；`buildPanel()` 内新增 `fitListHeight(vp)`，展开可见时用 `root.offsetHeight - list.offsetHeight` 实测非列表区高度 `nonListH`，按 `可用列表高 = floor(视口高 - 8 - 锚点边距 - nonListH)` 夹在 40–252px 后写入列表 inline height；`applyLayout()` 在切换 `collapsed / hidden` class 之后先压缩列表再测量面板与按边锚点定位，因此收起→展开在屏幕边界仍保持同一侧边距不挪位。实测视口高 700/560/520/480/420/360/320 时列表依次为 252/252/224/184/124/64/40px，面板高 523/523/495/455/395/335/311px；底部按钮字号 10.5px、分段按钮高 21px、预计大小行高 15px 全程不变；视口宽 760 时面板仍为 320×523，无整体缩放。
3. **最小化后台导出不再出现“无效时间”**：后台渲染本身使用虚拟时钟逐帧打时间戳，不依赖 wall time；问题出在浏览器最小化/隐藏时 `setTimeout` 被节流，原 `sleep(1)` 步进与 `sleep(2)` 编码队列等待被拉长或错位，尾部因此出现无画面空档并提前结束。现新增 `isPageHidden()` 与基于 `MessageChannel` 的 `yieldTask()`（不受后台定时器节流影响）：隐藏态下 `createBackgroundPacer()` 不再 `await sleep(1)`，改为累计 `idleWork` 达到 32ms 后用 `yieldTask()` 让出；视频编码 `encodeQueueSize > 4` 与音频编码 `encodeQueueSize > 8` 的等待在隐藏态同样改用 `yieldTask()`，非隐藏态保持原有节流策略。当前窗口实时模式新增 `visibilitychange` 监听：隐藏时记录 `hiddenAtLive`、恢复时把隐藏时长累计到 `hiddenTotalLive`，媒体时间统一取 `performance.now() - hiddenTotalLive`，隐藏期间不产生空档，恢复后连续续录，`try/finally` 确保监听在渲染结束时移除。后台静音仍只作用于隐藏 iframe，主页面声音不受影响。

## v3.4.1 修复：最小化状态下拖动

- **收起态 32×32 图标拖动**：Logo `<img>` 原先默认可被浏览器原生拖拽（真实鼠标按下并移动会触发图片拖拽或 `pointercancel`，而不是稳定跟随指针）；现已设置 `draggable="false"`、`-webkit-user-drag:none`、`pointer-events:none`，并在标题栏/恢复球上拦截 `dragstart`；拖动期间关闭图标的 hover/active 缩放过渡，`pointercancel` 只清理拖动状态、不再误判为点击展开。
- **隐藏态 34×34 恢复球拖动**：恢复球原先只有点击展开、没有拖动逻辑；现已支持 pointer 拖动，拖动时跟随指针且松手不展开，未移动的点击（以及键盘 Enter/Space）才展开；恢复球与面板共用同一组边锚点（`ax/ay/ox/oy`），拖动结束后持久化位置，点击展开时面板从恢复球所在角向内展开，不再跳回旧位置。
- **坐标不使用缩放后的包围盒**：恢复球 hover 时 `scale(1.05)` 会放大 `getBoundingClientRect()`，现拖动起止改用 `style.left/top` 布局坐标与固定 34px 尺寸，避免拖动开始瞬间 1–2px 跳位。
- **兼容旧偏好**：旧版本仅保存 `x/y` 左上角坐标时仍换算为边锚点；反复收起、展开、隐藏、恢复在屏幕边界处不累计位移。

本版本（v3.3.2）新增「收藏对局」并重排面板比例：

1. **收藏对局选单**：`ReqGetNewGameRecord` 同一次返回里已有 `saveRecordList`（最近 30 局）与 `keepRecordList`（官方战绩页的收藏对局），插件现在同时解析两者。战绩区改为「最近 30 局」/「收藏对局」两个分段选单，各带实际条数徽标；收藏对局按开局时间倒序，与最近战绩完全相同的行 UI、头像、座次校准、预计大小和后台/当前窗口双模式导出流程；收藏为空时给出空态指引，切到收藏选单后点「刷新」即可拉取最新收藏。选单偏好写入 `sgs_mp4_ui_pref_v1`。
2. **对局列表成为面板主体**：列表由 `max-height:152px` 改为固定 `252px`（约 6 行，切换空态不跳动），底部操作区由 4 行 + 两行提示 + 36px 按钮 + 本地文件脚注压缩为 4 行紧凑分段（每行 2px 间距、10.5px 字号）+ 单行合并提示 + 34px 主按钮；「本地 .sgs」入口移至战绩标题行右侧，底部不再保留脚注行。面板展开 320×523（列表占比 48.2%，v3.3.1 为 152/482 = 31.5%），收起 32×32、隐藏恢复球 34×34 保持不变。
3. **列表行更紧凑**：`.sgs-rec` 上下内边距 6px→4px，行高约 41px；252px 列表实测显示 5 条完整 + 第 6 条局部露出（提示可继续滚动）；头像、文字层级、胜负色与选中态不变。

本版本（v3.3.1）修复三项遗留缺陷并更新视觉资产：
1. **高速倍速导出截断**：后台虚拟时钟每帧推进 `dt = 1000/30 × speed` ms，但官方 `GameReplayManager.onTimer()` 按 `(loop + getDealyLoopTime()) × this.speed` 累计 `playedTime`（`loop=100`）。此前未同步 `rm.speed`，每帧只走 100ms，倍速越高虚拟时间落后越多，`maxFrames` 提前结束导致成片在对局结束前截断。现每帧把 `rm.speed` 设为 `dt / loop`，实测 8× 下 `playedTime` 推进到 327,233/327,000、`replayStatus=3`、成片 41.17s（对局 327s ÷ 8）完整收尾。
2. **部分对局 `Cannot read properties of undefined (reading 'registerTime')`**：后台隐藏 iframe 未登录大厅，回放时 `UserData.Self` 回落到官方内置的 `replaySelf`，其 `UserBrief` 未初始化；部分对局在渲染卡牌标记/任务提示时访问 `UserData.Self.UserBrief.registerTime` 抛错。现在启动隐藏实例回放前为 `UserBaseData` 实例提供最小 `userBrief` 兜底（仅匹配带自有 `clientId` 且拥有 `event` 方法的对象，不影响已初始化对象）；实测兜底 getter 返回 `registerTime=0`、命中计数递增，后台 8× 导出无错完成。
3. **状态栏倍率语义**：删除 `renderSpeed` 公式末尾多余的 `/1000`，并改为「`8× 倍速 · 处理 43.7× 实时`」同时给出所选回放倍速与相对原局时长的处理速度，不再出现 `0.0×`。
4. **Logo 与最小化尺寸**：使用 Blender 5.3.1（安装在 `E:\Tools\Blender`）建模渲染圆角金属底座 + 蓝宝石玻璃 + 叠层胶片 + 播放棱镜 Logo（`工作区\录像格式\分析\logo_blender.py`、`logo_scene.blend`），替换内嵌 SVG；收起态由 40×40 缩至 32×32、隐藏恢复球由 42×42 缩至 34×34，去掉底色圆环，只保留单层 Logo（该版 Logo 已于 v3.3.3 重新设计替换）。

本版本（v3.3.0）在 v3.2.3 的**后台 iframe 静默渲染**基础上做了三项更新：
1. **座次 / 先后手按回放引擎真实结果校准**：不再用录像 tableInfo 里 0-based 的 `seatId + 1` 当号位，而是用隐藏同源引擎加载回放读取官方 UI 使用的 `Seats[].FixedViewId`；22/欢乐 2v2 的先后手按官方 `MSFIgureType.GetHappyFigureBySeatIndex(FixedViewId)` 判定（1/4 先手、2/3 后手），不再误用上传字段 `figure`（它在 2v2 是队伍编号）；身份/斗地主/3v3 等其他模式的身份仍按官方 `RuleType` 与 `figure` 口径，同时座次统一显示校准后的官方「N号位」。
2. **双渲染模式可切换**：面板「渲染」行新增「后台渲染 / 当前窗口」分段开关。后台渲染保持 v3.2.3 的隐藏实例离线虚拟时钟（不切主画面、不占用户时间）；当前窗口模式在主窗口直接播放回放并实时抓取画布编码，结束后自动退出回放回到大厅（回放操作条/提示层/其它插件浮层同样不进入成片）。
3. **收起态图标重设计**：取消深色圆环与深色外球，改为单一 40×40 蓝色渐变圆角图标（无残留边框），点击可展开，继续支持拖动、边锚点不漂移与隐藏为 42×42 悬浮恢复球。

v3.2.3 已有能力保持不变：主页面保持大厅不动、没有全屏遮罩；后台渲染时静音只作用于隐藏 iframe，主页面声音保持原状；成片中隐藏回放操作条、提示浮层与其他插件面板。此前 v3.1.0 的「主舞台回放 + 全屏遮罩遮挡」实现已废弃（用户明确否定遮罩遮挡方式）。

---

## 界面（apple-design 风格面板）

- 半透明毛玻璃材质（`backdrop-filter: blur` + 高光描边）、系统字体、分段控件、iOS 风格开关（声音）、进度条与固定 46px 结果槽；
- 遵循 `prefers-reduced-motion`（减弱动效）与 `prefers-reduced-transparency`（不透明回退）；
- 主视图展开尺寸 320×566，初始位于视口**右下角**（右边 16px、下边 16px），战绩列表默认 300px 并随视口高度在 40–300px 内自适应、底部控件不缩放；收起为 32×32 单层透明底 Logo 图标（无外圈、无残留边框），可一键隐藏为 34×34 悬浮恢复球；状态写入 `localStorage`（`sgs_mp4_ui_pref_v2`，并兼容迁移 v1 的非位置偏好）；
- **边界不挪位**：位置按「边锚点 + 边距」（`ax/ay/ox/oy`）保存。靠近屏幕右/下边界时锚定右/下边，折叠与展开只在靠内侧方向伸缩（右边缘 / 下边缘保持不动），夹紧只作用于当前显示坐标、不回写保存的边距，因此反复展开/折叠不会累计位移；标题栏与隐藏态恢复球均可拖动（恢复球拖动不触发展开），拖动结束按中心所在半区重新确定锚点并持久化；
- 导出进度只显示在面板内部（进度条 + 阶段文案 + 相对实时倍数 + 剩余秒数 + 取消），**不再出现全屏遮罩**；
- **成片画面纯净（v3.2.3）**：后台隐藏 iframe 中每帧强制隐藏 `ReplayOptBar` / `MatchReplayOptBar` 回放操作条、`PromptLayer` / `TextPromptUI` 提示浮层、`AssistantWindow` 与名称含 `Plugin` 的舞台节点；同时清理隐藏 iframe 中非游戏画布的 DOM 浮层（`.__sgs-mp4-hide`），避免其它扩展/脚本面板干扰。
- **主页面保持原声（v3.2.3）**：后台渲染的静音只作用于隐藏 iframe 自己的 `Laya.SoundManager`（`muted=true`、音频通道音量 0）；主页面 `Laya.SoundManager` 不再被改写，主页面 `playSound` 通道音量保持原值（v3.2.2 的主页面钩子曾把 `state.busy` 期间所有主页面音效通道 `volume` 清零，导致用户游戏中页面失声）。

面板结构：

1. **主视图**：标题行显示 Logo、「录像导出」与齿轮按钮（打开导出设置）；下方分段选单「最近 30 局」与「收藏对局」，材料区显示当前选单条数；战绩列表上限 300px、可滚动，按开局时间倒序（新→旧）。每行左侧为**武将真实头像**（联网从官方 CDN `res/assets/runtime/general/head/<Resource>.png` 实时加载，不占本地存储；真实头像加载成功后自动隐藏首字，不再叠字），右侧为「时间 – 武将 – 模式 – 座次与身份」与胜负。收藏为空时列表区显示「暂无收藏对局 / 在游戏内战绩页收藏对局后点『刷新』」；标题行右侧保留「本地 .sgs」与「刷新」；
2. **参数摘要**：列表下方一行可点击摘要（如 `后台渲染 · 高清 · 1× · 30 FPS · 含声音` + `设置 ›`），点击同样进入导出设置页；
3. 主按钮「导出 MP4 视频」（34px）→ 面板内进度区（`后台渲染 45% · 8× 倍速 · 处理 38× 实时 · 剩余约 n 秒` 或 `当前窗口渲染 45% · 8× 实时 · 剩余约 n 秒`）+ 取消；
4. **固定结果槽**（46px）：`已保存 <文件名>.mp4 · 2.3 MB · 00:09 · 30 FPS · 含声音 · 用时 12.2 秒`；导出完成或失败只替换槽内两行文案，不改变面板高度；
5. **导出设置页**：返回按钮 / 标题「导出设置」/「恢复默认」；「视频」卡片含渲染（后台渲染 / 当前窗口）、画质（小体积 / 标准 / 高清 / 极致，2 / 4 / 8 / 12 Mbps）、帧率（30 FPS / 60 FPS）、编码偏好（自动 / H.264 / VP9）；「回放与声音」卡片含倍速（0.5× / 1× / 2× / 4× / 8×）、结尾停留（1.8 / 3.6 / 5.4 秒）、声音开关、音频码率（128 / 192 / 256 kbps，关闭声音时禁用）；底部作者行「作者 @softbad123 · GitHub」与 `v1.1` 徽标。

---

## 战绩列表与官方叫法（data.js）

- 数据来源：游戏自身协议（`ReqGetNewGameRecord` 拉取最近战绩列表，`GetRecordDataByUserID` 取每条详情），再经 `xfgamevideo` 的详情接口拿到对应 `.sgs` 文件名并直接下载；
- **武将**：官方全名规则 `NamePrefix.join('') + GeneralName`（如 235 → 武张飞、2224 → 威刘备、界/谋/SP/星 等前缀均保留），共 2,769 条；生成顺序为
  ① 线上运行时 `GeneralConfiger.GetGeneralByID(id).GeneralFullNameText` 全量快照（`工作区\录像格式\分析\live_generals.json`，由 `测试\probe_gc_dump.py` 在真实登录后的页面导出，排除只由前缀拼出的残缺名）；
  ② 解密配置 `GameGeneralConfig.json` 的 `NamePrefix + GeneralName`；
  ③ `BaseGeneralID` 指向的基础武将名 + 前缀（如 1401 → 界司马朗）；
  ④ 默认皮肤 `GeneralSkinInfoConfig.json` 的「经典形象*X」名称（如 1239 → 周处、1275 → 城典韦、1621 → SP张郃）。
  插件运行时优先调用页面里捕获的 `GeneralConfiger` 实例取最新官方名，静态 `data.js` 作为兜底；若仍无官方名，界面显示「未知武将」，不再显示裸 ID；
- **头像**：与官方战绩条目一致——先取该条战绩的皮肤资源（`characterSkins[0]` → `skinRes[skinID]` / `skinID`），再按候选链回退：`genTestHead[generalID]`（体验/测试武将复用同名正式武将的经典形象头像，如「星太史慈·体验」53004 的专用资源 15300401 在 CDN 为 404，自动回退到「星太史慈」1673 的 1167301）→ `genHead[generalID]`（`GeneralSkinInfoConfig` 中 `SkinGradeType=1` 的 `Resource`）；列表图片 `loading="eager"` 全部立即加载，逐级 `onerror` 尝试下一候选，成功即给头像容器加 `has-face` 隐藏首字；仅在全部候选都失败时才露出首字色块；
- **排序**：战绩列表按 `gameStartTime` 倒序（新 → 旧），同一时间戳再按 `gameID` 稳定排序；面板 DOM 顺序与数据顺序一致；
- **模式**：`GameModeConfig.json` 的 `ModeConf[].ModeID → ModeShowName || ModeName`（142 条）；
- **座次（v3.3.0 校准）**：录像记录 header/tableInfo 里的 `seatId` 是服务器 0-based 的 `Seat.Index`，**不等于官方界面号位**（官方用 `Seat.FixedViewId`，`words.SELECTED_GENERAL_TIP_12 = "{0}号位"`）。选中一条战绩时，插件用预热好的同源隐藏游戏实例调用 `Sgs.PlayLocalRecord(录像字节)`，等待 `TableGameScene` 出现后读取 `TableGameScene.gameManager.Seats` 中自己的 `FixedViewId`，映射为「N号位」，读完即销毁隐藏实例（不长期占用 CPU）；仅当校准失败时才回退 `seatId + 1` 并在状态栏提示。
- **身份 / 站位**：按官方 `RuleType` 枚举值判定（与 `main.min.js` 的 `getModeResultStr`、`PlayerSeatFigure.GetFigureNamebyRule`、`MSFIgureType.GetHappyFigureBySeatIndex` 一致）：
  - 身份类（RuleType 1 / 36 / 58 / 66 / 73）：`figure 1/2/3/4` → 主公 / 忠臣 / 反贼 / 内奸；结果 = 身份 + 胜利/失败；
  - 斗地主类（45 / 50 / 60 / 65 / 67）：`figure==2` → **地主**，其余为农民；结果用 `ZHANJI_TIP17~20`（地主胜利 / 农民胜利 / 地主失败 / 农民失败）；
  - 欢乐 2v2 类（5 / 37 / 59 / 68 / 72 / 23 / 75 / 78 / 81 / 85）：录像上传字段 `player_figure = GameContext.SelfSeat.Figure` 在 2v2 中是**队伍/阵营 Figure**（如 2/3/5/6），不能用来判先后手；v3.3.0 改为用座次校准读到的真实 `FixedViewId`，按官方 `MSFIgureType.GetHappyFigureBySeatIndex` / `MSFIgureType` 判定：**FixedViewId 1、4 → 先手，2、3 → 后手**（仅在有效入座人数为 4 时判定，其它人数留空不猜测）；结果 = 胜利/失败；
  - 3v3（3）：`figure 1/2` → 暖方，`3/4` → 冷方；结果 = 胜利/失败；
  - 残局 / 活动（74 / 11）：结果 = 挑战成功 / 挑战失败；
- 导出文件名：`YYYYMMDD_HHMM_<模式>_<武将>_<座次><身份>.mp4`，例：`20261217_0204_2v2演武_庞德_4号位后手.mp4`。

---

## 原理：隐藏 iframe 后台静默渲染 + 虚拟时钟离线步进

1. **主页面完全不动**：`doExport()` 只创建一个覆盖主画布、置于主画面下层（`position:fixed; left:0; top:0; z-index:-1; opacity:0.01; pointer-events:none; visibility:visible`）的同源 iframe，`src = location.href`；主页面场景、时钟、声音都不碰，也不创建任何全屏遮罩。**不能放到屏幕外或 `visibility:hidden`**：v3.2.0 曾用 `left:-20000px; visibility:hidden`，真实浏览器会节流/暂停离屏 iframe 的 `requestAnimationFrame`，导致游戏实例 60 秒内完不成预加载而报“后台渲染引擎载入超时”（无头测试因带了防节流参数未能暴露）。现改为活跃文档 + 父页面 rAF 泵（`createFramePump` 以约 60fps 驱动 iframe 的 rAF 回调与启动预加载），超时放宽到 150 秒并在面板显示已载入秒数，失败时附带 iframe 地址与 `Sgs/preloaded/parseConfiged/canvas` 诊断。
2. **等待独立游戏实例就绪**：iframe 共享同源登录态，约 6 秒后 `Sgs.preloaded && Sgs.parseConfiged && Laya.stage` 就绪；轮询期间一发现 `Laya.SoundManager` 就设 `muted = true`，iframe 还带 `allow="autoplay 'none'"`，加载阶段不发出声音。
3. **在 iframe 内启动回放**：把录像字节复制进 iframe 所在 realm 的 `Uint8Array` 再调 `iframe.contentWindow.Sgs.PlayLocalRecord(buf)`；当前脚本挂钩 iframe 的 `Laya.Timer.prototype.loop` 捕获 `GameReplayManager`（`__SGS_MP4_RM__`），等到 `replayStatus === 1` 且当前场景为 `TableGameScene`。
4. **虚拟时钟步进**：停掉 iframe 自己的 `requestAnimationFrame`（换成记录回调的桩函数）；把 iframe 的 `Date.now` 换成 `() => w.__vt`；每帧 `w.__vt += (1000/30) × 倍速` 后调用 `w.Laya.stage._loop()`。随后 `new VideoFrame(iframeCanvas, {timestamp, duration})`（1440×810）交给主页面的 `VideoEncoder`（`avc1.640028`，High 4.0，30 fps，码率随画质档；H.264 不可用时依次回退 VP9、AV1）。
5. **结束判据**：`replayStatus === 3`（回放结束）后再多渲染约 1 秒收尾画面。
6. **防定时器节流**：渲染步进中的让出使用 `MessageChannel`（`yieldTask`）而不是 `setTimeout(0)`，避免后台标签页定时器节流拖慢导出。
7. **声音离线重建**：挂钩 iframe 内 `Laya.SoundManager.playSound`，记录每次播放（URL、音量、虚拟时间点、循环标记）与返回 channel 的 `stop` 时刻，并把 channel 音量压到 0；导出结束后在主页面的 `OfflineAudioContext` 里逐条 `decodeAudioData` 并按虚拟时间排布、叠加、渲染 2 声道 48 kHz 音轨；`AudioEncoder`（`mp4a.40.2`，128 kbps；不可用时回退 Opus）编码后与视频一起交给 `mp4-muxer` 封装（`fastStart: 'in-memory'`，moov 前置）。
8. **收尾**：`triggerDownload(blob, fileName)` 触发下载；`finally` 里 `frame.remove()` 销毁隐藏实例。整个过程主页面始终停留在用户原来的大厅 / 模式页，看不到任何回放画面，也不产生回放声音；下一次导出重新创建干净的隐藏实例，天然没有上一局残帧 / 场景恢复问题。

---

## 实测（2026-12-24，无头 Edge、`--mute-audio`、真实站点 + 真实扩展 + 真实账号）

账号战绩 30 条（mode20 2v2演武 ×29，mode18 ×1）：

| 测试项 | 实测值 |
| --- | --- |
| 战绩读取 | 登录后 12.5 s 读到 30 条；DOM 行 30 |
| 头像 | 30/30 条全部为真实官方头像（`loaded=30, broken=0, noImg=0`），`has-face=30`，可见首字 `visibleChars=0`；其中 4 条 `characterSkins=0` 经 `genHead` 经典头像兜底成功 |
| 全模式身份单测 | 身份场：1/2/3/4 → 主公/忠臣/反贼/内奸（结果如「主公胜利」）；斗地主：figure2→地主、figure3/1→农民；2v2：figure 1/4→先手、2/3→后手（mode20 与 mode8 排位一致）；残局：挑战成功/挑战失败；统率 3v3：1/2→暖方、3/4→冷方 |
| 选中「庞德 · 2v2演武 · 4号位 · 后手 · 失败」 | 选中成功，按钮可用；预估 3.2 MB / 00:14 |
| **后台导出**（小体积 2 Mbps、8×、含声音） | 文件 4,406,875 B（4.4 MB），时长 18.57 s，557 帧，1440×810，`avc1`+`mp4a`，moov 在 mdat 前；**用时 12.2 s**（含隐藏实例载入约 6 s） |
| 主页面是否被切换 | 导出前 / 导出中 / 导出后主场景均为 `YJModeScene`，主页面 `GameReplayManager` 始终为空（`mainReplay=null`）；`#sgs-mp4-mask` 不存在（`mask=False`） |
| 隐藏渲染实例 | 导出期间 `#sgs-mp4-render-frame` 存在，`position:fixed; left:-20000px`，结束后自动移除 |
| 声音 | 53/54 个声音事件解码成功；成品整轨解码：18.6 s、2 声道 48 kHz、**rms 0.1835** |
| 抽帧 | 首帧即对局「选择武将」画面（非大厅），中间帧为对局牌桌；`探测\v32_iframe_first.png`、`v32_iframe_mid.png` |
| 截图 | `探测\v32_0_面板.png`（面板与真实头像）、`v32_1_后台导出中.png`（大厅保持原样 + 面板内进度、无遮罩）、`v32_2_导出完成.png` |

### v3.2.1 复测（2026-12-24，按普通浏览器参数、未加任何防节流启动参数）

| 测试项 | 实测值 |
| --- | --- |
| 后台 iframe 载入 | 约 11.5 s 就绪（`iframe` 为 `position:fixed; left:0; z-index:-1; opacity:0.01`，主场景 `YJModeScene` 不变，`mask=False`） |
| 整局导出（军争演武 · 于吉 · 8号位 · 反贼，46.07 s 成片，小体积 2 Mbps，8×，含声音） | 9,566,963 B（9.6 MB）、1382 帧、1440×810、`avc1`+`mp4a`、moov 前置；**总用时 29.6 s**（含后台实例载入、渲染、53/55 声音事件离线混音、封装与下载），主场景全程 `YJModeScene`，主页面回放管理器全程为空 |
| 声音 | 成品整轨解码 46.1 s、2 声道 48 kHz、**rms 0.1282** |
| 星太史慈·体验（53004，斗地主，figure=2，胜） | 名称「星太史慈·体验」；身份「地主」；结果「地主胜利」；头像候选 `15300401.png`（404）自动回退 `1167301.png`（加载成功，100×100） |
| 谋刘表类 2v2排位（mode 8，figure=2，负） | identity「后手」、result「失败」（与官方座位号判定一致） |
| 账号战绩 30 条头像 | `loaded=30, broken=0, noImg=0, hasFace=30, visibleChars=0` |

### v3.2.2 面板尺寸与边界稳定性复测（2026-12-24，无头 Edge 普通参数）

| 测试项 | 实测值 |
| --- | --- |
| 展开面板尺寸 | 320×479（原 378×约 540），列表行高约 40 px、头像 28×28，全部控件、间距与字号同步收紧 |
| 收起胶囊尺寸 | 141×32（原约 162×40） |
| 拖到右下边界（视口 1440×900） | 展开 `x=1112,y=413`, 右边距 8 / 下边距 8；折叠 `x=1291,y=860`, 右边距 8 / 下边距 8；展开↔折叠 3 轮后 `r/b` 恒为 8/8，`x/y` 恒为 1112/413，无 1 px 漂移 |
| 拖到左上边界 | 展开 `x=8,y=8`；折叠 `x=8,y=8`；2 轮切换后 `x/y` 恒为 8/8 |
| 偏好持久化 | 右下边界保存 `{"ax":"right","ay":"bottom","ox":8,"oy":8}`；左上边界保存 `{"ax":"left","ay":"top","ox":8,"oy":8}`；兼容旧版 `x/y` 坐标（首次布局换算为锚点） |
| 截图 | `探测\v32_3_面板_紧凑.png`（30 条战绩 + 真实头像，320×479）、`探测\v32_4_面板_收起.png`（141×32 胶囊停在右下角） |
| 回归（v3.2.2 无头实测，普通参数） | 30 条战绩头像 `loaded=30, broken=0, hasFace=30, visibleChars=0`；军争演武·于吉·8号位反贼后台导出 `9,607,697 B`、`46.07 s`、`1382 帧`、`1440×810`、`avc1+mp4a`、moov 前置、总用时 `27.5 s`、音频 rms `0.1299`；主场景全程 `YJModeScene`、`mask=false`、iframe 结束后移除；日志 `panel_layout_test.log`、`panel_layout_result.json`、`e2e_v3_3.log` |

### v3.2.3 复测（2026-12-24，无头 Edge 普通参数）

| 测试项 | 实测值 |
| --- | --- |
| 主页面声音 | 导出渲染中主页面 `Laya.SoundManager.muted=false`；主页面 `playSound` 钩子不再含 `volume=0`；导出期间在主页面播放 `outbgm_16.mp3` 得到通道 `vol=0.0228`，与主页面背景音乐通道音量一致（未被清零）；`mainHookMuteZero=false` |
| 隐藏 iframe 静音 | 渲染中隐藏 iframe `Laya.SoundManager.muted=true`，音效通道音量压 0，不向主页面输出声音 |
| 成片去除回放操作条 | 渲染中 `ReplayOptBar` 节点 `visible=false`（`replayUiHidden=3`，含 `PromptLayer` 等动态重扫）；抽帧 `探测\v32_iframe_20s_full.png` 中左下角五键回放操作条与 `account is invalid` 提示均已消失，仅保留游戏对局画面 |
| 其它插件面板清理 | 隐藏 iframe 中非画布 DOM 浮层标记 `.__sgs-mp4-hide` 共 11 个；舞台 `AssistantWindow` / `Plugin` 节点同样隐藏；导出画面仅取 `layaCanvas` 位图 |
| 后台导出回归 | 军争演武·于吉·8号位反贼：`9,570,190 B`、`46.07 s`、`1382 帧`、`1440×810`、`avc1+mp4a`、moov 前置、总用时 `20.0 s`；音频 `53/53` 事件、成片 rms `0.1271`；主场景全程 `YJModeScene`、`mask=false` |

### v3.3.0 复测（2026-12-24，无头 Edge、`--mute-audio`、真实站点 + 真实扩展 + 真实账号）

| 测试项 | 实测值 |
| --- | --- |
| 座次校准（2v2演武 `7720102224482799973`，mode20，raw.figure=2） | 隐藏实例读取 `FixedViewId=4`、有效座位数 4（`Seats` 数组 8 槽，只有 4 个有 `FixedViewId>0`）；面板显示 **`4号位` + `先手`**，与官方引擎一致（不再误标 1号位/后手） |
| 座次校准（军争演武 `7722543178951168278`，mode5，raw.figure=3） | 面板显示 **`6号位` + `反贼`** |
| 连续选择两条录像 | 第一条 12.2 s（含预热）、第二条 9.7 s（按需重建隐藏实例 + 校准）；用完即销毁探针 iframe，页面无常驻隐藏实例 |
| 双渲染模式 UI | 「渲染」分段：`后台渲染` / `当前窗口` 切换并持久化 `ui.renderMode`；提示行分别显示「后台渲染 · 隐藏实例离线渲染，不切当前画面」/「当前窗口 · 实时播放并录制，耗时约等于成片时长」 |
| 面板/收起/隐藏尺寸 | 展开 320×482（x=8,y=8）；收起 40×40（x=8,y=8，卡片背景透明、无阴影/无 backdrop）；点收起图标可重新展开（x=8,y=8 不挪位）；隐藏恢复球 42×42 圆角 13px 单层蓝色渐变、无外圈 |
| **后台渲染回归**（军争演武·于吉·6号位反贼，标准档 4 Mbps、8×、含声音） | 15,875,608 B（15.9 MB）、**46.07 s**、1382 帧、1440×810、`avc1`+`mp4a`、moov 前置；**用时 15.6 s**；主页面全程大厅不动；音频 52/52 事件，成片 rms **0.1292**（背景/音效均保留） |
| **当前窗口实时渲染**（同一局，标准档 4 Mbps、8×、含声音） | 19,025,325 B（19.0 MB）、**41.03 s**、1231 帧、1440×810、`avc1`+`mp4a`、moov 前置；**用时 57.5 s**（无头软件编码下倍速受帧率制约；真实桌面 GPU 下更接近 `成片时长/倍速`）；音频 267/267 事件，成片整轨 41.0 s / 2ch / 48 kHz / rms **0.0170**；导出中主页面 `Laya.SoundManager.muted=false`、BGM 通道音量 0.0228 未被压低；完成后自动回大厅，无回放操作条/无面板残留 |
| 实时模式成片抽帧 | 首帧为「抽取身份」对局画面（非大厅），中间帧为牌桌，末帧为「首破」结算；三帧均无回放操作条、无插件面板（`探测\v33_live_first.png`、`v33_live_mid.png`、`v33_live_last.png`） |
| 后台模式成片抽帧 | 首/中/末帧均为对局画面，无回放操作条（`探测\v33_bg_first.png`、`v33_bg_mid.png`、`v33_bg_last.png`） |
| 截图 | `探测\v33_面板_展开.png`（含渲染行）、`v33_面板_收起.png`（40×40 单层图标）、`v33_面板_隐藏球.png`（42×42 蓝色悬浮球）、`v33_live_导出中.png`（当前窗口实时回放中）、`v33_22座次_4号位先手.png` |

**已知偏差**：预估时长按录像头的 `totalTime` 计算，实际渲染还包含选将阶段（本次预估 00:14，成品 00:18.6）；大小预估按标准档实测系数外推。

---

## 安装（Chrome / Edge）

1. 地址栏打开 `chrome://extensions`（Edge 为 `edge://extensions`），打开右上角 **开发者模式**；
2. 点击 **加载已解压的扩展程序**，选择本仓库中含 `manifest.json` 的 `extension` 目录（或解压 Releases 中的 `sanguosha-replay-mp4-extension-v1.5.zip` 后选解压目录）；
3. 打开或刷新 `https://web.sanguosha.com` 并登录，进入游戏大厅；
4. 页面出现 **「录像导出」** 面板，自动读取战绩列表。

> 新版 Chrome（137+）不再允许命令行 `--load-extension` 加载扩展，只能走“加载已解压的扩展程序”界面；命令行加载可用 Edge。

---

## 油猴脚本版本（完全等价）

文件：本仓库根目录 `三国杀网页版_录像导出MP4.user.js`（单文件，无扩展权限）。

- 由扩展的 `mp4-muxer.min.js` + `data.js` + `exporter.js` **原样合并**生成（生成脚本：`工作区\录像格式\分析\生成油猴脚本.py`，改扩展源文件后重跑即可，不要手改 `.user.js`）；
- 元数据：`@match https://web.sanguosha.com/*`、`@run-at document-start`、`@grant none`、`@noframes`；
  `@grant none` 使脚本在页面主世界同步执行，与扩展 `content_scripts(world: MAIN, document_start)` 等价；`@noframes` 同时保证脚本不会注入到插件自己创建的隐藏渲染 iframe（扩展版同样默认只在顶层框架注入），隐藏 iframe 里是干净的官方游戏实例；
- 安装：浏览器装 Tampermonkey（或 Violentmonkey）→ 新建脚本/导入 `.user.js` 文件 → 保存 → 刷新游戏页面并登录，出现同样的「录像导出」面板；
- 功能、面板、文件名规则、预计大小联动、倍速档位（0.5×/1×/2×/4×/8×）、画质档位、静音开关、连续导出全部与扩展版一致。

---

## 使用

1. 进入游戏大厅，面板顶部显示当前选单条数；在「最近 30 局」与「收藏对局」之间切换要导出的战绩来源（收藏为空时按提示在游戏内战绩页先收藏对局，再点「刷新」）；
2. 点一条战绩 → 稍等座次校准完成，右侧读出官方「N号位」与身份、时长，按钮可用；也可点「刷新」重新拉取；
3. 点参数摘要或右上角齿轮进入「导出设置」，选择**渲染**（后台渲染 / 当前窗口）、**画质**、**帧率**（30 / 60 FPS，最低 30 FPS）、**视频格式**（MP4 / AVI / MOV）、**编码偏好**、**倍速**、**结尾停留**、**声音**与**音频码率**，返回主视图后可看参数摘要（如 `后台渲染 · 高清 · 1× · 30 FPS · 含声音`）；
4. 点 **「导出 MP4 视频」/「导出 AVI 视频」/「导出 MOV 视频」**（随所选格式变化）：
   - 后台渲染：主页面保持当前大厅不动，面板内显示进度（载入后台渲染引擎 → 后台渲染百分比、相对实时倍数、剩余秒数）；可继续看页面或切到别的窗口；
   - 当前窗口：主窗口切到官方回放画面实时渲染（面板保留在左上，进度显示当前窗口渲染百分比与剩余秒数），结束后自动退出回放回到大厅；请先在**大厅**再点导出，若正在对局/回放会提示先回大厅或改用后台渲染；
   - 两种模式都随时可点「取消」并自动恢复大厅；
5. 导出完成后自动开始下载 `*.mp4` / `*.avi` / `*.mov`，面板显示文件名、大小、时长、是否含声音与用时；后台隐藏渲染实例随即销毁。

---

## 限制

- 仅支持 Chrome / Edge（需 WebCodecs `VideoEncoder`、`AudioEncoder`、`OfflineAudioContext`）；仅作用于 `https://web.sanguosha.com/*`。
- **编码自动回退与容器约束**：视频按 H.264 → VP9 → AV1 顺序探测可用编码器（H.264 依赖平台 Media Foundation，部分浏览器不可用；`mp4-muxer` 支持 VP9/AV1 封装进 MP4）；音频按 AAC → Opus 回退，均不可用时自动禁用音轨并提示。MP4 允许三种视频编码与 AAC / Opus；AVI 与 MOV 限定 H.264 + AAC（VP9 / AV1 不进入 AVI / MOV），选中后 VP9 按钮置灰、编码偏好归一为自动。浏览器 WebCodecs 不提供 WMV3 / VC-1 与 WMA 编码器，无法在浏览器内编码真正的 WMV，因此不提供仅改扩展名的伪 WMV，改用 AVI / MOV 作为常见格式。
- 分辨率取隐藏 iframe 的画布原始分辨率（与主页面同尺寸，实测 1440×810），画质档位只改目标码率；输出帧率最低 30 FPS，60 FPS 的编码与封装耗时相应增加（后台 8× 同局实测 30 FPS 用时 12.2 秒、60 FPS 用时 35.2 秒）。
- 后台渲染每次导出需要约 5~7 秒加载隐藏游戏实例（共享缓存与登录态），加上加速渲染时间，总耗时约 10~20 秒；不进入任何游戏内回放页面。当前窗口实时渲染不需要额外加载实例，但耗时约为 `成片时长 ÷ 倍速`，且导出期间主窗口会播放回放画面（不显示回放操作条与插件浮层）。
- 座次与身份优先直接解析回放记录（`ModeGameActionOrderListNotify` / `MsgFirstPhaseRole`），不启动隐藏实例；仅当两者都缺失时才回退隐藏实例探针。
- 声音按虚拟时间轴离线重建（背景音乐 / 音效 / 配音），个别声音源解码失败时跳过（本次 53/54）；若游戏内音量为 0 则响度相应偏小。
- 战绩列表读取依赖已登录游戏会话；登录过期需重新登录。
- 其它模式 / 时长录像未逐一整局实测；预估大小按标准档实测系数外推。

---

## 目录

```
sanguosha-replay-mp4/
├─ extension/                      浏览器扩展（MV3；加载已解压的扩展程序时选择此目录）
│  ├─ manifest.json                清单：content_scripts（world: MAIN，document_start，仅顶层框架）
│  ├─ mp4-muxer.min.js             mp4-muxer 5.2.1（UMD，全局 Mp4Muxer）
│  ├─ data.js                      武将 / 模式 / 官方身份文案数据（约 113 KB）
│  ├─ exporter.js                  全部逻辑：面板 UI、战绩读取、座次校准探针、后台/当前窗口双渲染、虚拟时钟 / 实时编码、音频混音、封装、下载
│  └─ icons/                       16 / 48 / 128 图标
├─ 三国杀网页版_录像导出MP4.user.js  油猴脚本版本（与扩展完全等价，单文件）
├─ LICENSE                         MIT
└─ README.md                       本说明
```

- 油猴脚本由扩展的 `mp4-muxer.min.js` + `data.js` + `exporter.js` 原样合并生成，与 `extension/` 内源文件逐字节对应；
- 测试与分析脚本（自动化门禁、离线 A/B 回执）留在本地工程，未随仓库发布。

---

## v1.1 实测（2026-12-25，真实 Edge 159 扩展 + 真实站点/账号；对局 `gameID=7720095962420487504`，2v2演武·马超·1号位先手，录像 totalTime=65s，默认 1440×900）

### v1.1c 修订实测（2026-12-25，MP4 / AVI / MOV 与设置页无底部留白）

| 项 | 结果 |
| --- | --- |
| 后台 MP4（8×、小体积 2Mbps、H.264、AAC 192k、结尾 3.6s、含声音、30 FPS） | `state.last={format:'mp4', dur:8.6, frames:258, fps:30, codec:'H.264', audioCodec:'AAC', audioKbps:192, audio:true, speed:8, wall:13.4231, renderWall:3.3}`；`输出\v11c_bg_mp4_avc_30fps.mp4` 2,269,597B；PyAV `h264 1440×810 yuvj420p` 258 帧、`aac 48000Hz stereo` 404 包/404 帧解码、容器 8.619s；Edge `<video>` `readyState=4, duration=8.618667, 1440×810`，seek 4.0s 正常；回执 `探测\v11c_实测\v11c_bg_mp4_avc_30fps.json` |
| 后台 AVI（同上，H.264 + AAC） | `state.last={format:'avi', dur:8.6, frames:258, fps:30, codec:'H.264', audioCodec:'AAC', audioKbps:192, audio:true, wall:12.8012, renderWall:3.1}`；`输出\v11c_bg_avi_avc_30fps.avi` 2,265,736B；文件头 `RIFF…AVI `；PyAV 识别容器 `avi`，`h264 1440×810 yuvj420p` 258 帧、0.033–8.600s、帧率 30、`aac 48000Hz stereo` 404 包/404 帧解码、容器 8.619s；回执 `v11c_bg_avi_avc_30fps.json` |
| 后台 MOV（同上，H.264 + AAC） | `state.last={format:'mov', dur:8.6, frames:258, fps:30, codec:'H.264', audioCodec:'AAC', audioKbps:192, audio:true, wall:12.8118, renderWall:2.9}`；`输出\v11c_bg_mov_avc_30fps.mov` 2,270,151B；`ftyp` 主品牌 `qt  `；PyAV `h264` 258 帧、`aac` 404 包/404 帧解码、容器 8.619s；Edge `<video>` `readyState=4, duration=8.618667, 1440×810`，播放 0.46s、seek 4.0s 正常；回执 `v11c_bg_mov_avc_30fps.json` |
| 当前窗口实时 AVI（4×、小体积、H.264、AAC 192k、结尾 3.6s、含声音、30 FPS） | `state.last={format:'avi', dur:17.2333, frames:517, fps:30, speed:4, codec:'H.264', audioCodec:'AAC', audio:true, wall:21.9743, renderMode:'live'}`；`输出\v11c_live_avi_avc_30fps_sp4p0.avi` 4,576,008B；PyAV `h264` 517 帧、0.033–17.233s、帧率 30、`aac` 808 包/808 帧解码、容器 17.237s；面板结果槽 46px、面板仍 320×566 贴右下；回执 `v11c_live_avi_avc_30fps_sp4p0.json` |
| 解码与播放对账 | `v11c_decode_verify.json`：四份文件均为 30 FPS、1440×810、H.264 + AAC，音频逐包出帧数与包数一致（404/404 与 808/808）；`v11c_chromium_playback.json`：MP4/MOV 在 Edge `<video>` 中 `error=null, readyState=4, duration≈8.62, afterSeekT=4`；AVI 容器不受 Chromium `<video>` 支持（`error.code=4`，预期），由 PyAV（FFmpeg libavformat/libavcodec）全量解码核验通过 |
| 设置页无底部留白 UI 回归 | `%TEMP%\diag_v11c_ui.json` 33/33 通过：主面板与设置页 `(320,566,1104,318,1424,884)` 完全一致；900 高设置页 `scrollH=clientH=464, scrollBottom=866, aboutBottom=863`（底部间距 3px、卡片间距 8px）；480 高主面板/设置页均 `(320,456,1104,8,464)`，设置页 `scrollH=463 > clientH=354`，滚到底 `scrollBottom=446, aboutBottom=442`；格式 3 按钮为 MP4/AVI/MOV，AVI/MOV 下 VP9 置灰且点击无效，偏好持久化与恢复默认一致；截图 `探测\v11c_面板_*.png` |
| 门禁与打包 | `python 实时导出防截断门禁.py --evidence` 通过（静态与证据判据均含 v1.1c AVI/MOV 与无留白断言）；`打包插件.py` 重新生成 zip 并逐文件 SHA-256 校验；`node --check exporter.js / user.js` 通过 |

### v1.1b 历史实测（2026-12-25，同高设置页与 MP4 / WebM / MKV；格式阵容已被 v1.1c 取代）

### v1.1 修订实测（2026-12-25，同高设置页与 MP4 / WebM / MKV）

| 项 | 结果 |
| --- | --- |
| 后台 MP4（8×、小体积 2Mbps、H.264、AAC 192k、结尾 3.6s、含声音、30 FPS） | `state.last={format:'mp4', dur:8.6, frames:258, fps:30, codec:'H.264', audioCodec:'AAC', audioKbps:192, audio:true, speed:8, wall:10.9631, replayUiHidden:3, stepAvgMs:4.9, stepMaxMs:45.7, renderWall:2.5}`；`输出\v11b_bg_mp4_avc_30fps.mp4` 2,236,244B；PyAV 解码 `h264 1440×810 yuvj420p`、258 帧、0.000–8.567s；`aac 48000Hz stereo` 404 包、8.619s；容器时长 8.619s；Edge `<video>` `readyState=4, duration=8.618667, 1440×810`，播放 0.5s 推进至 0.461s、seek 4.0s 正常；回执 `探测\v11b_实测\v11b_bg_mp4_avc_30fps.json` |
| 后台 WebM（同上，自动编码 → VP9 + Opus） | `state.last={format:'webm', dur:8.6, frames:258, fps:30, codec:'VP9', audioCodec:'Opus', audio:true, wall:13.8452, renderWall:5.1}`；`输出\v11b_bg_webm_auto_30fps.webm` 3,062,685B；文件头 `DocType=webm`；PyAV 解码 `vp9 1440×810 yuv420p`、258 帧、0.000–8.567s；`opus 48kHz stereo` 431 包、容器 8.62s；Edge `<video>` `readyState=4, duration=8.62`，seek 4.0s 正常；回执 `v11b_bg_webm_auto_30fps.json` |
| 后台 MKV（同上，H.264 + AAC） | `state.last={format:'mkv', dur:8.6, frames:258, fps:30, codec:'H.264', audioCodec:'AAC', audio:true, wall:11.192, renderWall:2.8}`；`输出\v11b_bg_mkv_avc_30fps.mkv` 2,263,515B；文件头 `DocType=matroska`；PyAV 解码 `h264 1440×810 yuvj420p`（avcC 39B）、258 帧、0.000–8.567s；`aac 48kHz stereo` 404 包、容器 8.619s；Edge `<video>` `readyState=4, duration=8.619`，seek 4.0s 正常；回执 `v11b_bg_mkv_avc_30fps.json` |
| 当前窗口实时 WebM（4×、小体积、VP9、Opus 192k、结尾 3.6s、含声音、30 FPS） | `state.last={format:'webm', dur:17.2333, frames:517, fps:30, speed:4, codec:'VP9', audioCodec:'Opus', audio:true, wall:20.4818, renderMode:'live'}`；`输出\v11b_live_webm_auto_30fps_sp4p0.webm` 7,035,138B；PyAV 解码 `vp9 1440×810` 517 帧、`opus 48kHz stereo` 863 包、容器 17.26s；回执 `v11b_live_webm_auto_30fps_sp4p0.json` |
| 三格式解码对账 | `v11b_decode_verify.json`：三份文件均为 258 帧、视频跨度 8.6s、帧率 30、分辨率 1440×810；MP4/MKV H.264+AAC，WebM VP9+Opus；`v11b_chromium_playback.json` 三格式均 `error=null, readyState=4, duration≈8.62, afterSeekT=4` |
| 同高设置页 UI 回归 | `%TEMP%\diag_v11b_ui.json` 31/31 通过：主面板与设置页 `(320,566,1104,318,1424,884)` 完全一致；900 高度设置页 `scrollH=clientH=464, scrollBottom=866, aboutTop=771` 全部可见；视口 480 主面板/设置页均 `(320,456,1104,8,464)`，列表 190px、设置页 `scrollH=392 > clientH=354` 内部滚动；格式 3 按钮、WebM 禁用 H.264、MKV 允许 H.264、偏好持久化与恢复默认一致；错误结果面高仍 566/底 884/槽 46；截图 `探测\v11b_面板_*.png` |
| 油猴脚本冒烟 | `diag_v11_userjs_smoke.json` 9/9 通过：初始右下角 320×566、列表 300px、固定 46px 结果槽、设置页展开与返回、选项（帧率/编码/结尾/码率）、作者 `@softbad123` 与 `v1.1` |
| 门禁与打包 | `python 实时导出防截断门禁.py --evidence` 通过；`打包插件.py` 重建 zip 并逐文件 SHA-256 校验；`node --check` exporter.js / user.js 通过 |

| 项 | 结果 |
| --- | --- |
| 后台 30 FPS（8×、小体积 2Mbps、H.264、AAC 192k、结尾 3.6s、含声音） | `state.last={dur:8.6, frames:258, fps:30, codec:'H.264', audioCodec:'AAC', audioKbps:192, audio:true, speed:8, wall:12.2457, replayUiHidden:3, stepAvgMs:5.3, stepMaxMs:50.2, renderWall:2.8}`；`输出\v11_bg_fps30.mp4` 2,269,484B；MP4 解析 `ftyp/moov/mdat`、`mvhd 1000/8619=8.619s`、视频 `avc1 timescale=30 dur=258 samples=258 stts [258,1]`、音频 `mp4a 48000 dur=413696(8.619s) samples=404`；回执 `探测\v11_实测\v11_bg_fps30.json` |
| 后台 60 FPS（同上） | `state.last={dur:8.6, frames:516, fps:60, codec:'H.264', audioCodec:'AAC', audioKbps:192, audio:true, speed:8, wall:35.1588, replayUiHidden:3, stepAvgMs:8.9, stepMaxMs:201.3, renderWall:12.1}`；`输出\v11_bg_fps60.mp4` 2,291,936B；MP4 解析 `mvhd 8.619s`、视频 `avc1 timescale=60 dur=516 samples=516 stts [516,1]`、音频 `mp4a` 8.619s；回执 `探测\v11_实测\v11_bg_fps60.json` |
| 后台 60 FPS 抽帧 | `探测\v11_实测\v11_bg60_frame_*.png`：0.05s 为游戏开局自带的选将淡入窗口（`ReplayOptBar` 已隐藏，`NSHappySelectGeneralWindow` 是游戏真实开局 UI，约 0.1s），0.5s 选将台、2.0s 牌桌、8.55s 终局结算；`<video>` 自 0 播至 8.619s 正常 `ended=true` |
| 当前窗口 60 FPS（2×、小体积、H.264、AAC 128k、结尾 1.8s、含声音） | `state.last={dur:33.4167, frames:2005, fps:60, speed:2, codec:'H.264', audioCodec:'AAC', audioKbps:128, audio:true, wall:50.8277, replayUiHidden:2, renderMode:'live'}`；`输出\v11_live_fps60_sp2p0.mp4` 8,417,568B；MP4 解析 `mvhd 33.429s`、视频 `avc1 timescale=60 dur=2005 samples=2005 stts [2005,1]`、音频 33.429s；抽帧 0.05s 为首帧清晰选将界面且无回放操作条，33.3s 为终局结算；`<video>` 正常 `ended=true` |
| 当前窗口 30 FPS（4×、小体积、H.264、AAC 128k、结尾 1.8s、含声音） | `state.last={dur:16.8, frames:504, fps:30, speed:4, codec:'H.264', audioCodec:'AAC', audioKbps:128, audio:true, wall:30.789, replayUiHidden:2, renderMode:'live'}`；`输出\v11_live_fps30_sp4p0.mp4` 4,226,586B；MP4 解析 `mvhd 16.811s`、视频 `avc1 timescale=30 dur=504 samples=504 stts [504,1]`、音频 16.811s |
| 开场回导修复前后 | 修复前后台 30 FPS/8×/3.6s 仅 8.4s/252 帧、60 FPS 仅 7.7667s/466 帧；当前窗口 60 FPS/2× 首版仅 32.5167s/1951 帧（少约 0.93s≈1.87s 对局）；修复后四组均从选将第 0 秒录到终局结算，同时长下 30/60 FPS 成片时长一致（后台均 8.6s，258/516 帧） |
| 结果区与面板几何 | 四组实测前后均为 `x=1104 y=318 w=320 h=566 bottom=884 resH=46`，结果槽 class 由 `sgs-result idle` 变为 `sgs-result ok`，文案含 `30 FPS` / `60 FPS` 与 `含声音`；面板底边 884 小于视口 900，结果两行完整在固定槽内不被截断 |
| 面板/设置页 UI 回归 | `%TEMP%\diag_v11_ui.json` 25/25 通过：默认右下角 320×566、列表 300px、摘要文案、设置页 446px 高且滚动区底 866/视口 900、作者行 `作者 @softbad123 · GitHub` 与 `v1.1`、帧率/编码/结尾/码率选项与 localStorage 一致、关声音禁用码率、恢复默认、错误结果不撑高、视口 480 时列表压缩到 190px/设置页完整落在视口内、收起与恢复球拖动锚点不变、无插件业务报错；截图 `探测\v11_面板_主界面_1440x900.png`、`v11_面板_设置页.png`、`v11_面板_设置页_高度480.png`、`v11_面板_结果贴底.png` |
| 门禁与打包 | `python 工作区\录像格式\测试\实时导出防截断门禁.py --evidence` 全部通过；`打包插件.py` 重建 zip 8 文件并逐文件 SHA-256 校验；油猴脚本与内嵌 exporter 逐字节一致，`node --check` 通过 |

## v3.4.3 实测（2026-12-25，真实 Edge 159 扩展 + 真实站点/账号；对局 2v2演武·马超·1号位先手，录像 totalTime=65s，1×、极致、含声音，`--mute-audio`）

| 项 | 结果 |
| --- | --- |
| 异常对照 v3.4.2：真实窗口最小化 24 秒 | 最小化前 `t=6.6s, rm.playedTime=5900, enc=127`；最小化 24s 后 `rm=8300, enc=199, raf 仅 +48`（回放只推进 2.4s）；恢复后 `enc 244→1001, queue 峰值 638`；成片 `dur=92.1667s, frames=2765, size=37,671,574B, wall=106.5s, VP9`，比 67s 对局多出约 24s 冻结内容（`输出\live_min_v342\`） |
| v3.4.3：真实窗口最小化 24 秒 | `AT6 rm.p=5500, enc=121`；最小化 24s `rm.p=8000`；恢复 `9600`；`FINAL dur=67.1333s, frames=2014, size=34,907,446B, wall=98.614s, qmax=9, codec=VP9, audio=true, err=null`；文件 `输出\live_min_v343\20261217_0235_2v2演武_马超_1号位先手.mp4`；MP4 解析 `mvhd 67.136s`、视频 2014 样本/67.133s、音频 3147 样本/67.136s；抽帧 0.1–67.086s 均有画面，`<video>` 从 65.636s 播至 67.136s 正常 `ended=true` |
| v3.4.3：真实置顶窗口遮挡 35 秒 | Win32 置顶不透明窗口覆盖 Edge 1,800×1,100（`AFTER_COVER rm.p=41800, qmax=7`）；`FINAL dur=67.1333s, frames=2014, size=15,741,482B, wall=72.65s, qmax=9, codec=H.264, audioCodec=AAC, err=null`；文件 `输出\live_occ_v343\20261217_0235_2v2演武_马超_1号位先手.mp4`；MP4 解析 `mvhd 67.136s`、视频 2014 样本/67.133s、音频 3147 样本/67.136s；抽帧 0.1–67.086s 均有画面，`<video>` 从 65.636s 播至 67.136s 正常 `ended=true` |
| v3.4.3：模拟 rAF 暂停 45 秒（`visibilityState=visible`） | 6.1s 起暂停并排队所有 rAF：`PAUSED_45s rm.p=5500, enc=118, raf=2183` 完全不变；恢复 `rm.p=5600`；`FINAL dur=67.0333s, frames=2011, size=16,465,224B, wall=119.124s, qmax=9, codec=H.264, audioCodec=AAC, err=null`；文件 `输出\v343_live_rafpause.mp4`；MP4 解析 `mvhd 67.051s`、视频 2011 样本/67.033s、音频 3143 样本/67.051s；抽帧 0.1–67.001s 均有画面，`<video>` 从 65.551s 播至 67.051s 正常 `ended=true` |
| v3.4.3：看门狗故障注入（冻结 `playedTime`） | 6.1s 将 `rm.playedTime` 锁定在 5400ms 且 rAF 继续运行；约 20.6s 后 `lastError="回放进度停滞超过 20 秒，已取消导出以避免生成截断视频"`、`lastResult=null`、无下载文件、`replayStatus=0` 已清理（`输出\` 无新增成片） |
| 实时导出防截断门禁 | `python 工作区\录像格式\测试\实时导出防截断门禁.py` 静态 48/48 通过；加 `--evidence` 核对 4 份实测回执与成片 66/66 通过。实时导出片段中媒体时钟/结束帧/看门狗/队列背压/rAF 驱动标记齐全，代码（不含注释）无 `maxWall` / `endAtWall` / `stoppedAt`、实时导出无 `setTimeout(tick`，`triggerDownload` 位于录制 Promise resolve 与 flush 之后、异常分支清空 `lastResult`；manifest、油猴脚本与 README 版本均为 `3.4.3` |
| 油猴脚本 v3.4.3 布局与导出 | 344,633B、`node --check` 通过；布局/交互 11/11 断言通过（初始右下角 320×523、视口 480 列表压缩到 184px、收起 32×32、拖动、锚点展开、恢复球与拖动）、无插件业务报错；后台 8× 高清含声音导出 `wall=34.97s, renderWall=32.8s, stepAvg=4.7ms, stepMax=76.6ms, err=null, reuse=true`，成片 `输出\v343_userjs_bg.mp4` 26,878,898B、41.1333s/1,234 帧、H.264+AAC；MP4 解析 `moov` 前置、`mvhd 41.152s`、视频 1,234 样本/41.133s、音频 1,929 样本/41.152s；抽帧 0.1–41.102s 均有画面，`<video>` 从 39.652s 播至 41.152s 正常 `ended=true` |
| 扩展后台隐藏态导出 v3.4.3 | `wall=33.26s, renderWall=31s, stepAvg=5.9ms, stepMax=66ms, err=null, reuse=true`，成片 `输出\v343_bg_hidden.mp4` 26,696,586B、41.1s/1,233 帧、H.264+AAC；MP4 解析 `mvhd 41.109s`、视频 1,233 样本/41.1s、音频 1,927 样本/41.109s；抽帧 0.1–41.059s 均有画面，`<video>` 从 39.609s 播至 41.109s 正常 `ended=true`（同轮油猴与扩展后台 wall 均比 v3.4.2 高，与同机负载有关；后台链路本版未改，成片时长/帧数一致） |
| 打包 | `python 工作区\录像格式\分析\打包插件.py`（先跑静态门禁）：zip 8 文件，逐文件 SHA-256 一致（约 160KB）；exporter 201,184B、user.js 344,633B；`LOGO_URL` 与 `icons/icon128.png` 同源（128×128 RGBA，data URL 17,050 字符） |
| 截图 | 面板/交互布局与 v3.4.2 一致（本版未改 UI）：`探测\v342_面板_右下角_1440x900.png` 等 |

## v3.4.2 实测（2026-12-25，无头 Edge、`--mute-audio`、真实站点 + 真实扩展/油猴 + 真实账号，默认 1440×900）

| 项 | 结果 |
| --- | --- |
| 初始位置（清空 v1/v2 偏好） | 面板 320×523，`x=1104, y=361, right=1424, bottom=884`（右边 16px、下边 16px）；列表 306×252；底部字号 10.5px、分段按钮高 21px、预计行高 15px |
| 收起 / 展开 / 隐藏恢复球 | 收起 32×32 位于 `(1392,852)`（右/下边距均 16px），展开回 `(1104,361,320,523)` 右/下边不动；隐藏恢复球 34×34 位于 `(1390,850)`，点击恢复回 `(1104,361,320,523)` |
| 视口高度序列（宽 1440，右下锚点） | 高 700 → 面板 320×523、`y=161`、列表 252；560 → 523、`y=21`、252；520 → 495、`y=9`、列表 224；480 → 455、`y=9`、列表 184；420 → 395、`y=9`、列表 124；360 → 335、`y=9`、列表 64；320 → 311、`y=8`、列表 40（极矮边界下距底 1px）。全程宽度 320、底部字号 10.5px、分段按钮 21px、预计行 15px 不变 |
| 高度 480 下收起再展开 | 收起 32×32 `(1392,432, right=1424, bottom=464)` → 展开回 `(1104,9,320,455, right=1424, bottom=464)`，右/下边完全一致 |
| 窄视口（760×900） | 面板仍 320×523，`x=424, y=361, right=744, bottom=884`，无整体缩放；列表仍 252px |
| 偏好迁移 | 写 v1 `{ax:'left',ay:'top',ox:100,oy:120,renderMode:'live',tab:'keep'}` 刷新 → 面板落右下角 `(1104,361)`，状态保留 `renderMode=live, tab=keep`，锚点 `ax=right, ay=bottom, ox=16, oy≈16.3`；写 v2 左锚点 `(ox:100,oy:120)` 刷新 → 面板精确还原于 `(100,120)` |
| 后台隐藏态导出（首轮，8ms 阈值，模拟 `visibilityState=hidden`） | wall 23.09s，`dur=41.1333s, frames=1234, audio=true, speed=8, renderWall=21.1s, stepAvg=4.5ms, stepMax=71ms`；MP4 `moov` 前置、`mvhd 41.152s`、视频 1,234 样本/41.133s、音频 1,929 样本/41.152s；解码抽帧 0.1/2/10/20/30/38/39.952/40.852/41.102s 均有画面（均值亮度 59.4→29.6，非全黑/空白）；`<video>` 从 39.652s 播至 41.152s 正常 `ended=true` |
| 后台隐藏态导出（复测，32ms 阈值） | wall 49.74s，`dur=40.8s, frames=1224, audio=true, speed=8, renderWall=44.3s, stepAvg=15.2ms, stepMax=278ms`；文件 `输出\v342_bg_hidden.mp4` 27,340,079B。该轮 wall 升高与同一时段本机另一项目构建进程占用 CPU 约 76% 明显相关，不作为阈值改动导致的性能退化 |
| 真实窗口最小化导出（后台模式） | 手工启动 Edge `--remote-debugging-port=9333` + Playwright `connect_by_cdp`，Win32 `ShowWindow(hwnd,6)` 最小化标题含「三国杀」的主窗口（`IsIconic=True`）；本机 Edge 最小化后 `visibilityState` 仍为 visible，但 `setTimeout(1)` 已被节流（1 秒约 65 次）；导出仍完成：wall 14.09s，`dur=41.1333s, frames=1234, audio=true, speed=8, renderWall=12.1s, stepAvg=5.3ms, stepMax=69.9ms`；文件 `输出\realmin\20261223_1651_军争演武_于吉_6号位反贼.mp4` 26,934,684B；MP4 解析 `mvhd 41.152s`、视频 1,234 样本/41.133s、音频 41.152s，抽帧 0.1–41.102s 均有画面，`<video>` 从 39.652s 播至 41.152s 正常 `ended` |
| 实时模式隐藏 3 秒恢复 | `renderMode=live`，用脚本在隐藏期间暂停排队 `requestAnimationFrame` 并置 `visibilityState=hidden`，隐藏 1.76s→4.83s（约 3.07s）后恢复：wall 88.45s（含 `restoreLive()` 回大厅等待），`dur=40.8667s, frames=1226, audio=true, speed=8`；文件 `输出\v342_live_hidden.mp4` 32,974,155B；MP4 解析 `mvhd 40.875s`、视频 1,226 样本/40.867s、音频 1,916 样本/40.875s（音画差 8ms）；抽帧 0.1–40.825s 均有画面，`<video>` 从 39.375s 播至 40.875s 正常结束 |
| 油猴脚本 v3.4.2 | 339,156B、`node --check` 通过；注入真实页面 11.9s 加载 30 条战绩（收藏 0 条）；初始右下角、视口 480 列表压缩/收起/展开、恢复 900、收起拖动、锚点展开（列表 237px、面板 320×508、`bottom=892`）、隐藏恢复球、恢复球拖动、从恢复球展开共 11/11 断言通过，无插件业务报错；选第一条 0.526s；后台 8× 高清含声音导出 `replayUiHidden=3`、`reused=true`、wall 19.16s、renderWall 17.1s、stepAvg 4.4ms、stepMax 90.8ms，成片 `输出\v342_userjs_bg.mp4` 27,337,983B、41.133s/1,234 帧、H.264+AAC；MP4 解析 `moov` 前置、`mvhd 41.152s`、视频 1,234 样本/41.133s、音频 1,929 样本/41.152s |
| 截图 | `探测\v342_面板_右下角_1440x900.png`、`v342_面板_收起_右下角.png`、`v342_面板_隐藏球_右下角.png`、`v342_面板_高度480.png`、`v342_面板_高度360.png` |

## v3.4.1 实测（2026-12-25，无头 Edge、`--mute-audio`、真实站点 + 真实扩展 + 真实账号，1440×900）

| 项 | 结果 |
| --- | --- |
| 收起态拖动 | 收起 32×32，拖动到 (250,350) 后图标中心落于 (250,350)，保持 `collapsed=true`；事件日志无 `dragstart`，`pointerdown` 命中 `.sgs-appicon` 而非图片；拖动期间 `dragging=true`，松手后清除 |
| 收起态拖动后展开 / 再收起 | 拖到 (234,334) → 点击展开为 320×523（x=234,y=334）→ 再收起回到 (234,334)，无位移 |
| 屏幕边界夹紧 | 收起态拖到右下边界，夹紧为 x=1400,y=860（8px 边距）；展开为 x=1112,y=369（320×523，右/下边距 8px），收起/展开不累计位移 |
| 隐藏恢复球 | 隐藏后恢复球 34×34 位于面板右下角；拖动到 (300,300) 后布局坐标 (283,283)、保持隐藏且不触发展开；点击后从 (283,283) 展开 320×523；键盘 Enter 亦可打开 |
| 边界恢复球 | 拖到右下边界夹紧为 (1398,858)；点击展开为 x=1112,y=369（右/下边距 8px） |
| 展开态拖动兼容 | 旧 `x/y` 偏好 (300,200) 正常应用；展开态标题栏拖动 +200,+100 后 x=500,y=300（尺寸 320×523 不变）；`pointercancel` 不误展开 |
| 断言汇总 | 主用交互 14/14、附加拖动 7/7，全部通过；页面仅自身媒体源 / AgoraRTC 报错，插件无业务报错 |
| 油猴脚本 v3.4.1 | 334,855 字节、`node --check` 通过；注入真实页面 12.5s 加载 30 条战绩；收起态 32×32 拖动至 (384,384) → 展开 320×523；隐藏恢复球 34×34 拖动至 (483,283) 后点击从该位置展开；7/7 断言通过，无插件业务报错 |

## v3.4.0 实测（2026-12-25，无头 Edge、`--mute-audio`、真实站点 + 真实扩展 + 真实账号）

| 项 | 结果 |
| --- | --- |
| 座次/身份 30 条全量 | 30/30 条 `seatSource=actionOrder`（每条扫描 14 条记录即命中）；选择耗时 min 162 / median 168 / p90 183 / max 367 ms；全程 `#sgs-mp4-probe-frame` 不存在，无隐藏探针实例；每条 `fv/座次/身份` 与 v3.3.0 引擎基线逐条对比差异 0 处；例：军争演武 于吉 `6号位/反贼`、2v2演武 蒋钦 `4号位/先手`、诸葛亮 `3号位/后手` |
| 后台渲染预热 | 列表出现后 10.75 s 完成预热并停泊（`bgEngineInfo: {alive:true, parked:true, booting:false}`）；停泊态主页面 2 秒 rAF：`p50 4.2ms / p95 5.4ms / max 6.7ms`（不占 CPU）；选择期间不触发预热，30 条连续点选无额外卡顿 |
| 后台导出（边玩边导，持续真实鼠标移动，8× 高清含声音，军争于吉） | 成片 `28,746,879 B`、`41.133 s`、`1,234 帧`、`H.264 + AAC`、`replayUiHidden=3`；`reused=true`（直接唤醒停泊实例）；总用时 **19.7 s**（v3.3.3 基线 20.8 s）；主页面 rAF 监控：p50 6.5 / p90 12.2 / p95 16.5 ms，>33ms 帧 23 次（基线 95）、>50ms 11 次（基线 41）、>100ms 2 次（基线 9），长任务合计 **665 ms**（基线 3,142 ms，-79%），最长长任务 **219 ms**（基线 484 ms） |
| 后台导出（连续第二次，挂机，复用停泊实例） | 成片 `28,802,533 B`、`41.167 s`、`1,235 帧`、`H.264 + AAC`；`reused=true`；总用时 **14.9 s**（renderWall 13.1 s）；主页面 rAF max 61.4ms，长任务仅 1 次 / 合计 57 ms，>100ms 帧 0；导出后继续停泊（`parked=true`） |
| 成片结构 | 解析 MP4 盒：`ftyp / moov / mdat`，moov 前置；视频轨 `avc1` 30fps、1,234 帧、41.133 s；音频轨 `mp4a` 48kHz、41.152 s，音画时长差 19 ms |
| Logo 资源 | 新渲染 `探测\logo_v5c_render.png`（1024 RGBA）；`icon16.png` 1,032B、`icon48.png` 3,497B、`icon128.png` 12,771B；内嵌 data URL 17,050 字符，与 `icon128.png` 逐字节一致 |
| 面板三态 | 展开 320×523，Logo 28×28 `naturalWidth=128` `complete=true`；收起 32×32（Logo 32×32）；隐藏恢复球 34×34；无外圈/残留边框 |
| 油猴脚本 v3.4.0 | 329,722 字节、`node --check` 通过；注入真实页面 10.5s 加载 30 条战绩（收藏 0 条），面板 320×523、列表 252px、Logo 28×28 / `naturalWidth=128` / data URL 17,050 字符；点选第一条 394ms 得到 `6号位/反贼/actionOrder`；无页面业务报错 |
| 截图 | `探测\v340_面板_展开_最近.png`、`v340_面板_收起.png`、`v340_面板_隐藏球.png`、`v340_油猴_面板_展开.png`、`logo_v340_定稿.png` |

## v3.3.3 实测（2026-12-25，无头 Edge、`--mute-audio`、真实站点 + 真实扩展/油猴 + 真实账号）

| 项 | 结果 |
| --- | --- |
| 扩展面板展开态 | 320×523，列表 252px（占比 48.2%），徽标 `30 / 0`；标题区 Logo 渲染 28×28，`naturalWidth=128`、`naturalHeight=128`、`complete=true`，内嵌 data URL 15,234 字符；布局尺寸与 v3.3.2 完全一致 |
| 收起态 / 隐藏恢复球 | 收起 32×32（Logo 32×32，`naturalWidth=128`）；恢复球 34×34（`naturalWidth=128`）；均无外圈、无残留边框 |
| 油猴脚本 v3.3.3 | 308,613 字节、`node --check` 通过；注入真实页面后 11.2s 加载 30 条战绩（收藏 0 条），面板 320×523、列表 252px、徽标 `30 / 0`、Logo 28×28 / `naturalWidth=128`，页面无业务报错 |
| 图标与体积 | `icon16.png` 1,092B、`icon48.png` 3,473B、`icon128.png` 11,408B；`exporter.js` 164,602B（原 175,033B），`node --check` 通过 |
| 多尺寸对比 | `探测\logo_compare_v4.png`：v1 / v3 / v4c 在 128/64/48/32/28/24/16px 深色底与 16–128px 亮色底并排；v4c 在 28/24/16px 仍可辨认蓝底白三角，无描边噪点 |
| 截图 | `探测\v333_面板_展开_最近.png`、`v333_面板_收起.png`、`v333_面板_隐藏球.png`、`v333_油猴_面板_展开.png`、`logo_v333_定稿.png` |

## v3.3.2 实测（2026-12-25，无头 Edge、`--mute-audio`、真实站点 + 真实扩展 + 真实账号）

| 项 | 结果 |
| --- | --- |
| 双选单初始读取 | 最近 30 局 30 条、收藏对局 0 条；选单徽标 `30 / 0`，标题行显示当前选单条数；收藏空态显示指引文案；切回最近选单正常 |
| 收藏真实链路 | 通过官方 `ReqKeepNewGameRecord` + `ReqKeepNewGameRecordPHP` 临时收藏一条对局（`7722543178951168278`，军争演武 于吉），刷新后 `keepRecordList=1`，收藏选单显示 1 条、徽标 `30 / 1`；测试结束调用取消接口并刷新，收藏恢复 0 条 |
| 收藏对局后台导出 | 收藏选单选中同一条 → 8× 小体积后台渲染 → `41.17s / 1,235 帧 / 10,117,769 字节`，用时 21.9s，无报错；成片 `H.264 + AAC`、文件名 `20261223_1651_军争演武_于吉_6号位反贼.mp4` |
| 油猴脚本 v3.3.2 | 由同一 `exporter.js` 重新生成（319,046 字节，`node --check` 通过）；注入测试面板 320×523、列表 252px、双选单 `30 / 0`、`本地 .sgs` 位于标题行且无底部脚注；真实收藏后收藏选单显示 1 条并成功后台 8× 导出：`41.17s / 1,235 帧 / 10,094,161 字节`、用时 20.8s、无页面报错；测试后取消收藏恢复 0 条 |
| 成片结构校验 | 扩展与油猴两份收藏对局成片均含 `ftyp`、`avc1`、`mp4a`，且 `moov` 位于 `mdat` 之前（快启动） |
| 面板尺寸与占比 | 展开 320×523（v3.3.1 为 320×482）；战绩列表固定 252px（v3.3.1 为 152px），占比 48.2%（原 31.5%）；底部控制区 112px、操作区 36px（原约 148px + 70px）；收起 32×32、恢复球 34×34 不变 |
| 列表密度 | `.sgs-rec` 行高 41px，252px 列表可见 5 条完整 + 第 6 条局部露出；切换选单面板高度恒为 523，不跳动；底部无 `.sgs-foot`，`本地 .sgs` 位于标题行 |
| 截图 | `探测\v332_面板_最近.png`、`v332_面板_收藏空.png`、`v332_面板_收藏1条.png`、`v332_面板_收藏选中.png`、`v332_面板_收藏导出完成.png` |

## v3.3.1 实测（2026-12-25，无头 Edge、`--mute-audio`、真实站点 + 真实账号）

| 项 | 结果 |
| --- | --- |
| 后台 8× 倍速完整导出（军争演武 于吉 327s，小体积） | 状态栏 `后台渲染 83% · 8× 倍速 · 处理 42.9× 实时 · 剩余约 1 秒`；`rm={rs:3,played:327100,rem:0,spd:2.6667,loop:100}`；成片 41.17s / 1,235 帧 / 10.17 MB / H.264 + AAC，用时 19.0s |
| 成片核验 | `avc1=True mp4a=True moovBeforeMdat=True`；视频 1440×810、时长 41.17s；音频 48kHz 双声道、rms 0.27；中段抽帧为对局画面，无回放操作条/插件浮层 |
| `registerTime` 兜底 | 隐藏实例 `__sgsMp4BriefGuard` 命中；iframe 内构造带 `clientId`+`event` 的实例读取 `userBrief` 返回 `{registerTime:0,userID:0}` |
| 面板尺寸 | 展开 320×482；收起 32×32（Logo 32×32，无底色框）；隐藏恢复球 34×34；Logo 128×128 内嵌 data URL 正常解码（`naturalWidth=128`） |
| 截图 | `探测\v331_面板_展开.png`、`v331_面板_收起.png`、`v331_面板_隐藏球.png`、`v331_ui_*_mid.png` |
| 油猴脚本 | 由同一 `exporter.js` 重新生成，`node --check` 通过；注入测试面板与战绩加载正常 |
