import { useState } from "react";
import { supabase } from "../lib/supabase";

export function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const handleSubmit = async () => {
    if (!email || !password) {
      setError("メールアドレスとパスワードを入力してください");
      return;
    }
    if (password.length < 6) {
      setError("パスワードは6文字以上にしてください");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    if (mode === "login") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError("メールアドレスまたはパスワードが間違っています");
      } else {
        onLogin(data.user);
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError("登録に失敗しました：" + error.message);
      } else {
        setMessage("確認メールを送信しました。メールを確認してログインしてください。");
        setMode("login");
      }
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a0a",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, fontFamily: "sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: 400 }}>

        {/* ロゴ */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            border: "2px solid #C9A96E",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 24, margin: "0 auto 16px",
          }}>確</div>
          <h1 style={{ color: "#C9A96E", fontSize: 24, marginBottom: 8 }}>確定申告 AI</h1>
          <p style={{ color: "#555", fontSize: 13 }}>
            {mode === "login" ? "アカウントにログイン" : "新規アカウント作成"}
          </p>
        </div>

        {/* フォーム */}
        <div style={{ background: "#111", borderRadius: 16, border: "1px solid #C9A96E22", padding: 32 }}>

          {error && (
            <div style={{
              background: "#1a0808", border: "1px solid #C96E6E44",
              borderRadius: 8, padding: "12px 16px", marginBottom: 20,
              color: "#C96E6E", fontSize: 13,
            }}>
              {error}
            </div>
          )}

          {message && (
            <div style={{
              background: "#0a1a08", border: "1px solid #9EC96E44",
              borderRadius: 8, padding: "12px 16px", marginBottom: 20,
              color: "#9EC96E", fontSize: 13,
            }}>
              {message}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 8 }}>メールアドレス</div>
            <input
              type="email" value={email} placeholder="example@email.com"
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              style={{
                width: "100%", background: "#0a0a0a", border: "1px solid #333",
                borderRadius: 8, padding: "12px 16px", color: "#ddd",
                fontSize: 14, outline: "none", fontFamily: "sans-serif",
              }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 8 }}>パスワード（6文字以上）</div>
            <input
              type="password" value={password} placeholder="••••••••"
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              style={{
                width: "100%", background: "#0a0a0a", border: "1px solid #333",
                borderRadius: 8, padding: "12px 16px", color: "#ddd",
                fontSize: 14, outline: "none", fontFamily: "sans-serif",
              }}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%", background: loading ? "#555" : "#C9A96E",
              color: "#0a0a0a", border: "none", borderRadius: 8,
              padding: "14px", fontSize: 14, fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "処理中..." : mode === "login" ? "ログイン" : "アカウント作成"}
          </button>

          <div style={{ textAlign: "center", marginTop: 20 }}>
            <button
              onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); setMessage(null); }}
              style={{ background: "none", border: "none", color: "#555", fontSize: 13, cursor: "pointer" }}
            >
              {mode === "login" ? "アカウントをお持ちでない方はこちら →" : "すでにアカウントをお持ちの方はこちら →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
