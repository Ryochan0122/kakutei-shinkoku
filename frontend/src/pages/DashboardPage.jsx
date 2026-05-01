const CATEGORIES = {
  接待交際費: { icon: "🥂", color: "#C9A96E", bg: "#1a1208" },
  旅費交通費: { icon: "🚄", color: "#6E9EC9", bg: "#08121a" },
  消耗品費:   { icon: "📦", color: "#9EC96E", bg: "#0f1a08" },
  通信費:     { icon: "📱", color: "#C96E9E", bg: "#1a0812" },
  広告宣伝費: { icon: "📢", color: "#C9C96E", bg: "#1a1a08" },
  水道光熱費: { icon: "💡", color: "#6EC9C9", bg: "#081a1a" },
  地代家賃:   { icon: "🏢", color: "#9E6EC9", bg: "#120a1a" },
  その他経費: { icon: "📋", color: "#C96E6E", bg: "#1a0808" },
};

const TAX_BRACKETS = [
  { limit: 1950000,  rate: 0.05, deduction: 0 },
  { limit: 3300000,  rate: 0.10, deduction: 97500 },
  { limit: 6950000,  rate: 0.20, deduction: 427500 },
  { limit: 9000000,  rate: 0.23, deduction: 636000 },
  { limit: 18000000, rate: 0.33, deduction: 1536000 },
  { limit: 40000000, rate: 0.40, deduction: 2796000 },
  { limit: Infinity, rate: 0.45, deduction: 4796000 },
];

function calcIncomeTax(taxableIncome) {
  if (taxableIncome <= 0) return 0;
  const bracket = TAX_BRACKETS.find(b => taxableIncome <= b.limit);
  return Math.floor(taxableIncome * bracket.rate - bracket.deduction);
}

function formatYen(n) {
  return "¥" + Math.round(n).toLocaleString("ja-JP");
}

// 月別集計
function getMonthlyData(receipts, year) {
  const months = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    label: `${i + 1}月`,
    amount: 0,
  }));
  receipts.forEach(r => {
    if (!r.date) return;
    const m = Number(r.date.split("-")[1]) - 1;
    if (m >= 0 && m < 12) months[m].amount += r.amount;
  });
  return months;
}

export function DashboardPage({ receipts, income, totalExpenses, year }) {
  const basicDeduction = 480000;
  const taxableIncome = Math.max(0, income - totalExpenses - basicDeduction);
  const incomeTax = calcIncomeTax(taxableIncome);
  const residentTax = Math.floor(taxableIncome * 0.1);
  const totalTax = incomeTax + residentTax;
  const effectiveRate = income > 0 ? ((totalTax / income) * 100).toFixed(1) : 0;

  // カテゴリ別集計
  const catData = Object.entries(CATEGORIES).map(([cat, cfg]) => ({
    cat, cfg,
    total: receipts.filter(r => r.category === cat && r.tax_deductible).reduce((s, r) => s + r.amount, 0),
    count: receipts.filter(r => r.category === cat).length,
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  // 月別データ
  const monthlyData = getMonthlyData(receipts, year);
  const maxMonthly = Math.max(...monthlyData.map(m => m.amount), 1);

  // 今月の集計
  const currentMonth = new Date().getMonth() + 1;
  const thisMonthTotal = receipts
    .filter(r => r.date?.startsWith(`${year}-${String(currentMonth).padStart(2, "0")}`))
    .reduce((s, r) => s + r.amount, 0);

  // 直近5件
  const recentReceipts = [...receipts]
    .sort((a, b) => b.date?.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div>
      {/* サマリーカード */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "年間経費合計",   value: formatYen(totalExpenses), sub: `${receipts.length}件`, color: "#C9A96E" },
          { label: "今月の経費",     value: formatYen(thisMonthTotal), sub: `${currentMonth}月`, color: "#6E9EC9" },
          { label: "推定納税額",     value: formatYen(totalTax), sub: `実効税率 ${effectiveRate}%`, color: "#C96E6E" },
          { label: "課税所得",       value: formatYen(taxableIncome), sub: "控除後", color: "#9EC96E" },
        ].map((s, i) => (
          <div key={i} style={{
            background: "#111", borderRadius: 12,
            border: `1px solid ${s.color}22`, padding: "20px",
          }}>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 22, color: s.color, fontWeight: 600, marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#444" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* 月別棒グラフ */}
      <div style={{ background: "#111", borderRadius: 12, border: "1px solid #ffffff0a", padding: "24px", marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: "#555", marginBottom: 20 }}>月別経費（{year}年）</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }}>
          {monthlyData.map(m => {
            const heightPct = m.amount > 0 ? Math.max((m.amount / maxMonthly) * 100, 4) : 0;
            const isCurrentMonth = m.month === currentMonth;
            return (
              <div key={m.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ fontSize: 9, color: m.amount > 0 ? "#888" : "#333" }}>
                  {m.amount > 0 ? `${Math.round(m.amount / 1000)}k` : ""}
                </div>
                <div style={{
                  width: "100%", borderRadius: "4px 4px 0 0",
                  background: isCurrentMonth ? "#C9A96E" : m.amount > 0 ? "#C9A96E55" : "#1a1a1a",
                  height: `${heightPct}%`,
                  minHeight: m.amount > 0 ? 4 : 0,
                  transition: "height 0.3s",
                }} />
                <div style={{ fontSize: 9, color: isCurrentMonth ? "#C9A96E" : "#444" }}>{m.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* カテゴリ別横棒グラフ */}
      {catData.length > 0 && (
        <div style={{ background: "#111", borderRadius: 12, border: "1px solid #ffffff0a", padding: "24px", marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: "#555", marginBottom: 20 }}>カテゴリ別内訳</div>
          {catData.map(({ cat, cfg, total, count }) => {
            const pct = totalExpenses > 0 ? (total / totalExpenses) * 100 : 0;
            return (
              <div key={cat} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: "#aaa" }}>{cfg.icon} {cat} <span style={{ color: "#555" }}>({count}件)</span></span>
                  <span style={{ fontSize: 12, color: cfg.color }}>{formatYen(total)} <span style={{ color: "#555" }}>({pct.toFixed(1)}%)</span></span>
                </div>
                <div style={{ background: "#1a1a1a", borderRadius: 4, height: 8 }}>
                  <div style={{
                    width: `${pct}%`, background: cfg.color,
                    borderRadius: 4, height: "100%",
                    transition: "width 0.5s ease",
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 直近5件 */}
      {recentReceipts.length > 0 && (
        <div style={{ background: "#111", borderRadius: 12, border: "1px solid #ffffff0a", padding: "24px" }}>
          <div style={{ fontSize: 12, color: "#555", marginBottom: 16 }}>直近の記録</div>
          {recentReceipts.map(r => {
            const cfg = CATEGORIES[r.category] || CATEGORIES["その他経費"];
            return (
              <div key={r.id} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 0", borderBottom: "1px solid #ffffff06",
              }}>
                <span style={{ fontSize: 18 }}>{cfg.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "#ddd" }}>{r.vendor}</div>
                  <div style={{ fontSize: 11, color: "#555" }}>{r.date} · {r.category}</div>
                </div>
                <div style={{ fontSize: 14, color: cfg.color }}>{formatYen(r.amount)}</div>
              </div>
            );
          })}
        </div>
      )}

      {receipts.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px", color: "#333" }}>
          領収書を追加するとダッシュボードが表示されます
        </div>
      )}
    </div>
  );
}