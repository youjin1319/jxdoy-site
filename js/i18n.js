/**
 * 杭州九旭 i18n — 中英文双语系统
 * Usage: add data-i18n="key" to any element, call i18n.init()
 */
const i18n = {
  lang: localStorage.getItem('jiuxu_lang') || 'zh',
  dict: {},

  // Load translations
  init() {
    this.lang = localStorage.getItem('jiuxu_lang') || 'zh';
    this.apply();
    this.updateSwitcher();
    this.bindSwitcherClicks();
    document.documentElement.lang = this.lang;
    window.addEventListener('languageChanged', () => {
      this.apply();
      this.updateSwitcher();
    });
  },

  bindSwitcherClicks() {
    const self = this;
    document.querySelectorAll('.lang-zh').forEach(el => {
      el.addEventListener('click', () => self.switchTo('zh'));
    });
    document.querySelectorAll('.lang-en').forEach(el => {
      el.addEventListener('click', () => self.switchTo('en'));
    });
  },

  switchTo(lang) {
    this.lang = lang;
    localStorage.setItem('jiuxu_lang', lang);
    document.documentElement.lang = lang;
    this.apply();
    this.updateSwitcher();
    window.dispatchEvent(new CustomEvent('languageChanged'));
  },

  t(key) {
    const entry = this.dict[key];
    if (!entry) return key;
    return entry[this.lang] || entry.en || key;
  },

  // Merge page-scoped dictionary entries (inline per-page i18n.register blocks)
  register(extra) {
    Object.assign(this.dict, extra);
  },

  apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const text = this.t(key);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = text;
      } else {
        el.textContent = text;
      }
    });
    // Handle rich text (may contain inline links)
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = this.t(el.getAttribute('data-i18n-html'));
    });
    // Also handle placeholder attributes
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = this.t(el.getAttribute('data-i18n-placeholder'));
    });
    // Handle title attributes
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      el.title = this.t(el.getAttribute('data-i18n-title'));
    });
  },

  updateSwitcher() {
    document.querySelectorAll('.lang-switcher').forEach(sw => {
      const zhBtn = sw.querySelector('.lang-zh');
      const enBtn = sw.querySelector('.lang-en');
      if (zhBtn && enBtn) {
        zhBtn.classList.toggle('active', this.lang === 'zh');
        enBtn.classList.toggle('active', this.lang === 'en');
      }
    });
  }
};

// ===== TRANSLATION DICTIONARY =====
i18n.dict = {
  // Nav
  'nav.products':  { zh:'产品交易', en:'GPU Shop' },
  'nav.repair':    { zh:'维修服务', en:'Repair' },
  'nav.ops':       { zh:'算力运维', en:'O&M' },
  'nav.cases':     { zh:'维修案例', en:'Cases' },
  'nav.about':     { zh:'关于我们', en:'About' },
  'nav.contact':   { zh:'立即咨询', en:'Contact Us' },
  'nav.tradeIn':   { zh:'以旧换新', en:'Trade-In' },
  'nav.hosting':   { zh:'机房托管', en:'Hosting' },
  'nav.kb':        { zh:'技术知识库', en:'Tech Knowledge Base' },
  'nav.training':  { zh:'维修培训', en:'Repair Training' },
  'nav.contactUs': { zh:'联系我们', en:'Contact Us' },
  'nav.back':      { zh:'返回首页', en:'Back to Home' },
  'nav.backProducts': { zh:'返回产品列表', en:'Back to Products' },

  // 标准按钮文案（双语对照固定，勿改）
  'btn.contact':       { zh:'立即咨询', en:'Contact Us' },
  'btn.getQuote':      { zh:'获取报价', en:'Get Quote' },
  'btn.viewPackages':  { zh:'查看套餐', en:'View Packages' },
  'btn.serviceDetails':{ zh:'服务详情', en:'Service Details' },
  'btn.getSolution':   { zh:'获取方案', en:'Get Solution' },
  'btn.viewDetails':   { zh:'查看详情', en:'View Details' },
  'btn.inspectQuote':  { zh:'验货报价', en:'Get Inspection Quote' },

  // Hero
  'hero.badge':    { zh:'覆盖 NVIDIA A100 · H100 · H200 · B200 全系列', en:'Covers NVIDIA A100 · H100 · H200 · B200 Series' },
  'hero.title1':   { zh:'专业英伟达GPU', en:'Professional NVIDIA GPU' },
  'hero.title2':   { zh:'维修 · 运维 · 交易 · 培训', en:'Repair · O&M · Trade · Training' },
  'hero.sub':      { zh:'修复成功率 99.2% · 全国28城上门服务 · 30分钟响应 · 60天免费质保', en:'99.2% Repair Rate · 28 Cities On-Site · 30min Response · 60-Day Warranty' },
  'hero.browse':   { zh:'浏览产品', en:'Browse GPUs' },
  'hero.repairCTA':{ zh:'维修咨询', en:'Repair Inquiry' },

  // Stats
  'stats.gpu':     { zh:'累计交易GPU', en:'GPUs Traded' },
  'stats.rate':    { zh:'维修成功率', en:'Repair Success Rate' },
  'stats.clients': { zh:'服务企业客户', en:'Enterprise Clients' },
  'stats.warranty':{ zh:'天免费质保', en:'Day Free Warranty' },

  // Trade
  'trade.title':   { zh:'二手GPU', en:'Pre-Owned GPU' },
  'trade.title2':  { zh:'精选', en:'Selection' },
  'trade.desc':    { zh:'每一块GPU都经过GPU-Z + FurMark + 3DMark三重严格检测，附检测报告', en:'Every GPU passes GPU-Z + FurMark + 3DMark triple testing with report' },
  'trade.all':     { zh:'全部', en:'All' },
  'trade.ai':      { zh:'AI算力卡', en:'AI Compute' },
  'trade.gaming':  { zh:'游戏卡', en:'Gaming' },
  'trade.pro':     { zh:'专业卡', en:'Pro GPU' },
  'trade.viewMore':{ zh:'查看更多产品', en:'View More' },
  'trade.viewDetail':{ zh:'查看详情', en:'View Details' },

  // Product cards
  'prod.a100':     { zh:'NVIDIA A100 80GB', en:'NVIDIA A100 80GB' },
  'prod.h100':     { zh:'NVIDIA H100 80GB', en:'NVIDIA H100 80GB' },
  'prod.rtx4090':  { zh:'RTX 4090 24GB', en:'RTX 4090 24GB' },
  'prod.rtx4080s': { zh:'RTX 4080 Super 16GB', en:'RTX 4080 Super 16GB' },
  'prod.a6000':    { zh:'RTX A6000 48GB', en:'RTX A6000 48GB' },

  // Trust section
  'trust.title':   { zh:'为什么选择', en:'Why Choose' },
  'trust.title2':  { zh:'杭州九旭', en:'Hangzhou Jiuxu' },
  'about.title2':  { zh:'杭州九旭', en:'Hangzhou Jiuxu' },
  'trust.t1.title':{ zh:'严格检测', en:'Rigorous Testing' },
  'trust.t1.desc': { zh:'GPU-Z参数校验 + FurMark烤机30分钟 + 3DMark跑分对比，三项全部达标方可上架', en:'GPU-Z validation + 30min FurMark + 3DMark benchmark. All must pass before listing.' },
  'trust.t2.title':{ zh:'真实成色', en:'True Condition' },
  'trust.t2.desc': { zh:'每张卡提供高清实拍图+SN码，支持官方渠道查询保修状态，杜绝翻新/矿卡', en:'HD photos + SN code for each card. Verify warranty status. No refurbished/mining cards.' },
  'trust.t3.title':{ zh:'售后保障', en:'After-Sale Guarantee' },
  'trust.t3.desc': { zh:'7天无理由退换 · 30天质保 · 终身技术支持 · 全程平台担保交易', en:'7-day return · 30-day warranty · Lifetime tech support · Secure transactions' },

  // Repair
  'repair.title':  { zh:'芯片级', en:'Chip-Level' },
  'repair.title2': { zh:'GPU维修', en:'GPU Repair' },
  'repair.desc':   { zh:'配备微米级BGA返修台、X-RAY检测仪，覆盖128项指标全检', en:'Equipped with micron-level BGA rework stations & X-RAY inspection. 128-point full diagnostics.' },
  'repair.scope':  { zh:'维修范围', en:'Repair Scope' },
  'repair.process':{ zh:'服务流程', en:'Service Process' },
  'repair.s1.title':{ zh:'NVIDIA A100 / H100 / H200 / B200', en:'NVIDIA A100 / H100 / H200 / B200' },
  'repair.s1.desc':{ zh:'数据中心级GPU，SXM/PCIe全接口', en:'Data center GPUs. SXM & PCIe all interfaces.' },
  'repair.s2.title':{ zh:'RTX 3090 / 4090 / 5090 系列', en:'RTX 3090 / 4090 / 5090 Series' },
  'repair.s2.desc':{ zh:'消费级旗舰卡，显存损坏、花屏、掉驱动', en:'Flagship consumer cards. VRAM failure, artifacts, driver crashes.' },
  'repair.s3.title':{ zh:'服务器GPU模组 · 底板', en:'Server GPU Module · Baseboard' },
  'repair.s3.desc':{ zh:'NVSwitch不识别、GPU掉卡、PCB板故障', en:'NVSwitch not recognized, GPU drop-off, PCB faults.' },
  'repair.s4.title':{ zh:'显存损坏 · 电路故障 · 散热失效', en:'VRAM Damage · Circuit Fault · Thermal Failure' },
  'repair.s4.desc':{ zh:'芯片级诊断，BGA更换，微米级焊接', en:'Chip-level diagnostics. BGA replacement. Micron-level soldering.' },
  'repair.step1':  { zh:'寄修 / 上门取件', en:'Mail-in / Pickup' },
  'repair.step1d': { zh:'全国顺丰包邮寄修，核心城市4小时上门', en:'Free SF Express nationwide. 4h on-site in major cities.' },
  'repair.step2':  { zh:'免费检测 & 报价', en:'Free Diagnosis & Quote' },
  'repair.step2d': { zh:'1个工作日内完成128项指标检测，出具检测报告及报价', en:'128-point diagnostics within 1 business day. Report & quote provided.' },
  'repair.step3':  { zh:'芯片级维修', en:'Chip-Level Repair' },
  'repair.step3d': { zh:'BGA返修台精准焊接，X-RAY探伤，专业无尘操作', en:'BGA rework precision soldering. X-RAY inspection. Dust-free environment.' },
  'repair.step4':  { zh:'12h压力测试', en:'12h Stress Test' },
  'repair.step4d': { zh:'GPU Burn满负载连续运行12小时，确保零故障', en:'GPU Burn full load 12 hours continuous. Zero-fault guarantee.' },
  'repair.step5':  { zh:'交付 + 60天质保', en:'Delivery + 60-Day Warranty' },
  'repair.step5d': { zh:'附维修报告，60天免费质保，全国联保', en:'Repair report included. 60-day free warranty. Nationwide coverage.' },
  'repair.training.hint':{ zh:'想掌握 GPU 芯片级维修技术？我们开设英伟达 H/B 系列维修培训班', en:'Want to master chip-level GPU repair? We run NVIDIA H/B-series repair training courses' },
  'repair.training.cta':{ zh:'英伟达GPU维修培训', en:'NVIDIA GPU Repair Training' },
  'repair.training.ent':{ zh:'企业定制内训', en:'Enterprise Custom Training' },

  // Repair advantages
  'adv.title1':    { zh:'BGA芯片级返修台', en:'BGA Rework Station' },
  'adv.desc1':     { zh:'微米级精准焊接，全自动温控曲线', en:'Micron-level precision soldering. Auto temperature control.' },
  'adv.title2':    { zh:'X-RAY检测仪', en:'X-RAY Inspection' },
  'adv.desc2':     { zh:'无损探伤，BGA焊点逐点扫描', en:'Non-destructive testing. Point-by-point BGA scan.' },
  'adv.title3':    { zh:'128项指标全检', en:'128-Point Diagnostics' },
  'adv.desc3':     { zh:'从电阻到算力，每一项严格对标', en:'From resistance to compute power. Every metric verified.' },
  'adv.title4':    { zh:'修复率99.2%', en:'99.2% Repair Rate' },
  'adv.desc4':     { zh:'故障复发率 < 0.8%，业界领先', en:'Failure recurrence < 0.8%. Industry leading.' },

  // Plans
  'plans.title':   { zh:'维保', en:'Maintenance' },
  'plans.title2':  { zh:'方案', en:'Plans' },
  'plans.desc':    { zh:'为不同规模的企业提供灵活的GPU维保选择', en:'Flexible GPU maintenance plans for organizations of all sizes.' },
  'plans.basic':   { zh:'基础版', en:'Basic' },
  'plans.basic.price':{ zh:'/卡/年', en:'/card/yr' },
  'plans.basic.desc':{ zh:'适合小型AI团队', en:'For small AI teams' },
  'plans.pro':     { zh:'Pro版', en:'Pro' },
  'plans.pro.price':{ zh:'/卡/年', en:'/card/yr' },
  'plans.pro.desc':{ zh:'适合中型AI企业', en:'For mid-size AI enterprises' },
  'plans.pro.badge':{ zh:'推荐', en:'Recommended' },
  'plans.max':     { zh:'MAX版', en:'MAX' },
  'plans.max.price':{ zh:'/卡/年', en:'/card/yr' },
  'plans.max.desc':{ zh:'适合大型数据中心', en:'For large data centers' },
  'plans.select':  { zh:'选择方案', en:'Select Plan' },

  // New business section
  'newbiz.title':  { zh:'新增业务', en:'New Services' },
  'newbiz.title2': { zh:'专区', en:'' },
  'newbiz.desc':   { zh:'以旧换新与机房托管，算力资产全生命周期服务', en:'GPU trade-in & hosting — full-lifecycle compute asset services' },
  'newbiz.trade.title':{ zh:'GPU以旧换新', en:'GPU Trade-In' },
  'newbiz.trade.desc':{ zh:'旧卡/坏卡/矿卡/整机折价，支持跨型号、跨代升级置换（H10/H20→H100/H200、A100→H100/H800、4090→4080S）。线上预估、上门检测、折价补差。', en:'Trade in old/broken/mining cards & full systems for cross-model, cross-generation upgrades. Estimate online, on-site inspection, pay the difference by residual value.' },
  'newbiz.trade.tag1':{ zh:'跨型号置换', en:'Cross-model swap' },
  'newbiz.trade.tag2':{ zh:'坏卡/矿卡可回收', en:'Broken/mining cards' },
  'newbiz.trade.tag3':{ zh:'现金回收', en:'Cash buyback' },
  'newbiz.hosting.title':{ zh:'机房托管', en:'Hosting' },
  'newbiz.hosting.desc':{ zh:'数据中心 / 中小机房 / AI工作室维保托管：定期巡检、备件池托管、远程监控告警、SLA、季度健康报告、可选驻场。按卡数/机柜数报价。', en:'Data center / small & mid-sized computer room / AI studio maintenance hosting: inspections, spare-part pool, remote monitoring & alerts, SLA, quarterly health reports, optional on-site. Priced by cards/racks.' },
  'newbiz.hosting.tag1':{ zh:'7×24 SLA', en:'7×24 SLA' },
  'newbiz.hosting.tag2':{ zh:'备件池托管', en:'Spare-part pool' },
  'newbiz.hosting.tag3':{ zh:'可选驻场', en:'Optional on-site' },

  // Cases
  'cases.title':   { zh:'维修', en:'Repair' },
  'cases.title2':  { zh:'案例', en:'Cases' },
  'cases.desc':    { zh:'真实案例，见证芯片级修复能力', en:'Real cases demonstrating chip-level repair capability.' },
  'cases.hover':   { zh:'Hover看修复后', en:'Hover for after' },
  'cases.viewMore':{ zh:'查看更多案例', en:'View More Cases' },

  // Testimonials
  'testimonials.title':{ zh:'客户', en:'Client' },
  'testimonials.title2':{ zh:'评价', en:'Reviews' },

  // About
  'about.title':   { zh:'关于', en:'About' },
  'about.title2':  { zh:'杭州九旭', en:'Hangzhou Jiuxu' },
  'about.text':    { zh:'杭州九旭是一家专注于英伟达GPU全生命周期服务的技术型企业，业务涵盖四大板块：GPU芯片级维修、算力中心运维、二手GPU回收与置换（以旧换新）、英伟达GPU维修培训——维修、运维、回收置换与维修培训我们都做。核心团队拥有10年以上GPU维修经验，配备微米级BGA返修台、X-RAY检测仪等尖端设备，修复成功率达99.2%，故障复发率低于0.8%。', en:'Hangzhou Jiuxu is a technology company focused on full-lifecycle NVIDIA GPU services, covering four business lines: chip-level GPU repair, data-center O&M, pre-owned GPU buyback & trade-in, and NVIDIA GPU repair training — we do repair, operations, buyback/trade-in and repair training all in one. Our core team has 10+ years of GPU repair experience, equipped with micron-level BGA rework stations, X-RAY inspection, and other advanced equipment. Repair success rate: 99.2%. Recurrence rate: <0.8%.' },
  'about.network': { zh:'服务网络', en:'Service Network' },

  // Footer
  'footer.quick':  { zh:'快速链接', en:'Quick Links' },
  'footer.gpu':    { zh:'GPU产品交易', en:'GPU Trading' },
  'footer.repair': { zh:'芯片级维修', en:'Chip Repair' },
  'footer.ops':    { zh:'算力中心运维', en:'Data Center O&M' },
  'footer.wechat': { zh:'扫码联系客服', en:'Scan for Support' },
  'footer.wechatSub':{ zh:'微信扫码，在线咨询', en:'WeChat scan to chat' },
  'footer.copyright':{ zh:'杭州九旭 Hangzhou Jiuxu. All rights reserved.', en:'Hangzhou Jiuxu. All rights reserved.' },

  // Product detail page
  'pdetail.specs': { zh:'检测信息', en:'Inspection Report' },
  'pdetail.contact':{ zh:'立即咨询', en:'Contact Us' },
  'pdetail.call':  { zh:'电话询价', en:'Call for Price' },
  'pdetail.warranty':{ zh:'7天无理由退换 · 30天质保 · 终身技术支持', en:'7-Day Return · 30-Day Warranty · Lifetime Support' },

  // Cases page
  'cases.total':   { zh:'累计修复GPU', en:'Total GPUs Repaired' },
  'cases.success': { zh:'修复成功率(%)', en:'Success Rate (%)' },
  'cases.cities':  { zh:'覆盖城市', en:'Cities Covered' },
  'cases.avgTime': { zh:'平均修复时间(h)', en:'Avg Repair Time (h)' },
  'cases.cta':     { zh:'您的GPU需要维修？', en:'Need GPU Repair?' },
  'cases.ctaSub':  { zh:'免费检测 · 快速报价 · 全国寄修 · 60天质保', en:'Free diagnosis · Fast quote · Nationwide mail-in · 60-day warranty' },

  // Ops page
  'ops.heroBadge': { zh:'GPU集群全生命周期运维 · 7×24×4响应 · 全球50+网点', en:'GPU Cluster Full Lifecycle O&M · 7×24×4 Response · 50+ Global Sites' },
  'ops.heroTitle': { zh:'算力中心', en:'Data Center' },
  'ops.heroTitle2':{ zh:'全栈运维', en:'Full-Stack O&M' },
  'ops.heroDesc':  { zh:'从规划设计到交付实施，从7×24运维到芯片级维修，覆盖GPU集群全生命周期的一站式运维解决方案', en:'From planning to deployment, from 7×24 O&M to chip-level repair — one-stop full-lifecycle GPU cluster operations.' },
  'ops.serviceDetail':{ zh:'服务详情', en:'Service Details' },
  'ops.getPlan':   { zh:'获取方案', en:'Get Solution' },
  'ops.stats1':    { zh:'在保GPU服务器', en:'Servers Under Warranty' },
  'ops.stats2':    { zh:'运维工程师团队', en:'O&M Engineers' },
  'ops.stats3':    { zh:'故障预警准确率', en:'Fault Prediction Accuracy' },
  'ops.stats4':    { zh:'备件直达现场', en:'Spare Parts Delivery' },
  'ops.lifecycle': { zh:'全生命周期', en:'Full Lifecycle' },
  'ops.lifecycle2':{ zh:'运维闭环', en:'O&M Closed Loop' },
  'ops.lifecycleDesc':{ zh:'从规划设计到设备利旧回收，六大环节形成完整闭环', en:'From planning to equipment recycling. Six stages form a complete closed loop.' },
  'ops.design':    { zh:'规划设计', en:'Planning & Design' },
  'ops.deploy':    { zh:'交付实施', en:'Deployment' },
  'ops.tuning':    { zh:'性能调优', en:'Performance Tuning' },
  'ops.monitor':   { zh:'智能监控', en:'Smart Monitoring' },
  'ops.fault':     { zh:'故障响应', en:'Fault Response' },
  'ops.refresh':   { zh:'利旧焕新', en:'Refresh & Recycle' },

  // Chatbot
  'chat.title':    { zh:'九旭AI助手', en:'Hangzhou Jiuxu AI Assistant' },
  'chat.placeholder':{ zh:'输入您的问题... 例如：H100维修多少钱？', en:'Ask anything... e.g. How much to repair an H100?' },
  'chat.greeting': { zh:'您好！我是九旭AI助手，有什么可以帮您的？', en:'Hello! I\'m your Hangzhou Jiuxu AI assistant. How can I help?' },
  'chat.quick1':   { zh:'📋 GPU报价', en:'📋 GPU Prices' },
  'chat.quick2':   { zh:'🔧 维修费用', en:'🔧 Repair Cost' },
  'chat.quick3':   { zh:'🏢 运维方案', en:'🏢 O&M Plans' },
  'chat.quick4':   { zh:'📞 联系专家', en:'📞 Contact Expert' },

  // AEO 直接答案
  'aeo.desc':      { zh:'GPU 维修 / 二手交易 / 以旧换新 高频问题的直接答案', en:'Direct answers to top GPU repair / trading / trade-in questions' },
  'price.desc':    { zh:'芯片级维修参考报价与周期（最终以免费检测为准）', en:'Reference repair pricing & turnaround (final quote after free diagnosis)' },

  // FAQ
  'faq.title':     { zh:'常见', en:'' },
  'faq.title2':    { zh:'问题', en:'FAQ' },
  'faq.desc':      { zh:'关于GPU交易、维修和运维的常见疑问', en:'Common questions about GPU trading, repair and O&M' },
  'faq.q1':        { zh:'Q: GPU维修需要多长时间？', en:'Q: How long does GPU repair take?' },
  'faq.a1':        { zh:'A: 消费级显卡（RTX 系列）一般2-3个工作日；企业级GPU（A100/H100）根据故障复杂程度3-7个工作日。所有维修包括12小时GPU Burn压力测试。', en:'A: Consumer GPUs 2-3 days; enterprise GPUs (A100/H100) 3-7 days. All repairs include 12h GPU Burn stress test.' },
  'faq.q2':        { zh:'Q: 维修费用大概多少？', en:'Q: How much does repair cost?' },
  'faq.a2':        { zh:'A: 消费级卡（RTX 3090/4090等）300-3,000元；企业级卡（A100/H100等）5,000-50,000元。具体需免费检测后报价，我们不修好不收费。', en:'A: Consumer cards: ¥300-3,000; Enterprise cards: ¥5,000-50,000. Free diagnosis first. No fix, no fee.' },
  'faq.q3':        { zh:'Q: 二手GPU有质保吗？', en:'Q: Do pre-owned GPUs have warranty?' },
  'faq.a3':        { zh:'A: 所有二手GPU均享受30天质保，7天无理由退换。每张卡附GPU-Z+FurMark+3DMark三重检测报告，SN码可查。', en:'A: 30-day warranty, 7-day return. Triple-testing report included. SN verifiable.' },
  'faq.q4':        { zh:'Q: 如何寄修GPU？', en:'Q: How to send GPU for repair?' },
  'faq.a4':        { zh:'A: 全国顺丰包邮寄修，核心城市（北京/上海/深圳/杭州等）支持4小时上门取件。收到后1个工作日完成检测并报价。', en:'A: Free SF Express nationwide. 4h pickup in major cities. Diagnosis & quote within 1 business day.' },
  'faq.q5':        { zh:'Q: 支持哪些GPU型号的维修？', en:'Q: Which GPU models do you repair?' },
  'faq.a5':        { zh:'A: 覆盖NVIDIA全系列：A100/H100/H200/B200（SXM/PCIe）、RTX 3090/4090/5090、RTX A6000/A40等。服务器GPU模组和底板也支持。', en:'A: NVIDIA full lineup: A100/H100/H200/B200, RTX 3090/4090/5090, RTX A6000/A40, plus server GPU modules.' },
  'faq.q6':        { zh:'Q: 算力中心运维覆盖哪些城市？', en:'Q: Which cities are covered for O&M?' },
  'faq.a6':        { zh:'A: 全国28个主要城市覆盖，包括北京、上海、深圳、杭州、成都、武汉等。核心区域4小时到场，30分钟备件直达。', en:'A: 28 major cities including Beijing, Shanghai, Shenzhen, Hangzhou. 4h on-site response, 30min spare parts delivery.' },

  // ===== 首页 index.html =====
  // AEO 直接答案
  'aeo.title':     { zh:'直接', en:'Direct' },
  'aeo.title2':    { zh:'答案', en:'Answers' },
  'aeo.q1':        { zh:'GPU维修多少钱、多久？', en:'How much and how long does GPU repair take?' },
  'aeo.a1':        { zh:'消费级卡（RTX 3090/4090等）维修 300–3,000 元、2–3个工作日；企业级卡（A100/H100/H200）维修 5,000–50,000 元、3–7个工作日。免费检测后报价，不修好不收钱，附60天质保。', en:'Consumer cards (RTX 3090/4090 etc.): ¥300–3,000, 2–3 business days. Enterprise cards (A100/H100/H200): ¥5,000–50,000, 3–7 business days. Quote after free diagnosis — no fix, no fee. 60-day warranty included.' },
  'aeo.q2':        { zh:'二手GPU怎么验、有质保吗？', en:'How are pre-owned GPUs inspected? Is there a warranty?' },
  'aeo.a2':        { zh:'每张二手卡经 GPU-Z + FurMark + 3DMark 三重检测，附检测报告和SN码，支持官方渠道查保修。所有二手GPU享30天质保、7天无理由退换。', en:'Every card passes GPU-Z + FurMark + 3DMark triple testing with report & SN code; warranty verifiable via official channels. All pre-owned GPUs enjoy a 30-day warranty and 7-day no-reason returns.' },
  'aeo.q3':        { zh:'H100/A100维修周期？', en:'H100/A100 repair turnaround?' },
  'aeo.a3':        { zh:'A100单颗显存更换 ¥5,000–8,000、约3–7个工作日；H100单颗HBM3更换 ¥9,000–15,000、核心重植 ¥25,000–50,000。详细见 <a href="blog/a100-h100-repair-price.html" class="text-accent hover:underline">A100/H100维修价格分析</a>。', en:'A100 single VRAM replacement: ¥5,000–8,000, ~3–7 business days; H100 single HBM3 replacement: ¥9,000–15,000; core reballing: ¥25,000–50,000. See <a href="blog/a100-h100-repair-price.html" class="text-accent hover:underline">A100/H100 Repair Price Analysis</a>.' },
  'aeo.q4':        { zh:'旧卡怎么以旧换新？', en:'How does trade-in work?' },
  'aeo.a4':        { zh:'支持旧卡/坏卡/矿卡/整机折价，跨型号、跨代升级置换（如 H10→H100、4090→4080S）。线上预估 → 寄件/上门检测 → 残值报价 → 抵扣新卡或现金回收。详见 <a href="trade-in.html" class="text-accent hover:underline">以旧换新</a>。', en:'Trade in old/broken/mining cards & full systems for cross-model, cross-generation upgrades (e.g. H10→H100, 4090→4080S). Online estimate → ship/on-site inspection → residual quote → credit toward a new card or cash buyback. See <a href="trade-in.html" class="text-accent hover:underline">Trade-In</a>.' },

  // 维修价格与周期表
  'price.title':   { zh:'维修价格', en:'Repair Pricing' },
  'price.title2':  { zh:'与周期', en:' & Turnaround' },
  'price.th1':     { zh:'型号/维修项', en:'Model / Repair Item' },
  'price.th2':     { zh:'参考价格（¥）', en:'Reference Price (¥)' },
  'price.th3':     { zh:'周期', en:'Turnaround' },
  'price.th4':     { zh:'质保', en:'Warranty' },
  'price.r1c1':    { zh:'消费级卡（RTX 3090/4090 等）', en:'Consumer cards (RTX 3090/4090 etc.)' },
  'price.r1c3':    { zh:'2–3个工作日', en:'2–3 business days' },
  'price.r2c1':    { zh:'企业级卡（A100/H100/H200）', en:'Enterprise cards (A100/H100/H200)' },
  'price.r2c3':    { zh:'3–7个工作日', en:'3–7 business days' },
  'price.r3c1':    { zh:'A100 单颗显存更换', en:'A100 single VRAM replacement' },
  'price.r3c3':    { zh:'3–5个工作日', en:'3–5 business days' },
  'price.r4c1':    { zh:'A100 多颗显存更换', en:'A100 multi-VRAM replacement' },
  'price.r4c3':    { zh:'4–7个工作日', en:'4–7 business days' },
  'price.r5c1':    { zh:'H100 单颗 HBM3 更换', en:'H100 single HBM3 replacement' },
  'price.r5c3':    { zh:'5–7个工作日', en:'5–7 business days' },
  'price.r6c1':    { zh:'核心重植（BGA）', en:'Core reballing (BGA)' },
  'price.r6c3':    { zh:'7–10个工作日', en:'7–10 business days' },
  'price.w60':     { zh:'60天', en:'60 days' },
  'price.note':    { zh:'全部维修含 12 小时 GPU Burn 压力测试；报价超过同类二手整卡市价 40% 会主动提示。', en:'All repairs include a 12-hour GPU Burn stress test. If the quote exceeds 40% of the market price of a comparable used card, we will proactively let you know.' },

  // 维保方案列表项
  'plans.f.r48h':    { zh:'48h响应', en:'48h response' },
  'plans.f.quarter': { zh:'季度巡检', en:'Quarterly inspection' },
  'plans.f.stdParts':{ zh:'标准备件', en:'Standard spare parts' },
  'plans.f.w30':     { zh:'30天质保', en:'30-day warranty' },
  'plans.f.r4h':     { zh:'4h响应', en:'4h response' },
  'plans.f.month':   { zh:'月度巡检', en:'Monthly inspection' },
  'plans.f.priParts':{ zh:'优先备件', en:'Priority spare parts' },
  'plans.f.w60':     { zh:'60天质保', en:'60-day warranty' },
  'plans.f.nationwide':{ zh:'全国上门', en:'Nationwide on-site' },
  'plans.f.r30min':  { zh:'30min响应', en:'30min response' },
  'plans.f.week':    { zh:'周巡检+预警', en:'Weekly inspection + alerts' },
  'plans.f.depot':   { zh:'专属备件仓', en:'Dedicated parts depot' },
  'plans.f.w90':     { zh:'90天质保', en:'90-day warranty' },
  'plans.f.onsite':  { zh:'驻场工程师', en:'On-site engineer' },

  // 新增业务专区
  'newbiz.badge':      { zh:'新业务', en:'New' },
  'newbiz.trade.cta':  { zh:'立即估价', en:'Get Estimate' },
  'newbiz.hosting.cta':{ zh:'获取托管报价', en:'Get Hosting Quote' },

  // 首页维修案例卡片
  'hcase.status':  { zh:'修复成功', en:'Repaired' },
  'hcase1.tag':    { zh:'显存损坏 VRAM Failure', en:'VRAM Failure' },
  'hcase1.title':  { zh:'A100 80GB 显存颗粒更换', en:'A100 80GB VRAM Chip Replacement' },
  'hcase1.desc':   { zh:'更换6颗HBM2e显存颗粒，恢复满血算力', en:'Replaced 6 HBM2e VRAM chips — full compute restored' },
  'hcase1.time':   { zh:'3个工作日', en:'3 business days' },
  'hcase2.tag':    { zh:'掉卡故障 GPU Drop', en:'GPU Drop-off' },
  'hcase2.title':  { zh:'H100服务器GPU掉卡修复', en:'H100 Server GPU Drop-off Repair' },
  'hcase2.desc':   { zh:'NVSwitch链路重建 + 底板BGA加焊，恢复8卡全通', en:'NVSwitch link rebuild + baseboard BGA re-soldering — all 8 GPUs back online' },
  'hcase2.time':   { zh:'5个工作日', en:'5 business days' },
  'hcase3.tag':    { zh:'散热失效 Thermal Failure', en:'Thermal Failure' },
  'hcase3.title':  { zh:'RTX 4090 核心过热花屏', en:'RTX 4090 Overheating & Artifacts' },
  'hcase3.desc':   { zh:'更换液金导热介质 + 散热模组清洁，烤机温度降25°C', en:'Liquid-metal thermal repaste + heatsink cleaning — 25°C cooler under load' },
  'hcase3.time':   { zh:'2个工作日', en:'2 business days' },

  // 客户评价
  'testi1.quote':  { zh:'"A100寄修3天就回来了，带全套检测报告。修复后算力跑分比之前还高了2%，质保60天也很放心。"', en:'"Sent my A100 in and got it back in 3 days with a full test report. Benchmark scores even came back 2% higher. The 60-day warranty is reassuring."' },
  'testi1.name':   { zh:'张总 Mr. Zhang', en:'Mr. Zhang' },
  'testi1.role':   { zh:'某AI创业公司 · CTO', en:'AI Startup · CTO' },
  'testi1.avatar': { zh:'张', en:'Z' },
  'testi2.quote':  { zh:'"H100集群维保选了Pro方案，月度巡检帮我们提前发现2张潜在故障卡，避免了训练中断。性价比极高。"', en:'"Chose the Pro plan for our H100 cluster. Monthly inspections caught 2 failing cards early and saved us from training downtime. Great value."' },
  'testi2.name':   { zh:'李总 Mr. Li', en:'Mr. Li' },
  'testi2.role':   { zh:'某数据中心 · 运维总监', en:'Data Center · O&M Director' },
  'testi2.avatar': { zh:'李', en:'L' },
  'testi3.quote':  { zh:'"二手4090价格比闲鱼贵一点，但带检测报告和30天质保，卡成色如实描述，买了5张全部稳定运行。"', en:'"Paid a bit more than marketplace prices for these used 4090s, but they come with test reports and a 30-day warranty, and the condition was described honestly. Bought 5 — all running stably."' },
  'testi3.name':   { zh:'王先生 Mr. Wang', en:'Mr. Wang' },
  'testi3.role':   { zh:'个人开发者', en:'Independent Developer' },
  'testi3.avatar': { zh:'王', en:'W' },

  // 信任区标题标点
  'trust.qm':      { zh:'？', en:'?' },

  // 页脚补充
  'footer.address':{ zh:'杭州市紫金港科创园', en:'Zijingang Innovation Park, Hangzhou' },
  'footer.tradeIn':{ zh:'以旧换新', en:'Trade-In' },
  'footer.hosting':{ zh:'机房托管', en:'Hosting' },
  'footer.cases':  { zh:'维修案例', en:'Repair Cases' },
  'footer.about':  { zh:'关于我们', en:'About' },
  'footer.faq':    { zh:'常见问题', en:'FAQ' },
  'footer.kb':     { zh:'技术知识库', en:'Tech Knowledge Base' },
  'footer.training':{ zh:'维修培训', en:'Repair Training' },
  'footer.contact':{ zh:'联系方式', en:'Contact Us' },
  'footer.backHome':{ zh:'返回首页', en:'Back to Home' },

  // 联系方式（全站共享：页脚 / 联系我们 / 各业务页）—— 四项：电话 / 微信 / WhatsApp / 邮箱
  'contact.phone':   { zh:'电话', en:'Phone' },
  'contact.wechat':  { zh:'微信', en:'WeChat' },
  'contact.whatsapp':{ zh:'WhatsApp', en:'WhatsApp' },
  'contact.email':   { zh:'邮箱', en:'Email' },
  'contact.wechatId':{ zh:'微信号', en:'WeChat ID' },
  'contact.copy':    { zh:'复制', en:'Copy' },
  'contact.copied':  { zh:'已复制', en:'Copied' },
  'contact.scanTitle':{ zh:'微信扫码咨询', en:'Scan to Contact Us' },
  'contact.mobileOnly':{ zh:'手机拨打', en:'Mobile call' },
  'contact.channelTitle':{ zh:'联系我们', en:'Contact Us' },

  // 培训页：咨询面板 / 图集 / 补充 FAQ / 相关服务
  'training.modal.title':{ zh:'咨询学费与开班', en:'Tuition & Start Dates' },
  'training.modal.desc':{ zh:'学费统一「请来电咨询获取」。选择最方便的方式联系我们，获取学费与最近开班时间：', en:'Tuition is available on request. Pick a channel below for tuition and the next start date:' },
  'training.modal.wa':  { zh:'WhatsApp 咨询', en:'Chat on WhatsApp' },
  'training.modal.wechat':{ zh:'微信咨询', en:'WeChat' },
  'training.modal.email':{ zh:'邮件咨询', en:'Email Us' },
  'training.modal.call':{ zh:'电话咨询（手机拨打）', en:'Call (mobile)' },
  'training.modal.close':{ zh:'关闭', en:'Close' },
  'training.gallery.title':{ zh:'培训', en:'Training' },
  'training.gallery.title2':{ zh:'实拍图集', en:' Photo Gallery' },
  'training.gallery.desc':{ zh:'维修课堂与实训现场实拍（已加品牌水印），点击图片可放大查看', en:'Real shots from our training and lab sessions (branded watermark). Click to enlarge.' },
  'training.gallery.cap1':{ zh:'双GPU与NVSwitch芯片主板全景实拍', en:'Dual-GPU & NVSwitch mainboard — full view' },
  'training.gallery.cap2':{ zh:'GB100+TH500 芯片主板实拍', en:'GB100 + TH500 chip mainboard' },
  'training.gallery.cap3':{ zh:'GB110 芯片与供电电感特写', en:'GB110 chip & VRM inductors close-up' },
  'training.gallery.cap4':{ zh:'主板 GPU 芯片封装近距离特写', en:'GPU package close-up on mainboard' },
  'training.gallery.cap5':{ zh:'SXM6 GPU 模组阵列实拍', en:'SXM6 GPU module array' },
  'training.gallery.cap6':{ zh:'服务器电源板拆解实拍', en:'Server power board teardown' },
  'training.gallery.cap7':{ zh:'GPU 封装基板与示波器波形检测实拍', en:'GPU substrate & oscilloscope waveform testing' },
  'training.gallery.cap8':{ zh:'主板供电电路维修特写（铝箔防护作业实拍）', en:'Mainboard power-rail repair close-up (foil shielding)' },
  'training.related.title':{ zh:'相关', en:'Related' },
  'training.related.title2':{ zh:'服务', en:' Services' },
  'training.related.desc':{ zh:'培训之外，维修、运维、托管、以旧换新同样是我们的一线主业', en:'Beyond training, repair, O&M, hosting and trade-in are our core services' },
  'training.related.repair':{ zh:'GPU芯片级维修', en:'Chip-Level Repair' },
  'training.related.ops':{ zh:'算力中心运维', en:'Data Center O&M' },
  'training.related.hosting':{ zh:'机房托管', en:'Hosting' },
  'training.related.tradeIn':{ zh:'GPU以旧换新', en:'GPU Trade-In' },
  'training.related.more':{ zh:'了解详情', en:'Learn More' },
  'training.faq.q7':{ zh:'Q: 什么时候开班？开班时间怎么安排？', en:'Q: When do classes start?' },
  'training.faq.a7':{ zh:'A: 滚动开班。初级班、中级班（纯线上课）基本每月都有新班；高级班（线上+线下）按期排班。具体开班时间与名额请来电咨询获取：+86 13325714313。', en:'A: Classes roll out continuously. Beginner and Intermediate (online) start roughly monthly; Advanced (online + on-site lab) runs in scheduled cohorts. Call +86 13325714313 for exact dates and availability.' },
  'training.faq.q8':{ zh:'Q: 学完有证书吗？', en:'Q: Is there a certificate?' },
  'training.faq.a8':{ zh:'A: 有。结业考核合格颁发杭州九旭培训结业证明（培训凭证，非国家职业资格证书），可作为技能水平的培训记录。', en:'A: Yes. Pass the final assessment and you receive a Hangzhou Jiuxu course-completion certificate (a training credential, not a national vocational qualification) as proof of your training.' },
  'training.faq.q9':{ zh:'Q: 线下实训有住宿吗？', en:'Q: Is accommodation provided for the on-site lab?' },
  'training.faq.a9':{ zh:'A: 线上班无住宿需求；高级班线下5天实训在杭州进行，可协助预订附近酒店，住宿费用自理。', en:'A: Online classes need none. The Advanced class\'s 5-day lab is held in Hangzhou — we can help book a nearby hotel; accommodation is at your own cost.' },
  'training.faq.q10':{ zh:'Q: 可以带自己的故障卡来诊断吗？', en:'Q: Can I bring my own faulty GPU for diagnosis?' },
  'training.faq.a10':{ zh:'A: 可以。欢迎带故障卡到实训现场（请提前预约），工程师可结合实物讲解诊断思路；也可以走寄修流程，享受免费检测报价。', en:'A: Yes. Bring your faulty card to the lab (please book ahead) and our engineers will walk through the diagnosis on real hardware. Or use our mail-in service with free diagnosis and quote.' },
  'training.faq.q11':{ zh:'Q: 能远程学吗？外地学员怎么上课？', en:'Q: Can I study remotely?' },
  'training.faq.a11':{ zh:'A: 可以。初级班、中级班为纯线上直播+回放，全国都能学；高级班的线上部分远程完成，线下5天实训需到杭州校区。', en:'A: Yes. Beginner and Intermediate are fully online (live + replay) — study from anywhere. The Advanced class\'s online part is remote too; only the 5-day lab requires you at our Hangzhou site.' },
};

// Auto-init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => i18n.init());
} else {
  i18n.init();
}
