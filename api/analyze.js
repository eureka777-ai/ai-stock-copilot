const MODEL = process.env.OPENAI_MODEL || "gpt-5.4-mini";

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function extractText(response) {
  if (response.output_text) return response.output_text;

  return (response.output || [])
    .flatMap((item) => item.content || [])
    .map((content) => content.text || "")
    .join("")
    .trim();
}

function parseAnalysis(text, query) {
  try {
    const json = JSON.parse(text);
    if (json && Array.isArray(json.cards) && Array.isArray(json.signals)) {
      return json;
    }
  } catch (error) {
    // Fall through to a readable fallback when the model returns non-JSON text.
  }

  return {
    code: "AI",
    name: query,
    confidence: 68,
    valuation: "需结合数据",
    trend: "需观察",
    industry: "待确认",
    tags: ["AI 分析", "仅供参考"],
    reason: "AI 已生成初步分析，建议继续补充行情、财报和公告数据。",
    risk: "当前版本未接入实时行情和公告数据，结论可能不完整。",
    summary: text || "AI 暂时没有返回有效内容，请稍后再试。",
    signals: ["等待更完整的数据确认", "避免仅凭单次分析买入", "先写交易计划再行动"],
    cards: [
      ["AI 原始分析", text || "暂无内容"],
      ["使用提醒", "当前结果不是投资建议，也不保证准确或盈利。"]
    ]
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Only POST is allowed" });
  }

  if (!process.env.OPENAI_API_KEY) {
    return sendJson(res, 500, { error: "Missing OPENAI_API_KEY in Vercel environment variables." });
  }

  let body = {};
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
  } catch (error) {
    return sendJson(res, 400, { error: "Invalid JSON body" });
  }

  const query = String(body.query || "").trim();
  if (!query) {
    return sendJson(res, 400, { error: "请输入股票代码或股票名称。" });
  }

  const prompt = `
你是“AI Stock Copilot”，一个面向普通投资者的 A 股投研助手。

用户输入：${query}

请生成一份谨慎、通俗、结构化的股票分析。重要限制：
- 不要承诺收益。
- 不要给“必买/必卖/稳赚”等结论。
- 如果缺少实时行情、财报、公告、新闻数据，要明确提醒用户。
- 重点帮助用户冷静分析风险、买入条件和持有观察信号。

请只返回 JSON，不要返回 Markdown。JSON 结构必须是：
{
  "code": "股票代码或待确认",
  "name": "股票名称",
  "confidence": 0-100 的数字,
  "valuation": "估值温度，例如：偏高/中性/需结合数据",
  "trend": "技术状态，例如：震荡/偏强/需观察",
  "industry": "行业",
  "tags": ["标签1", "标签2"],
  "reason": "一句话关注理由",
  "risk": "一句话核心风险",
  "summary": "小白版总结，120-180字",
  "signals": ["买入前等待信号1", "信号2", "信号3"],
  "cards": [
    ["公司简介", "内容"],
    ["主营业务", "内容"],
    ["基本面分析", "内容"],
    ["估值分析", "内容"],
    ["技术面分析", "内容"],
    ["近期风险", "内容"]
  ]
}
`;

  try {
    const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        instructions: "你是谨慎的中文 A 股投资研究助手。回答必须客观、保守、适合新手理解，并强调风险。",
        input: prompt,
        max_output_tokens: 1800
      })
    });

    const data = await openaiResponse.json();
    if (!openaiResponse.ok) {
      return sendJson(res, openaiResponse.status, {
        error: data.error?.message || "OpenAI request failed"
      });
    }

    const text = extractText(data);
    return sendJson(res, 200, { analysis: parseAnalysis(text, query), model: MODEL });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || "Server error" });
  }
};
