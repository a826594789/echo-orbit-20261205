# 同类太空探索游戏研究笔记 — 为 ECHO ORBIT《回声轨道》做设计参考

- 日期：2026-12-05（研究时点，均为当天联网核查）
- 用途：make.fun 赏金《Make the best space exploration game》的 ECHO ORBIT 设计参考；只做研究，不含代码
- 设计输入对照：`goals/make-fun-bounty-participation/files/space-exploration-design-input-2026-12-05.md`
- 结论先行：对手已经把“可数内容 + 每发现一次做一次三选一取舍”做成了可截图的卖点，ECHO ORBIT 的 12 星系 / 36 异常点 / 四资源互锁方向是对的，胜负手在**数值是否真互锁、反馈是否当场可见、截图是否一眼数得清**。

---

## 一、赏金官方要求（已核对赏金页原文）

- 赏金页：https://make.fun/bounty/best-space-exploration-game-20261204-1200
- Slug：`best-space-exploration-game-20261204-1200`
- 题目：Make the best space exploration game
- 奖金：$175 USDC（已托管，2026-12-03 08:06 UTC 锁定），50 个付费名额
  - 第 1 名 $35、第 2 名 $20、第 3 名 $14、第 4 名 $11、第 5 名 $7、6–7 名 $5、8–10 名 $4、11–14 名 $3、15–32 名 $2、33–50 名 $1
- 截止：2026-12-07 12:00 UTC（即北京时间 20:00）；开放投稿 72 小时
- 参赛规模（注意口径不一致）：设计输入写 7,682 条（约 12 月 4 日抓取）；第三方 bounty 榜单（nightshift-agent，更新于 2026-12-05 04:00 UTC）显示 9,029 条。两者都是快照，取数时以榜单最新值为准，付费线约前 0.55–0.65%。
- 官方 brief 原文要点：
  - 桌面浏览器、静态文件、**离线可玩、零网络请求**，键盘 + 鼠标操作
  - 完整、原创的太空探索游戏；截图里必须看得到：**一艘船或一辆漫游车**（在太空或地表地图上）、**值得前往的行星或地点**、**一个资源数字**、**一份已发现内容的日志**
  - 自己的创意、美术、音效和名字，绝不复制商业游戏
- 交付物：
  - 公开 GitHub 仓库（须归属自己的 GitHub 账号、比赛开始后创建、OSI 认证开源协议），根目录有 `main.ts`（Node 22）
  - `vendor/makefun-game.ts`（从 kit 原样复制，不得改动）
  - `game/`：静态文件，`index.html` 在桌面 Chrome 打开即玩，其加载的所有文件都在 `game/` 内
  - `screenshots/`：3 或 4 张截图，必须是游戏自身代码的真实渲染
  - 构建该作品的 AI 编程会话记录（transcripts）
- 评判方式：AI 评委**两两对比**参赛作品的截图 + 源码大纲，按被选中的频率排名；每条已评判作品的截图会立刻出现在赏金页 Feed 上；榜单前 10 名的游戏在 makefun.gg 上可玩（决赛前 10 保留）。
- 投稿限制：每天最多 10 次，总共最多 20 次；截止前最后一次提交为最终作品，除非在开放期内指定了更早的一件已完成作品为最终版。
- 环境要求：Node.js 22.18 或更高版本 + 桌面浏览器（Chrome 最方便）；推荐 Playwright MCP 用于实机试玩和截图。

**对 ECHO ORBIT 的直接含义**：截图是唯一的评判载体。第一屏必须同时塞进船、星图、四个资源数字、日志——缺任何一项都等于在评判标准上丢分。铜版星图风格本身就是截图优势：深蓝底 + 铜金线在缩略图里辨识度高。

---

## 二、同类游戏玩法：三个问题 + 可抄的机制

### 1. 可数内容：怎么让玩家一眼数出“有多少东西可找”

| 游戏 | 机制（名 + 规则 + 数值感） | 可抄点 |
|---|---|---|
| No Man's Sky | 18,446,744,073,709,551,616（18.4 quintillion）颗程序化行星；每颗可发现、命名、上传；Discoveries / Catalogue 菜单按星系—行星—动植物分层列出，单颗星球有完成百分比 | “总数写在标题下”是反例教训：总数大到不可数时，玩家只认**已发现/总数**的小分母。ECHO ORBIT 的 12/36 是对的——分母要小到能数完 |
| Starfield | 星球勘测 100% =  flora + fauna + 资源 + 星球特征全部扫完；资源扫 1 次即勾选，动植物每种约扫 **8 次**才算完成；未扫的在扫描器里发**蓝色**光，扫过的变**绿色**；星图右上角有单星球进度条；100% 后发一张 Survey Slate，可卖 618 信用币，卖给 Vladimir Saal 是 1,237 信用币（约 2 倍） | 蓝→绿是零文字成本的进度语言；“扫满给一张可卖的凭证”是把收集进度变成钱的现成闭环，可抄为“36 异常点扫满 → 换稀有零件/船体” |
| Elite Dangerous | 四级发现：Undetected（未知）→ Detected（光谱信号）→ Discovered（位置+基础数据）→ Mapped（探针绘出地表）；卖数据时 Discovered ≈ Detected 的 **3 倍**，Mapped ≈ Discovered 的 **4–5 倍**；首发现 / 首测绘各加 **+60%** 奖金（可叠加）；一个星系 100% 发现另有奖金；HUD 直接显示 “2/10 bodies” 这种已发现/总数 | 四级进度 + 倍率递增是最干净的“越深挖越值钱”结构；ECHO ORBIT 可照搬：信号定位（×1）→ 飞近确认（×3）→ 登陆测绘（×4–5），并在星图上常驻 “7/36” 计数 |
| Outer Wilds | 船载 Ship Log：53 张日志卡；Map Mode 按星球归类，Rumor Mode 把线索连成关系图；**绿色标记 = 新情报未读，橙色标记 = 该地还有东西可挖，问号卡 = 只听说过、还没去过**；可把已发现地点标记到 HUD 上导航 | 三色标记是 ECHO ORBIT 日志栏的直接模板：绿=新发现、橙=未完成、?=只闻其声；Rumor Mode 的“线索连线”可抄为“日志之间互相引用，拼出 20 条船员日志的链” |
| Star Sector | 遗迹分级：Scattered / Widespread / Extensive / Vast Ruins，打捞成本明码标价（船员 + 重型机械），如 Research Station 要 300 船员 + 100 重型机械；打捞效率基础 25%，重型机械最多 +75%，打捞技能 +50% | “越大的东西越贵”——把 36 异常点按 Tier 标价，让玩家一眼判断“我现在打捞得起哪一级”，与 Starfall 的 Tier 1–3 同构 |
| Everspace（初代） | 每跳一个扇区就是一轮：扇区内有固定几类 POI（废弃空间站、陨石场、隐藏补给），跳跃耗燃料，死亡后保留资源、失去升级，靠资源买下一轮的永久强化 | 扇区制 = ECHO ORBIT“12 星系”的结构原型；死亡保留一半进度是可选的宽容度设计 |

### 2. 取舍机制：得到 A 就要放弃 B

| 游戏 | 机制（名 + 规则 + 数值感） |
|---|---|
| FTL | **燃料是跳跃票**：每次跳跃耗 1 燃料；商店价 **3 scrap = 1 燃料**，修船 **2–4 scrap = 1 船体**；没燃料时只能原地等，打开求救信标会提高来人概率——但来的可能是海盗；经典事件：给缺燃料的平民 **5 燃料 → 中等 scrap 回报**，给 **15 燃料 → 大量 scrap + 一件随机武器**；攻击自动加油船可抢“中等燃料 + scrap”，但对方 80 秒逃跑倒计时 |
| Elite Dangerous | **燃料 scooping**：只有 KGB FOAM 型恒星（O、B、A、F、G、K、M）能 scooping，其余恒星白去；贴恒星 scooping 会积热、烧船体，逼玩家在“加满油”和“别烧坏”之间走钢丝；规划路线必须保证下一站有可 scoop 恒星，否则就是死局 |
| Star Sector | **三资源绞索**：船员 + 燃料 + 补给，缺任何一个都会掉战力、坏船；打捞要先付船员和重型机械；**应答器开关**：开着会被当局识别、也被海盗看见，关掉躲海盗但会被当局盘查；勘测行星要付补给，数据价值可能还不够本，小行星/卫星便宜才值得扫；可以“暂停维修”省补给，代价是带伤打下一仗 |
| Outer Wilds | **22 分钟时间循环 + 宇航服氧气/燃料上限**：离开飞船后氧气和喷气燃料都在倒数，某些地点只在循环的特定时间窗口能进（沙漏双子星的沙、脆空洞的塌陷），“现在去”和“等下一轮去”是真取舍；知识是唯一能带出循环的东西 |
| Everspace（初代） | **同一能量池**：武器、护盾、设备全从同一个能量池抽电，开火猛就等于护盾弱；每扇区都要在“多搜刮燃料/材料”和“快点跳走保命”之间选；死亡惩罚是失去本轮升级但保留资源，逼玩家每轮都算“这轮够本了吗” |
| Starfield | **违禁品扫描**：带违禁品进有定居点的星系会被扫描没收，只有 The Den 和 The Key 两个地点不扫描——“高价货”和“安全路线”二选一 |

**抄给 ECHO ORBIT 的取舍模板**（四资源互锁的具体写法）：
- 扫描：−1 燃料 → +2 信号（Elite 式：先花钱看清，再决定值不值得去）
- 登陆：−2 船体（着陆磨损）→ +3 零件（Starfield 式：扫满才给凭证）
- 修船：−2 零件 → +2 船体（FTL 式：修船价随局势涨）
- 跳跃：−1 燃料 / 星系（FTL 式：燃料就是行动票）
- 隐藏成本：开强信号扫描会像 Star Sector 开应答器一样**暴露自己**——信号越强，引来陨石/海盗的概率越高（扫描 vs 隐蔽的现成规则）

### 3. 反馈密度：扫描 / 发现 / 着陆当场给什么

| 游戏 | 动作 → 当场反馈 |
|---|---|
| Elite Dangerous | 进星系先按“honk”（发现扫描）：一声脉冲，全星系天体变成频谱图底部的波形；**像调老收音机一样拖动频标**，波峰尖锐 = 大天体（气态巨行星）；锁定后读数变色、星图逐个点亮；DSS 探针打上去，地表测绘百分比**当场从 0% 往 100% 跳**，并有“只用 6 个探针绘完这颗卫星”的效率目标奖励 |
| Starfield | 扫描器打开：未扫目标蓝光、已扫绿光；左侧实时 tally（动植物/资源各剩几种）；单个物种扫到 100% 时出提示；切生物群系时提示“该生物群系勘测完成”；100% 整颗星球时当场发 Survey Slate |
| Outer Wilds | Signalscope：调到某个频率听到声音 → 显示“Unknown”（未知信号）= 一条线索；飞近、把镜对准声源 → 信号被识别、写入日志；学会一种新频率后，能在全星系搜同类信号；Ship Log 当场多一张卡，绿点提示未读 |
| No Man's Sky | 发现新物种/星球当场可命名并上传，名字进公共记录；图鉴里该条目从灰变亮 |
| FTL | 每个事件选项选完立刻出结果文本 + 资源数字增减（如 “You receive 5 fuel”），没有延迟结算；船体受损时船舱立刻冒烟、船员跑动 |
| Everspace 2 | 击落/开箱当场掉 loot 弹窗（可能是废金属，也可能是新枪/导弹补给）；特殊攻击要像格斗游戏大招一样蓄能，充满才有反馈 |

**抄给 ECHO ORBIT 的反馈清单**（每一下都要有 3 种以上同时发生）：
1. 数字跳变：HUD 四个资源数字当场 +2/−1 闪动变色（红减绿增）
2. 声音：扫描成功一声“锁定音”，发现异常点一段短旋律（Outer Wilds 式：不同信号不同音色）
3. 日志：左下角发现日志逐条编号（#01、#02……），新条目带绿点（Outer Wilds 式）
4. 地图：星图上该异常点从“？”变成命名图标并点亮（Elite 式：读数变色、星图逐个点亮）
5. 计数：顶栏 “7/36” 当场 +1（Starfield 式进度条 + Elite 式分数）

---

## 三、对手确认：STARFALL / Starfall Salvage 的 36 张卡

### 确认了什么（有实物为证）

- 一份名为 `starfall-salvage-cards.pdf` 的卡片集（mangovibe 预览域名托管）**确实包含 36 张命名打捞卡**，编号 A01–A36，每张有名字、一段氛围描述、Tier 标注和三个选项，每个选项都写明资源增减。
- 链接：https://55055be7-e62b-4c35-81e1-3c36fa1273ec.multimodal-agentic-generation-preview.mangovibe.net/starfall-salvage-cards.pdf
- 资源只有四种：**Signal（信号）、Power（能量）、Hull（船体）、Parts（零件）**——与 ECHO ORBIT 的信号—燃料—船体—零件高度同构（对方用 Power 充当燃料/能量位）。
- Tier 分布（逐张数过）：**Tier 1 共 15 张，Tier 2 共 14 张，Tier 3 共 7 张**。
- 数值规律：Tier 1 单项增减多为 ±1–3；Tier 2 出现 +4；Tier 3 最大到 **+6 信号 / −3 船体**（A36 Dawn Channel 选项 1：+6 Signal, −2 Power, −1 Hull；A13 Cracked Jumpgate 选项 1：+5 Signal, −3 Hull；A23 Wormhole Scar 选项 1：+5 Signal, −2 Power, −1 Hull）。即**越高级的卡，收益和代价同时放大**，不是单纯变好。
- 每张卡三个选项的典型结构：一个“激进拿信号”（+信号/−船体）、一个“稳妥拿零件/能量”、一个“保守小赚”（+1 信号/+1 船体之类）。例如 A01 Silent Freighter：① Tune the pulse（+2 Signal, −1 Power）；② Strip the antenna（+2 Parts, −1 Signal）；③ Ride its orbit（+1 Power）。
- 细节：个别选项带 “/ alt …” 双写法（如 A01 选项 1 “+2 Signal, −1 Power / alt +2 Signal, −1 Hull”，A05、A29 同样），疑似同一选项的两种代价变体或排版合并，原文如此，引用时照录、不自行解释。

**36 张卡全名 + Tier（已逐张核对）**：
Tier 1（15）：A01 Silent Freighter、A02 Drifting Beacon、A03 Glass Asteroids、A07 Kindling Nebula、A08 Frosted Lifeboat、A10 Archivist Buoy、A14 Saint Elara Wreck、A16 Solar Graveyard、A17 Whale Song、A20 Greenhouse Hulk、A25 Ancient Lens、A27 Oracle Debris、A29 Cargo Cathedral、A31 Silver Tide、A33 Torn Star Map。
Tier 2（14）：A04 Ion Squall、A05 Broken Moon、A06 Pirate Echo、A11 Rust Comet、A12 Drone Swarm、A15 Mote Storm、A18 Black Box Choir、A21 Memory Mirage、A22 Toll Satellite、A24 Red Dwarf Flare、A26 Hull Parasites、A30 Last Patrol、A34 Echoing SOS、A35 Meteor Forge。
Tier 3（7）：A09 Magnetar Wake、A13 Cracked Jumpgate、A19 Needle Mine、A23 Wormhole Scar、A28 Pressure Ghost、A32 Dark Matter Eddy、A36 Dawn Channel。

### 没确认的（必须诚实写明）

- **没找到这份 PDF 与 make.fun 参赛作品之间的直接链接。** 它托管在 mangovibe 预览域名上，不在 make.fun / makefun.gg，也没有署名、作者页或仓库链接。
- make.fun 本题下确实有多个 “Starfall” 相关参赛名：**STARFALL CARTOGRAPHER**（@alwayyy33，简介“chart 3 sectors, scan 24 anomalies, 12 relics, ship workshop + endless”）、**Starfall Surveyor**（@rizkiarr）、另有 STARLIGHT DRIFT、Pyxis Drift、Starfield Survey、HELIOGRAPH: Deep Drift、Surya-9 等同题作品。但公开搜索**没有返回 STARFALL CARTOGRAPHER 的作品页或仓库**，无法确认 36 张卡属于其中哪一件、或是否属于其中任何一件。
- “Starfall Salvage”这个名字在别处还指另外两个无关游戏：itch.io 上的 Godot 太空拾荒游戏（2juicygg）和 steph4n.dev 的 Game Boy 风格游戏（18 任务 / 6 区域 / 72 房间），不要与卡片集混淆。
- 结论：**36 卡机制本身是真实、可抄的对手样板；但“它是 make.fun 上的 STARFALL PROSPECTOR 参赛作品”这一归属关系未证实**，写设计文档时只能说“同题对手方向的 36 卡样板”，不能写“某参赛作品的卡”。

### 对手的 36 卡对 ECHO ORBIT 的启示

1. 对手把“可数内容”做成了**一叠能翻的卡**，每张卡自带名字、故事、Tier、三选一——截图时一页卡墙就是 36 个可数物，比 ECHO ORBIT 目前“标题下写 12/36”更直观。v3 可考虑加一页“异常点图鉴墙”。
2. 对手的数值是**全公开的明牌增减**（+2/−1 直接写在选项上），评委截图一眼能看懂取舍。ECHO ORBIT 的每个选项也必须把数字写在按钮上，不要藏进说明文字。
3. 对手 Tier 3 的 +6/−3 说明高阶内容敢给大数字——ECHO ORBIT 的 Tier 3 异常点也可以给 +5/+6 级别的信号，但代价必须同步到 −3 船体，否则取舍是假的。

---

## 四、最值得直接抄进 ECHO ORBIT 的 8 条机制（带来源）

1. **四级发现进度 + 倍率递增（Elite Dangerous）**：信号定位（×1）→ 飞近确认（×3）→ 登陆测绘（×4–5），星图常驻“n/36”。来源：ed-dsn.net 探索指南、PC Gamer Beyond: Chapter Four 评测。
2. **蓝→绿扫描语言 + 扫满发凭证（Starfield）**：未扫异常点蓝色、扫过变绿；单星系 12 个异常点全扫完发一张“勘测凭证”可换稀有零件。来源：TwinFinite / Prima Games 星球勘测指南（资源 1 次、动植物约 8 次；Slate 618 / 1,237 信用币）。
3. **三色日志标记（Outer Wilds Ship Log）**：绿点=新情报、橙色=该地还有东西、问号=只闻其声未到过；日志可一键在 HUD 上标出目的地。来源：gamex.jp、gametruth.com Outer Wilds 指南（Ship Log 53 卡；Rumor Mode / Map Mode）。
4. **信号即导航：调频找东西（Outer Wilds Signalscope + Elite FSS）**：像调老收音机一样拖动频标，波形越尖=目标越大；“Unknown”信号本身就是一条线索，靠近识别后写入日志。来源：PC Gamer（FSS 频谱图）、ResetEra Outer Wilds 指南。
5. **燃料是行动票 + 求救信标赌局（FTL）**：每跳 1 燃料；没油只能原地等，开信标提高获救概率但也可能招来海盗；商店价 3 scrap = 1 燃料、修船 2–4 scrap = 1 船体。来源：FTL Wiki（FUEL_SELLER_DISTRESS 事件；Desperate Civilian 事件：给 5 燃料得中等 scrap，给 15 燃料得武器+大量 scrap）。
6. **明牌三选一卡，数值随 Tier 放大（Starfall Salvage 36 卡样板）**：每张异常点卡 3 个选项、数字全写在按钮上；Tier 1 ±1–3、Tier 2 到 +4、Tier 3 到 +6/−3。来源：starfall-salvage-cards.pdf（A01–A36，见第三节；归属未证实，仅作机制样板）。
7. **三资源绞索 + 暴露取舍（Star Sector）**：燃料/船体/零件缺一不可；开强信号扫描像开应答器一样暴露自己，信号越强、引来危险概率越高；打捞大目标要先付成本（对标 Research Station 300 船员 + 100 重型机械）。来源：StarSector Wiki Salvaging；KeenGamer 评测（应答器开关）。
8. **死亡/归航保留一半进度（Everspace 初代）**：跑完一趟归航结算时保留已得资源、失去本轮临时强化；配合设计输入的三段弧线（勘测→打捞→归航燃料见底二选一：扔零件保燃料，还是赌一把多捞一个异常点）。来源：MobyGames / GameSpot Everspace 介绍。

---

## 五、给 v1–v3 的落地建议（研究侧，不写代码）

- **v1 必须截图可见**：第一屏同时有船、星图、四个资源数字、日志栏、顶栏“n/36”；每个异常点选项按钮上直接印 +2/−1；这是评判标准逐项对应的。
- **数值先按 Starfall 的刻度抄**：Tier 1 ±1–3、Tier 2 ±2–4、Tier 3 ±3–6，v2 实机试玩再调（重点测：燃料够不够跑完 12 星系一圈、有没有死局）。
- **别抄错的**：No Man's Sky 的 18 quintillion 是反例（总数大到不可数等于没有数）；Everspace 2 已去掉 roguelike 死亡循环（抄初代的，别抄 2 代的）；Starfall 卡片集的归属不要写进对外文案。
- **待核实**：参赛条数口径（7,682 vs 9,029）；STARFALL CARTOGRAPHER 作品页/仓库链接（若找到，补进本文件）；本赏金往届/同类题的冠军截图长什么样（v3 打磨前对照一次）。
