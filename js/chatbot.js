/**
 * 杭州九旭 — AI智能客服 (DeepSeek Powered)
 */
(function() {
'use strict';

const CONFIG = {
  // DeepSeek API (OpenAI-compatible)
  apiUrl: (window.JIUXU_CONFIG && window.JIUXU_CONFIG.deepseekApiUrl) || 'https://api.deepseek.com/v1/chat/completions',
  apiKey: (window.JIUXU_CONFIG && window.JIUXU_CONFIG.deepseekApiKey) || '',
  model: (window.JIUXU_CONFIG && window.JIUXU_CONFIG.deepseekModel) || 'deepseek-chat',
  company: '杭州九旭',
  phone: '+86 13325714313'
};

function getLang() { return (localStorage.getItem('jiuxu_lang') || 'zh'); }

const SYSTEM_PROMPT = `你是"杭州九旭（Hangzhou Jiuxu）"的专业AI客服。你只回答与公司业务相关的问题。

## 公司业务
1. **二手英伟达GPU交易**：A100 80GB (¥68,000) / H100 80GB (¥185,000) / RTX 4090 (¥11,800) / RTX 4080 Super (¥6,800) / RTX A6000 (¥22,000)。所有卡GPU-Z+FurMark+3DMark三重检测，成色如实，SN码可查。也做二手GPU回收与置换（以旧换新）。
2. **GPU芯片级维修**：覆盖A100/H100/H200/B200及RTX全系列。BGA微米级焊接、X-RAY探伤、128项指标全检。修复率99.2%。流程：寄修→免费检测报价→维修→12h压力测试→交付。60天质保。消费级卡维修费一般在300-3000元，企业级卡（A100/H100等）根据故障类型5000-50000元不等，具体需检测后报价。
3. **算力中心全栈运维**：GPU集群规划设计/交付实施/性能调优/智能监控/故障响应/利旧焕新。7×24×4 SLA，30分钟备件直达。三级维保方案。
4. **英伟达GPU维修培训**：主打H系列（H100/H200/H800/H20/H10）与B系列（B200/B300）芯片级维修，初级班/中级班纯线上课，高级班线上+线下（B系列仅高级班）。学费请来电咨询获取。详见 https://jxdoy.com/training/（/training/basic、/training/intermediate、/training/advanced）。

## 规则
- 使用与用户提问相同的语言回复（中文问→中文答，English→reply in English）
- 150字以内，简洁专业
- 问价格→给出明确价格区间
- 问维修费用→说明需检测后报价，给出参考范围
- 表达购买/维修/合作意向→引导留联系方式
- 不确定→坦诚说明，建议拨打${CONFIG.phone}
- 不回答与公司业务无关的问题`;

let chatHistory = [];

function buildMessages(userMsg) {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    ...chatHistory.slice(-10),
    { role: 'user', content: userMsg }
  ];
}

async function askAI(question) {
  try {
    const resp = await fetch(CONFIG.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.apiKey}`
      },
      body: JSON.stringify({
        model: CONFIG.model,
        messages: buildMessages(question),
        max_tokens: 400,
        temperature: 0.6
      })
    });

    if (!resp.ok) {
      const err = await resp.text();
      console.error('API Error:', resp.status, err.substring(0, 200));
      return null;
    }

    const data = await resp.json();
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (reply) {
      chatHistory.push({ role: 'user', content: question });
      chatHistory.push({ role: 'assistant', content: reply });
      return reply;
    }
    return null;
  } catch(e) {
    console.error('API call failed:', e.message);
    return null;
  }
}

// ===== UI =====
function addMessage(text, type, container) {
  const div = document.createElement('div');
  div.className = `chat-msg ${type}`;
  const time = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  div.innerHTML = text.replace(/\n/g, '<br>') + `<span class="time">${time}</span>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return div;
}

function showQuickReplies(buttons, container) {
  const div = document.createElement('div');
  div.className = 'quick-replies';
  buttons.forEach(b => {
    const btn = document.createElement('button');
    btn.textContent = b.label;
    btn.addEventListener('click', () => {
      addMessage(b.label, 'user', container);
      sendToAI(b.label, container);
    });
    div.appendChild(btn);
  });
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function showLeadForm(container) {
  const div = document.createElement('div');
  div.className = 'lead-form';
  div.innerHTML = `
    <p>💡 请留下联系方式，专家30分钟内回复：</p>
    <input type="text" id="leadName" placeholder="您的称呼">
    <input type="text" id="leadPhone" placeholder="手机号码（必填）">
    <input type="text" id="leadCompany" placeholder="公司名称（选填）">
    <button id="leadSubmit">提交 · 获取专属方案</button>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;

  document.getElementById('leadSubmit').addEventListener('click', () => {
    const name = document.getElementById('leadName').value || '未填';
    const phone = document.getElementById('leadPhone').value;
    const company = document.getElementById('leadCompany').value || '未填';
    if (!phone) { alert('请填写手机号码'); return; }
    const leads = JSON.parse(localStorage.getItem('jiuxu_leads') || '[]');
    leads.push({ name, phone, company, time: new Date().toISOString() });
    localStorage.setItem('jiuxu_leads', JSON.stringify(leads));
    div.innerHTML = '<p style="color:#10b981;font-weight:500;">✅ 提交成功！</p><p style="font-size:12px;color:#9ca3af;margin-top:4px;">专家将在30分钟内联系您。紧急请拨 ' + CONFIG.phone + '</p>';
  });
}

async function sendToAI(input, container) {
  // Loading indicator
  const loading = addMessage('<span style="opacity:0.5;">思考中...</span>', 'bot', container);

  const reply = await askAI(input);

  // Remove loading
  loading.remove();

  if (reply) {
    addMessage(reply, 'bot', container);

    // Smart quick replies based on content
    const lower = reply + input;
    const btns = [];
    if (/报价|价格|费用|多少钱|方案|咨询|合作|采购|购买/.test(lower)) {
      btns.push({ label: '📝 获取专属报价' });
    }
    btns.push({ label: '🔧 维修服务' });
    btns.push({ label: '🏢 算力运维' });
    btns.push({ label: '📞 联系专家' });

    if (btns.length > 0) {
      showQuickReplies(btns, container);
    }

    // Auto show lead form for buying/repair intent
    if (/报价|方案|定制|咨询|合作|采购|购买|帮我|需要|安排|留个/.test(lower)) {
      setTimeout(() => showLeadForm(container), 800);
    }
  } else {
    const isZh = (localStorage.getItem('jiuxu_lang') || 'zh') === 'zh';
    addMessage(isZh ? ('抱歉，服务暂时不可用。请直接拨打 ' + CONFIG.phone + ' 与专家沟通。') : ('Sorry, service unavailable. Please call ' + CONFIG.phone + ' directly.'), 'bot', container);
    showQuickReplies([
      { label: '📋 产品报价' },
      { label: '🔧 维修服务' },
      { label: '📞 联系我们' }
    ], container);
  }
}

// ===== BUILD UI =====
function buildChatbot() {
  const body = document.body;

  // Remove existing CTA buttons to avoid overlap
  const oldCTA = document.querySelector('.fixed.bottom-8.right-8');
  if (oldCTA) oldCTA.remove();

  // Toggle button
  const toggle = document.createElement('button');
  toggle.className = 'chatbot-toggle';
  toggle.innerHTML = '<i class="fa-solid fa-robot"></i><span class="chatbot-badge">AI</span>';
  toggle.title = 'AI智能客服 · 在线咨询';
  body.appendChild(toggle);

  // Chat window
  const window = document.createElement('div');
  window.className = 'chatbot-window';
  window.innerHTML = `
    <div class="chatbot-header">
      <h3><span class="online-dot"></span> 九旭AI助手</h3>
      <div class="chatbot-actions">
        <button id="chatbotClear" title="新对话"><i class="fa-solid fa-rotate-right"></i></button>
        <button id="chatbotMinimize" title="关闭"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
    <div class="chatbot-messages" id="chatbotMessages"></div>
    <div class="chatbot-input">
      <input type="text" id="chatbotInput" placeholder="Ask anything..." data-i18n-placeholder="chat.placeholder" maxlength="500">
      <button id="chatbotSend"><i class="fa-solid fa-paper-plane"></i></button>
    </div>
  `;
  body.appendChild(window);

  const messages = document.getElementById('chatbotMessages');
  const input = document.getElementById('chatbotInput');
  const sendBtn = document.getElementById('chatbotSend');

  // Toggle
  toggle.addEventListener('click', () => {
    window.classList.toggle('open');
    if (window.classList.contains('open') && !messages.hasChildNodes()) {
      const isZh = (localStorage.getItem('jiuxu_lang') || 'zh') === 'zh';
      addMessage(isZh
        ? '您好！我是九旭AI助手，有什么可以帮您的？\n\n可以直接问我：\n• "A100现在什么价格？"\n• "H100维修费用多少？"\n• "万卡集群运维怎么收费？"'
        : 'Hello! I\'m your Hangzhou Jiuxu AI assistant. How can I help?\n\nYou can ask:\n• "How much is an A100?"\n• "H100 repair cost?"\n• "Data center O&M pricing?"'
      , 'bot', messages);
      showQuickReplies([
        { label: isZh ? '📋 GPU报价' : '📋 GPU Prices' },
        { label: isZh ? '🔧 维修费用' : '🔧 Repair Cost' },
        { label: isZh ? '🏢 运维方案' : '🏢 O&M Plans' },
        { label: isZh ? '📞 联系专家' : '📞 Contact Us' }
      ], messages);
    }
    if (window.classList.contains('open')) input.focus();
  });

  document.getElementById('chatbotMinimize').addEventListener('click', () => window.classList.remove('open'));

  // Clear chat
  document.getElementById('chatbotClear').addEventListener('click', () => {
    chatHistory = [];
    messages.innerHTML = '';
    const isZh = (localStorage.getItem('jiuxu_lang') || 'zh') === 'zh';
    addMessage(isZh ? '对话已重置，有什么可以帮您的？' : 'Chat reset. How can I help?', 'bot', messages);
  });

  // Send
  async function doSend() {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    sendBtn.disabled = true;
    addMessage(text, 'user', messages);
    await sendToAI(text, messages);
    sendBtn.disabled = false;
    input.focus();
  }

  sendBtn.addEventListener('click', doSend);
  input.addEventListener('keypress', e => { if (e.key === 'Enter') doSend(); });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', buildChatbot);
} else {
  buildChatbot();
}

})();
