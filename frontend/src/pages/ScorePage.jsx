
const TAX_BRACKETS = [
  { limit: 1950000,  rate: 0.05, deduction: 0 },
  { limit: 3300000,  rate: 0.10, deduction: 97500 },
  { limit: 6950000,  rate: 0.20, deduction: 427500 },
  { limit: 9000000,  rate: 0.23, deduction: 636000 },
  { limit: 18000000, rate: 0.33, deduction: 1536000 },
  { limit: 40000000, rate: 0.40, deduction: 2796000 },
  { limit: Infinity, rate: 0.45, deduction: 4796000 },
];

const CATEGORIES = {
  接待交際費: { icon: "🥂", color: "#C9A96E" },
  旅費交通費: { icon: "🚄", color: "#6E9EC9" },
  消耗品費:   { icon: "📦", color: "#9EC96E" },
  通信費:     { icon: "📱", color: "#C96E9E" },
  広告宣伝費: { icon: "📢", color: "#C9C96E" },
  水道光熱費: { icon: "💡", color: "#6EC9C9" },
  地代家賃:   { icon: "🏢", color: "#9E6EC9" },
  その他経費: { icon: "📋", color: "#C96E6E" },
};

function calcIncomeTax(taxableIncome) {
  if (taxableIncome <= 0) return 0;
  const bracket = TAX_BRACKETS.find(b => taxableIncome <= b.limit);
  return Math.floor(taxableIncome * bracket.rate - bracket.deduction);
}

function formatYen(n) {
  return "¥" + Math.round(n).toLocaleString("ja-JP");
}

// スコア計算ロジック
function calcScore(receipts, income, totalExpenses) {
  const basicDeduction = 480000;
  const checks = [];

  // ① 領収書を記録しているか
  checks.push({
    id: "has_receipts",
    label: "領収書を記録している",
    icon: "📋",
    done: receipts.length > 0,
    point: 10,
    advice: "まず1件でも領収書を記録しましょう",
  });

  // ② 5件以上記録しているか
  checks.push({
    id: "enough_receipts",
    label: "10件以上の領収書を記録",
    icon: "📚",
    done: receipts.length >= 10,
    point: 10,
    advice: `あと${Math.max(0, 10 - receipts.length)}件追加しましょう`,
  });

  // ③ 収入を入力しているか
  checks.push({
    id: "has_income",
    label: "年間収入を入力している",
    icon: "💴",
    done: income > 0,
    point: 15,
    advice: "税金計算タブで収入を入力してください",
  });

  // ④ 複数カテゴリを使っているか
  const usedCategories = new Set(receipts.map(r => r.category)).size;
  checks.push({
    id: "multi_category",
    label: "3種類以上のカテゴリを使用",
    icon: "🗂️",
    done: usedCategories >= 3,
    point: 15,
    advice: `現在${usedCategories}種類。旅費・通信費なども記録してみましょう`,
  });

  // ⑤ 経費率が適切か（収入の10%以上経費があるか）
  const expenseRate = income > 0 ? totalExpenses / income : 0;
  checks.push({
    id: "expense_rate",
    label: "経費率10%以上を達成",
    icon: "📈",
    done: expenseRate >= 0.1,
    point: 20,
    advice: income > 0
      ? `現在の経費率${(expenseRate * 100).toFixed(1)}%。あと${formatYen(income * 0.1 - totalExpenses)}の経費計上で達成`
      : "まず収入を入力してください",
  });

  // ⑥ 毎月記録しているか（3ヶ月以上）
  const recordedMonths = new Set(receipts.map(r => r.date?.slice(0, 7))).size;
  checks.push({
    id: "monthly_habit",
    label: "3ヶ月以上継続して記録",
    icon: "📅",
    done: recordedMonths >= 3,
    point: 15,
    advice: `現在${recordedMonths}ヶ月分の記録があります`,
  });

  // ⑦ 写真付きレシートがあるか
  const withPhoto = receipts.filter(r => r.imageBase64).length;
  checks.push({
    id: "has_photos",
    label: "写真付きで記録している",
    icon: "📸",
    done: withPhoto > 0,
    point: 15,
    advice: "領収書の写真を添付すると証憑として有効です",
  });

  const totalPoint = checks.reduce((s, c) => s + c.point, 0);
  const earnedPoint = checks.filter(c => c.done).reduce((s, c) => s + c.point, 0);
  const score = Math.round((earnedPoint / totalPoint) * 100);

  return { checks, score, earnedPoint, totalPoint };
}

function getRank(score) {
  if (score >= 90) return { label: "節税マスター", icon: "👑", color: "#C9A96E" };
  if (score >= 70) return { label: "節税上級者",   icon: "🥇", color: "#9EC96E" };
  if (score >= 50) return { label: "節税中級者",   icon: "🥈", color: "#6E9EC9" };
  if (score >= 30) return { label: "節税初心者",   icon: "🥉", color: "#C96E9E" };
  return                  { label: "まだ始まってない", icon: "💤", color: "#555" };
}

export function ScorePage({ receipts, income, totalExpenses }) {
  const { checks, score, earnedPoint, totalPoint } = calcScore(receipts, income, totalExpenses);
  const rank = getRank(score);

  // 節税できてる金額を計算
  const basicDeduction = 480000;
  const taxableWithExpenses = Math.max(0, income - totalExpenses - basicDeduction);
  const taxableWithout = Math.max(0, income - basicDeduction);
  const taxWith = calcIncomeTax(taxableWithExpenses) + Math.floor(taxableWithExpenses * 0.1);
  const taxWithout = calcIncomeTax(taxableWithout) + Math.floor(taxableWithout * 0.1);
  const savedTax = Math.max(0, taxWithout - taxWith);

  return (
    <div>
      {/* スコアカード */}
      <div style={{
        background: "linear-gradient(135deg, #1a1208, #0a0a0a)",
        borderRadius: 20, border: `1px solid ${rank.color}44`,
        padding: "40px 32px", textAlign: "center", marginBottom: 24,
        position: "relative", overflow: "hidden",
      }}>
        {/* 背景装飾 */}
        <div style={{
          position: "absolute", top: -40, right: -40,
          width: 200, height: 200, borderRadius: "50%",
          background: `${rank.color}08`,
        }} />

        <div style={{ fontSize: 48, marginBottom: 8 }}>{rank.icon}</div>
        <div style={{ fontSize: 13, color: "#555", letterSpacing: "0.15em", marginBottom: 16 }}>節税スコア</div>

        {/* 円形スコア表示 */}
        <div style={{ position: "relative", width: 140, height: 140, margin: "0 auto 20px" }}>
          <svg viewBox="0 0 140 140" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
            <circle cx="70" cy="70" r="60" fill="none" stroke="#1a1a1a" strokeWidth="12" />
            <circle
              cx="70" cy="70" r="60" fill="none"
              stroke={rank.color} strokeWidth="12"
              strokeDasharray={`${2 * Math.PI * 60}`}
              strokeDashoffset={`${2 * Math.PI * 60 * (1 - score / 100)}`}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
          </svg>
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{ fontSize: 36, color: rank.color, fontWeight: 700 }}>{score}</div>
            <div style={{ fontSize: 11, color: "#555" }}>/ 100</div>
          </div>
        </div>

        <div style={{ fontSize: 20, color: rank.color, fontWeight: 600, marginBottom: 8 }}>{rank.label}</div>
        <div style={{ fontSize: 13, color: "#555" }}>{earnedPoint} / {totalPoint} ポイント獲得</div>

        {/* 節税できた金額 */}
        {savedTax > 0 && (
          <div style={{
            marginTop: 24, padding: "16px", background: "#0a1a08",
            borderRadius: 12, border: "1px solid #9EC96E33",
          }}>
            <div style={{ fontSize: 12, color: "#555", marginBottom: 4 }}>経費計上で節税できた金額</div>
            <div style={{ fontSize: 28, color: "#9EC96E", fontWeight: 700 }}>{formatYen(savedTax)}</div>
          </div>
        )}
      </div>

      {/* チェックリスト */}
      <div style={{ background: "#111", borderRadius: 12, border: "1px solid #ffffff0a", padding: "24px" }}>
        <div style={{ fontSize: 12, color: "#555", marginBottom: 20 }}>達成項目</div>
        {checks.map((c, i) => (
          <div key={c.id} style={{
            display: "flex", alignItems: "flex-start", gap: 14,
            padding: "14px 0",
            borderBottom: i < checks.length - 1 ? "1px solid #ffffff06" : "none",
          }}>
            {/* チェックマーク */}
            <div style={{
              width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
              background: c.done ? "#0a1a08" : "#1a1a1a",
              border: `2px solid ${c.done ? "#9EC96E" : "#333"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14,
            }}>
              {c.done ? "✓" : ""}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 14 }}>{c.icon}</span>
                <span style={{ fontSize: 13, color: c.done ? "#ddd" : "#666" }}>{c.label}</span>
                <span style={{
                  fontSize: 10, padding: "2px 6px", borderRadius: 4,
                  background: c.done ? "#0a1a08" : "#1a1a1a",
                  color: c.done ? "#9EC96E" : "#444",
                  border: `1px solid ${c.done ? "#9EC96E33" : "#333"}`,
                }}>
                  +{c.point}pt
                </span>
              </div>
              {!c.done && (
                <div style={{ fontSize: 11, color: "#555" }}>💡 {c.advice}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}