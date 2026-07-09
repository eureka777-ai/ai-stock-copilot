const icons = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  clipboard: '<svg viewBox="0 0 24 24"><path d="M9 4h6l1 2h3v15H5V6h3l1-2Z"/><path d="M9 12h6M9 16h4"/></svg>',
  journal: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3 20 6v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-5"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 2v6M12 16v6M4.9 4.9l4.2 4.2M14.9 14.9l4.2 4.2M2 12h6M16 12h6M4.9 19.1l4.2-4.2M14.9 9.1l4.2-4.2"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  bot: '<svg viewBox="0 0 24 24"><path d="M12 3v3M6 8h12a2 2 0 0 1 2 2v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7a2 2 0 0 1 2-2Z"/><path d="M9 13h.01M15 13h.01M9 17h6"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7"/></svg>'
};

const stockData = {
  "宁德时代": {
    code: "300750",
    name: "宁德时代",
    confidence: 76,
    valuation: "偏高",
    trend: "震荡偏强",
    industry: "新能源",
    tags: ["新能源", "长期观察", "波动较大"],
    reason: "动力电池龙头，行业地位强，但利润率受价格战影响。",
    risk: "价格战、海外政策、上游材料价格波动。",
    summary: "宁德时代是新能源电池龙头，但股价常受行业价格战、海外政策和估值变化影响。如果想买，最好等业绩改善和放量突破同时出现，不要因为一天大涨就追进去。",
    signals: ["回调后不破关键均线", "成交量温和放大", "行业价格战缓和"],
    cards: [
      ["公司简介", "全球动力电池与储能电池龙头，客户覆盖主流新能源车企和储能项目。"],
      ["主营业务", "主要靠动力电池、储能系统和电池材料相关业务赚钱。"],
      ["基本面分析", "收入规模大，但需要继续观察毛利率、订单增速和行业竞争变化。"],
      ["估值分析", "龙头溢价仍在，估值不算便宜，更适合等待安全边际。"],
      ["技术面分析", "短期震荡偏强，若放量站上压力位，趋势确认度会更高。"],
      ["近期风险", "新能源需求波动、价格战、海外贸易政策和汇率都会影响市场预期。"]
    ]
  },
  "300750": null,
  "贵州茅台": {
    code: "600519",
    name: "贵州茅台",
    confidence: 81,
    valuation: "中性偏贵",
    trend: "低位修复",
    industry: "消费",
    tags: ["消费", "高股息", "长期观察"],
    reason: "品牌和现金流强，适合作为长期观察标的。",
    risk: "消费复苏不及预期、批价波动、估值修复慢。",
    summary: "贵州茅台的核心优势是品牌、渠道和现金流，但它不是低波动存款。买入前要看批价是否稳定、业绩是否持续增长，以及估值是否给到足够余地。",
    signals: ["批价企稳", "分红预期清晰", "估值回到可接受区间"],
    cards: [
      ["公司简介", "中国高端白酒龙头，拥有强品牌壁垒和稳定现金流。"],
      ["主营业务", "主要收入来自茅台酒及系列酒销售，经销和直销渠道共同贡献收入。"],
      ["基本面分析", "盈利能力强，但增长速度会受消费环境和高端白酒需求影响。"],
      ["估值分析", "长期优质资产通常不便宜，适合用分批和估值区间管理买点。"],
      ["技术面分析", "处于修复观察阶段，确认反转前不宜一次性重仓。"],
      ["近期风险", "批价下行、消费走弱、渠道库存压力是需要重点跟踪的风险。"]
    ]
  },
  "600519": null
};
stockData["300750"] = stockData["宁德时代"];
stockData["600519"] = stockData["贵州茅台"];

let currentStock = stockData["宁德时代"];
let watchlist = [
  stockData["宁德时代"],
  stockData["贵州茅台"]
];
let trades = [
  { name: "宁德时代", code: "300750", status: "持仓中", buy: "185.20", sell: "-", pnl: "+3.8%", followed: "基本执行" },
  { name: "中际旭创", code: "300308", status: "已卖出", buy: "112.00", sell: "124.60", pnl: "+11.2%", followed: "提前止盈" },
  { name: "招商银行", code: "600036", status: "计划取消", buy: "34.10", sell: "-", pnl: "0%", followed: "未触发买点" }
];
let isAnalyzing = false;

document.querySelectorAll(".icon").forEach((item) => {
  item.innerHTML = icons[item.dataset.icon] || "";
});

document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const target = link.dataset.viewLink;
    document.querySelectorAll("[data-view-link]").forEach((item) => item.classList.toggle("active", item === link));
    document.querySelectorAll("[data-view]").forEach((view) => view.classList.toggle("active", view.dataset.view === target));
    history.replaceState(null, "", `#${target}`);
  });
});

function renderStock(stock) {
  currentStock = stock;
  document.querySelector("#stockCode").textContent = stock.code;
  document.querySelector("#stockName").textContent = stock.name;
  document.querySelector("#confidence").textContent = stock.confidence;
  document.querySelector("#valuation").textContent = stock.valuation;
  document.querySelector("#trend").textContent = stock.trend;
  document.querySelector("#plainSummary").textContent = stock.summary;
  document.querySelector("#signalList").innerHTML = stock.signals.map((signal) => `<li>${signal}</li>`).join("");
  document.querySelector("#analysisCards").innerHTML = stock.cards
    .map(([title, body]) => `<article class="answer-card"><strong>${title}</strong><p>${body}</p></article>`)
    .join("");
}

function renderAnalyzing(query) {
  document.querySelector("#stockCode").textContent = "AI";
  document.querySelector("#stockName").textContent = query;
  document.querySelector("#confidence").textContent = "--";
  document.querySelector("#valuation").textContent = "分析中";
  document.querySelector("#trend").textContent = "分析中";
  document.querySelector("#plainSummary").textContent = "AI 正在生成分析。第一版暂未接入实时行情和公告数据，结果会更像投研思路整理，不是买卖建议。";
  document.querySelector("#signalList").innerHTML = "<li>等待 AI 返回分析</li><li>不要把单次分析当成买卖依据</li><li>买前先写交易计划</li>";
  document.querySelector("#analysisCards").innerHTML = [
    "公司简介",
    "主营业务",
    "基本面分析",
    "估值分析",
    "技术面分析",
    "近期风险"
  ].map((title) => `<article class="answer-card"><strong>${title}</strong><p>正在分析...</p></article>`).join("");
}

function renderError(query, message) {
  renderStock({
    code: "ERROR",
    name: query,
    confidence: 0,
    valuation: "未完成",
    trend: "未完成",
    summary: `AI 分析暂时失败：${message}。你可以稍后再试，或先使用模拟分析继续体验。`,
    signals: ["检查 Vercel 环境变量 OPENAI_API_KEY", "确认部署已更新", "稍后重试"],
    cards: [
      ["连接失败", message],
      ["下一步", "如果 Vercel 已保存 OPENAI_API_KEY，请重新部署一次项目。"],
      ["安全提醒", "不要把 OpenAI API Key 写进前端代码或提交到 GitHub。"],
      ["临时方案", "可以先继续使用页面里的模拟数据。"]
    ]
  });
}

function renderWatchlist() {
  const rows = watchlist.map((stock) => `
    <tr>
      <td><strong>${stock.name}</strong><br><span>${stock.code}</span></td>
      <td>${stock.industry}</td>
      <td><span class="status">等待信号</span></td>
      <td>${stock.reason}</td>
      <td>${stock.risk}</td>
      <td><div class="badge-row">${stock.tags.map((tag) => `<span class="badge">${tag}</span>`).join("")}</div></td>
    </tr>
  `);
  document.querySelector("#watchRows").innerHTML = rows.join("") || '<tr><td colspan="6">观察池已清空，可以从股票分析页重新加入。</td></tr>';
}

function renderTrades() {
  document.querySelector("#tradeList").innerHTML = trades.map((trade) => `
    <article class="trade-card">
      <header>
        <div>
          <span>${trade.code}</span>
          <h3>${trade.name}</h3>
        </div>
        <span class="badge">${trade.status}</span>
      </header>
      <dl>
        <div><dt>买入价</dt><dd>${trade.buy}</dd></div>
        <div><dt>卖出价</dt><dd>${trade.sell}</dd></div>
        <div><dt>最终盈亏</dt><dd class="${trade.pnl.startsWith("+") ? "up" : ""}">${trade.pnl}</dd></div>
        <div><dt>计划执行</dt><dd>${trade.followed}</dd></div>
      </dl>
    </article>
  `).join("");
}

document.querySelector("#stockForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isAnalyzing) return;
  const value = document.querySelector("#stockInput").value.trim();
  if (!value) return;

  const submitButton = document.querySelector("#stockForm button[type='submit']");
  isAnalyzing = true;
  submitButton.disabled = true;
  submitButton.innerHTML = `${icons.spark} 分析中`;
  renderAnalyzing(value);

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: value })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "AI 接口请求失败");
    }
    renderStock(data.analysis);
  } catch (error) {
    const fallbackStock = stockData[value];
    if (fallbackStock) {
      renderStock(fallbackStock);
      document.querySelector("#plainSummary").textContent = `AI 接口暂时不可用，下面先显示模拟分析。错误信息：${error.message}`;
    } else {
      renderError(value, error.message);
    }
  } finally {
    isAnalyzing = false;
    submitButton.disabled = false;
    submitButton.innerHTML = `${icons.spark} 分析`;
  }
});

document.querySelector("#addWatch").addEventListener("click", () => {
  if (!watchlist.some((stock) => stock.code === currentStock.code)) {
    watchlist.unshift(currentStock);
  }
  renderWatchlist();
});

document.querySelector("#clearWatch").addEventListener("click", () => {
  watchlist = [];
  renderWatchlist();
});

document.querySelector("#planForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const position = String(form.get("position"));
  const reason = String(form.get("reason"));
  const isAggressive = Number.parseFloat(position) > 30 || reason.includes("涨");
  document.querySelector("#planResult").innerHTML = `
    <strong>AI 检查结果</strong>
    <p>${isAggressive
      ? "这笔计划有一点追高或仓位偏重的味道，建议先放入观察池，等回调、放量突破或基本面确认后再执行。"
      : "计划较完整，仓位相对克制。需要补充“如果基本面变差如何退出”，避免只用价格作为唯一依据。"
    }</p>
  `;
});

document.querySelector("#addTrade").addEventListener("click", () => {
  trades.unshift({ name: "贵州茅台", code: "600519", status: "持仓中", buy: "1480.00", sell: "-", pnl: "+1.6%", followed: "按计划分批" });
  renderTrades();
});

const initialHash = location.hash.replace("#", "");
if (initialHash) {
  document.querySelector(`[data-view-link="${initialHash}"]`)?.click();
}
renderStock(currentStock);
renderWatchlist();
renderTrades();
window.aiStockCopilotReady = true;
