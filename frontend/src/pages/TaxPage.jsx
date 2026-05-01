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

function calcExpenseRoom(income, currentExpenses, basicDeduction) {
  const currentTaxable = Math.max(0, income - currentExpenses - basicDeduction);
  const currentBracket = TAX_BRACKETS.find(b => currentTaxable <= b.limit);
  const currentBracketIndex = TAX_BRACKETS.indexOf(currentBracket);
  if (currentBracketIndex === 0) return null;
  const lowerBracket = TAX_BRACKETS[currentBracketIndex - 1];
  const targetTaxable = lowerBracket.limit;
  const needed = currentTaxable - targetTaxable;
  if (needed <= 0) return null;
  const currentTax = calcIncomeTax(currentTaxable);
  const newTax = calcIncomeTax(targetTaxable);
  const saving = currentTax - newTax;
  return { needed, saving, currentRate: currentBracket.rate, nextRate: lowerBracket.rate };
}

function exportCSV(receipts, year) {
  const header = ["日付", "店舗名", "金額", "カテゴリ", "内容", "控除対象"].join(",");
  const rows = receipts.map(r => [
    r.date,
    `"${r.vendor}"`,
    r.amount,
    r.category,
    `"${r.description || ""}"`,
    r.tax_deductible ? "対象" : "対象外",
  ].join(","));
  const csv = [header, ...rows].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `確定申告_${year}年度.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function TaxPage({ income, setIncome, totalExpenses, receipts, year }) {
  const basicDeduction = 480000;
  const taxableIncome = Math.max(0, income - totalExpenses - basicDeduction);
  const incomeTax = calcIncomeTax(taxableIncome);
  const residentTax = Math.floor(taxableIncome * 0.1);
  const totalTax = incomeTax + residentTax;
  const effectiveRate = income > 0 ? ((totalTax / income) * 100).toFixed(1) : 0;
  const expenseRoom = income > 0 ? calcExpenseRoom(income, totalExpenses, basicDeduction) : null;

  return (
    <>
      {expenseRoom && (
        <div style={{
          background: "linear-gradient(135deg, #0a1a08, #081208)",
          borderRadius: 16, border: "1px solid #9EC96E55",
          padding: "24px", marginBottom: 20, position: "relative", overflow: "hidden",
        }}>
          <div style={{ fontSize: 12, color: "#9EC96E", letterSpacing: "0.1em", marginBottom: 12 }}>💡 節税チャンス</div>
          <div style={{ fontSize: 14, color: "#aaa", marginBottom: 8 }}>
            あと <span style={{ color: "#9EC96E", fontSize: 28, fontWeight: 700 }}>{formatYen(expenseRoom.needed)}</span> 経費を使うと
          </div>
          <div style={{ fontSize: 14, color: "#aaa", marginBottom: 16 }}>
            税率が <span style={{ color: "#C96E6E" }}>{(expenseRoom.currentRate * 100).toFixed(0)}%</span>
            　→　<span style={{ color: "#9EC96E" }}>{(expenseRoom.nextRate * 100).toFixed(0)}%</span> に下がり
            <span style={{ color: "#9EC96E", fontSize: 20, fontWeight: 700 }}> {formatYen(expenseRoom.saving)} </span>節税できます
          </div>
          <div style={{ fontSize: 11, color: "#555" }}>※ 経費は事業に関係するものだけ計上してください</div>
        </div>
      )}

      <div style={{ background: "#111", borderRadius: 12, border: "1px solid #6EC9C922", padding: "24px", marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: "#555", marginBottom: 12 }}>{year}年度　年間総収入（売上・給与）</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#6EC9C9", fontSize: 24 }}>¥</span>
          <input type="number" value={income || ""} placeholder="例：5000000"
            onChange={e => setIncome(Number(e.target.value))}
            style={{ background: "none", border: "none", color: "#6EC9C9", fontSize: 32, width: "100%", outline: "none", fontFamily: "sans-serif" }} />
        </div>
      </div>

      <div style={{ background: "#111", borderRadius: 12, border: "1px solid #9EC96E22", padding: "24px", marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: "#555", marginBottom: 16 }}>控除内訳</div>
        {[
          { label: "経費合計", value: totalExpenses, sub: `${receipts.filter(r => r.tax_deductible).length}件`, color: "#C9A96E" },
          { label: "基礎控除", value: basicDeduction, sub: "一律", color: "#9EC96E" },
        ].map((d, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #ffffff08" }}>
            <div>
              <div style={{ fontSize: 13, color: "#aaa" }}>{d.label}</div>
              <div style={{ fontSize: 11, color: "#444" }}>{d.sub}</div>
            </div>
            <div style={{ color: d.color, fontSize: 16 }}>− {formatYen(d.value)}</div>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, paddingTop: 16, borderTop: "1px solid #9EC96E33" }}>
          <span style={{ color: "#9EC96E" }}>課税所得</span>
          <span style={{ color: "#9EC96E", fontSize: 20 }}>{formatYen(taxableIncome)}</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <div style={{ background: "#1a0808", borderRadius: 12, border: "1px solid #C96E6E33", padding: "24px" }}>
          <div style={{ fontSize: 11, color: "#555", marginBottom: 8 }}>所得税（概算）</div>
          <div style={{ fontSize: 28, color: "#C96E6E" }}>{formatYen(incomeTax)}</div>
        </div>
        <div style={{ background: "#1a0d08", borderRadius: 12, border: "1px solid #C99A6E33", padding: "24px" }}>
          <div style={{ fontSize: 11, color: "#555", marginBottom: 8 }}>住民税（概算）</div>
          <div style={{ fontSize: 28, color: "#C99A6E" }}>{formatYen(residentTax)}</div>
        </div>
      </div>

      <div style={{ background: "#111", borderRadius: 16, border: "1px solid #C9A96E44", padding: "32px", textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: "#555", marginBottom: 12 }}>推定総納税額</div>
        <div style={{ fontSize: 44, color: "#C9A96E" }}>{formatYen(totalTax)}</div>
        <div style={{ fontSize: 13, color: "#444", marginTop: 12 }}>実効税率 {effectiveRate}%</div>
        <div style={{ fontSize: 11, color: "#333", marginTop: 8 }}>※ 概算です。実際の申告は税理士にご確認ください</div>
      </div>

      <button
        onClick={() => exportCSV(receipts, year)}
        disabled={receipts.length === 0}
        style={{
          width: "100%",
          background: receipts.length === 0 ? "#1a1a1a" : "#0f1a08",
          border: `1px solid ${receipts.length === 0 ? "#333" : "#9EC96E44"}`,
          color: receipts.length === 0 ? "#333" : "#9EC96E",
          borderRadius: 12, padding: "16px", fontSize: 14,
          cursor: receipts.length === 0 ? "not-allowed" : "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}
      >
        📥 {year}年度のデータをCSVでダウンロード
        {receipts.length > 0 && <span style={{ fontSize: 11, opacity: 0.7 }}>（{receipts.length}件）</span>}
      </button>
    </>
  );
}