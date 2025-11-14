import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());

// Lighter API（你验证可用）
const lighterAPI = "https://mainnet.zklighter.elliot.ai/api/v1/orderBookDetails";

// Paradex API（你验证可用）
const paradexAPI = "https://api.prod.paradex.trade/v1/bbo/BTC-USD-PERP";

// 主接口（提供给前端）
app.get("/api", async (req, res) => {
  try {
    // 获取 Lighter BTC
    const lighterRes = await fetch(lighterAPI);
    const lighterData = await lighterRes.json();
    const lighterBTC = lighterData.order_book_details[0].last_trade_price;

    // 获取 Paradex BBO
    const pxRes = await fetch(paradexAPI);
    const pxData = await pxRes.json();

    const pBid = pxData.bid;
    const pAsk = pxData.ask;

    // 返回数据给前端
    res.json({
      lighter: lighterBTC,
      paradexBid: pBid,
      paradexAsk: pAsk,
      spread: lighterBTC - pBid
    });
  } catch (err) {
    res.json({ error: err.message });
  }
});

// 前端页面
app.get("/", (req, res) => {
  res.send(`
<html>
<head>
  <meta charset="UTF-8" />
  <title>BTC 套利监控</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 20px; }
    .box { background:#f5f5f5; padding:12px; border-radius:6px; margin-bottom:10px; }
  </style>
</head>
<body>
  <h2>BTC 套利监控（Lighter × Paradex）</h2>

  <div class="box">Lighter BTC：<span id="lighter">加载中...</span></div>
  <div class="box">Paradex Bid：<span id="p_bid">加载中...</span></div>
  <div class="box">Paradex Ask：<span id="p_ask">加载中...</span></div>
  <div class="box">价差（Lighter - Paradex Bid）：<span id="spread">加载中...</span></div>

  <script>
    async function load() {
      const r = await fetch("/api");
      const d = await r.json();

      document.getElementById("lighter").textContent = d.lighter;
      document.getElementById("p_bid").textContent = d.paradexBid;
      document.getElementById("p_ask").textContent = d.paradexAsk;
      document.getElementById("spread").textContent = d.spread;
    }

    // 当前你的版本：整页刷新（你说先保持，不改）
    setInterval(() => { location.reload(); }, 3000);
  </script>
</body>
</html>
`);
});

// 启动服务
const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Server running on port", port));
