import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { useReceipts } from "./hooks/useReceipts";
import { Notification } from "./components/Notification";
import { ReceiptsPage } from "./pages/ReceiptsPage";
import { TaxPage } from "./pages/TaxPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ScorePage } from "./pages/ScorePage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { AuthPage } from "./pages/AuthPage";

const TABS = [
  { id: "dashboard", label: "📊 概要" },
  { id: "receipts",  label: "📋 領収書" },
  { id: "tax",       label: "🧮 税金計算" },
  { id: "score",     label: "🏆 節税スコア" },
];

const currentYear = new Date().getFullYear();
const YEARS = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3];

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [notification, setNotification] = useState(null);
  const [showYearMenu, setShowYearMenu] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [industry, setIndustry] = useState(() => {
    const saved = localStorage.getItem("industry");
    return saved ? JSON.parse(saved) : null;
  });

  const { receipts, income, setIncome, addReceipt, deleteReceipt, updateReceipt, totalExpenses, year, setYear } = useReceipts();

  // 認証状態を監視
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const showNotif = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    showNotif("ログアウトしました");
  };

  const handleOnboardingComplete = (selectedIndustry) => {
    localStorage.setItem("industry", JSON.stringify(selectedIndustry));
    setIndustry(selectedIndustry);
    showNotif(`${selectedIndustry.icon} ${selectedIndustry.label}で設定しました`);
  };

  // ローディング中
  if (authLoading) {
    return (
      <div style={{
        minHeight: "100vh", background: "#0a0a0a",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#C9A96E", fontFamily: "sans-serif", fontSize: 16,
      }}>
        読み込み中...
      </div>
    );
  }

  // 未ログイン
  if (!user) {
    return <AuthPage onLogin={setUser} />;
  }

  // 業種未設定
  if (!industry) {
    return <OnboardingPage onComplete={handleOnboardingComplete} />;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#e8e0d0", fontFamily: "sans-serif" }}>
      <Notification notification={notification} />

      {/* ヘッダー */}
      <div style={{
        borderBottom: "1px solid #1a1a1a", padding: "16px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, background: "#0a0a0a", zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h1 style={{ color: "#C9A96E", fontSize: 20 }}>確定申告 AI</h1>
          <button
            onClick={() => { if (window.confirm("業種を変更しますか？")) { localStorage.removeItem("industry"); setIndustry(null); } }}
            style={{
              background: "#1a1208", border: "1px solid #C9A96E33", color: "#C9A96E",
              borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer",
            }}
          >
            {industry.icon} {industry.label}
          </button>
        </div>

        <div style={{ display: "flex", gap: 4 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: "none", border: "none", cursor: "pointer",
              padding: "8px 16px", fontSize: 13,
              color: tab === t.id ? "#C9A96E" : "#555",
              borderBottom: tab === t.id ? "2px solid #C9A96E" : "2px solid transparent",
            }}>
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* 年度切り替え */}
          <div style={{ position: "relative" }}>
            <button onClick={() => setShowYearMenu(p => !p)} style={{
              background: "#111", border: "1px solid #C9A96E44", color: "#C9A96E",
              borderRadius: 8, padding: "8px 16px", fontSize: 13, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6,
            }}>
              📅 {year}年度 ▾
            </button>
            {showYearMenu && (
              <div style={{
                position: "absolute", top: "110%", right: 0,
                background: "#1a1a1a", border: "1px solid #333",
                borderRadius: 8, overflow: "hidden", zIndex: 200, minWidth: 140,
              }}>
                {YEARS.map(y => (
                  <button key={y} onClick={() => { setYear(y); setShowYearMenu(false); }} style={{
                    width: "100%", background: y === year ? "#C9A96E11" : "none",
                    border: "none", borderBottom: "1px solid #2a2a2a",
                    color: y === year ? "#C9A96E" : "#888",
                    padding: "12px 20px", fontSize: 13, cursor: "pointer", textAlign: "left",
                  }}>
                    {y === year ? "✓ " : "　"}{y}年度
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ログアウト */}
          <button onClick={handleLogout} style={{
            background: "none", border: "1px solid #333", color: "#555",
            borderRadius: 8, padding: "8px 12px", fontSize: 12, cursor: "pointer",
          }}>
            ログアウト
          </button>
        </div>
      </div>

      {/* 業種別ヒント */}
      {industry.tips && tab === "receipts" && (
        <div style={{ background: "#0f0c08", borderBottom: "1px solid #C9A96E11", padding: "12px 32px", display: "flex", gap: 24, overflowX: "auto" }}>
          {industry.tips.map((tip, i) => (
            <div key={i} style={{ flexShrink: 0, fontSize: 11, color: "#666", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: "#C9A96E" }}>💡</span> {tip}
            </div>
          ))}
        </div>
      )}

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 24px" }}>
        {tab === "dashboard" && (
          <DashboardPage receipts={receipts} income={income} totalExpenses={totalExpenses} year={year} />
        )}
        {tab === "receipts" && (
          <ReceiptsPage
            receipts={receipts} totalExpenses={totalExpenses}
            addReceipt={addReceipt} deleteReceipt={deleteReceipt}
            updateReceipt={updateReceipt} showNotif={showNotif}
            year={year} industry={industry}
          />
        )}
        {tab === "tax" && (
          <TaxPage income={income} setIncome={setIncome} totalExpenses={totalExpenses} receipts={receipts} year={year} />
        )}
        {tab === "score" && (
          <ScorePage receipts={receipts} income={income} totalExpenses={totalExpenses} />
        )}
      </div>

      {showYearMenu && <div onClick={() => setShowYearMenu(false)} style={{ position: "fixed", inset: 0, zIndex: 99 }} />}
    </div>
  );
}