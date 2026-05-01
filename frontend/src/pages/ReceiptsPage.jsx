import { useState, useRef, useMemo } from "react";

const CATEGORY_LIMITS = {
  接待交際費: 1000000,
};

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

const SORT_OPTIONS = [
  { value: "date_desc",   label: "日付（新しい順）" },
  { value: "date_asc",    label: "日付（古い順）" },
  { value: "amount_desc", label: "金額（高い順）" },
  { value: "amount_asc",  label: "金額（低い順）" },
];

const EMPTY_FORM = {
  vendor: "", date: new Date().toISOString().split("T")[0],
  amount: "", category: "その他経費",
  description: "", tax_deductible: true, imageBase64: null,
};

function formatYen(n) {
  return "¥" + Math.round(n).toLocaleString("ja-JP");
}

function DetailModal({ receipt, onClose, onUpdate, onDelete }) {
  const cfg = CATEGORIES[receipt.category] || CATEGORIES["その他経費"];
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...receipt });

  const handleSave = () => {
    onUpdate({ ...form, amount: Number(form.amount) });
    setEditing(false);
    onClose();
  };

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "#000000cc",
      zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#111", borderRadius: 16, border: `1px solid ${cfg.color}44`,
        width: "100%", maxWidth: 480, overflow: "hidden", maxHeight: "90vh", overflowY: "auto",
      }}>
        {receipt.imageBase64 && !editing && (
          <img src={receipt.imageBase64} alt="" style={{ width: "100%", maxHeight: 260, objectFit: "contain", background: "#0a0a0a" }} />
        )}
        <div style={{ padding: 24 }}>
          {!editing ? (
            <>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: cfg.bg, border: `1px solid ${cfg.color}44`,
                borderRadius: 6, padding: "4px 10px", fontSize: 12, color: cfg.color, marginBottom: 16,
              }}>
                {cfg.icon} {receipt.category}
              </div>
              <div style={{ fontSize: 22, color: "#e8e0d0", fontWeight: 600, marginBottom: 4 }}>{receipt.vendor}</div>
              <div style={{ fontSize: 32, color: cfg.color, marginBottom: 20 }}>{formatYen(receipt.amount)}</div>
              {[
                { label: "日付",     value: receipt.date },
                { label: "内容",     value: receipt.description || "―" },
                { label: "控除対象", value: receipt.tax_deductible ? "✅ 対象" : "❌ 対象外" },
              ].map((row, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between",
                  padding: "10px 0", borderBottom: "1px solid #ffffff08", fontSize: 13,
                }}>
                  <span style={{ color: "#555" }}>{row.label}</span>
                  <span style={{ color: "#aaa" }}>{row.value}</span>
                </div>
              ))}
              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <button onClick={() => setEditing(true)} style={{
                  flex: 1, background: "#C9A96E", color: "#0a0a0a", border: "none",
                  borderRadius: 8, padding: "12px", fontSize: 13, fontWeight: 700, cursor: "pointer",
                }}>✏️ 編集</button>
                <button onClick={() => { onDelete(receipt.id); onClose(); }} style={{
                  flex: 1, background: "none", border: "1px solid #C96E6E33",
                  color: "#C96E6E", borderRadius: 8, padding: "12px", fontSize: 13, cursor: "pointer",
                }}>🗑️ 削除</button>
              </div>
              <button onClick={onClose} style={{
                width: "100%", marginTop: 10, background: "none", border: "1px solid #333",
                color: "#666", borderRadius: 8, padding: "12px", fontSize: 13, cursor: "pointer",
              }}>閉じる</button>
            </>
          ) : (
            <>
              <div style={{ fontSize: 14, color: "#C9A96E", marginBottom: 20 }}>編集</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                {[
                  { key: "vendor",      label: "店舗名",   type: "text" },
                  { key: "amount",      label: "金額",     type: "number" },
                  { key: "date",        label: "日付",     type: "date" },
                  { key: "description", label: "内容メモ", type: "text" },
                ].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}>{f.label}</div>
                    <input type={f.type} value={form[f.key] || ""}
                      onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                      style={{ width: "100%", background: "#0a0a0a", border: "1px solid #333", borderRadius: 8, padding: "10px 12px", color: "#ddd", fontSize: 13, outline: "none" }} />
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}>カテゴリ</div>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  style={{ width: "100%", background: "#0a0a0a", border: "1px solid #333", borderRadius: 8, padding: "10px 12px", color: "#ddd", fontSize: 13, outline: "none" }}>
                  {Object.keys(CATEGORIES).map(c => <option key={c} value={c}>{CATEGORIES[c].icon} {c}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <input type="checkbox" checked={form.tax_deductible} id="edit-td"
                  onChange={e => setForm(p => ({ ...p, tax_deductible: e.target.checked }))}
                  style={{ accentColor: "#C9A96E" }} />
                <label htmlFor="edit-td" style={{ fontSize: 13, color: "#888", cursor: "pointer" }}>控除対象にする</label>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={handleSave} style={{
                  flex: 1, background: "#C9A96E", color: "#0a0a0a", border: "none",
                  borderRadius: 8, padding: "12px", fontSize: 13, fontWeight: 700, cursor: "pointer",
                }}>保存</button>
                <button onClick={() => { setForm({ ...receipt }); setEditing(false); }} style={{
                  flex: 1, background: "none", border: "1px solid #333",
                  color: "#666", borderRadius: 8, padding: "12px", fontSize: 13, cursor: "pointer",
                }}>キャンセル</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ReceiptsPage({ receipts, totalExpenses, addReceipt, deleteReceipt, updateReceipt, showNotif, year }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [analyzing, setAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [filterCat, setFilterCat] = useState("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date_desc");
  const fileRef = useRef();
  const photoRef = useRef();

  const catSummary = useMemo(() => Object.entries(CATEGORIES).map(([cat, cfg]) => ({
    cat, cfg,
    total: receipts.filter(r => r.category === cat && r.tax_deductible).reduce((s, r) => s + r.amount, 0),
    count: receipts.filter(r => r.category === cat).length,
  })).filter(c => c.count > 0), [receipts]);

  const filtered = useMemo(() => {
    let list = [...receipts];
    if (filterCat !== "すべて") list = list.filter(r => r.category === filterCat);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(r => r.vendor?.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortBy === "date_desc")   return b.date?.localeCompare(a.date);
      if (sortBy === "date_asc")    return a.date?.localeCompare(b.date);
      if (sortBy === "amount_desc") return b.amount - a.amount;
      if (sortBy === "amount_asc")  return a.amount - b.amount;
      return 0;
    });
    return list;
  }, [receipts, filterCat, searchQuery, sortBy]);

  // 上限アラート計算
  const limitAlerts = useMemo(() => Object.entries(CATEGORY_LIMITS).map(([cat, limit]) => {
    const total = receipts.filter(r => r.category === cat && r.tax_deductible).reduce((s, r) => s + r.amount, 0);
    const ratio = total / limit;
    return { cat, total, limit, ratio };
  }).filter(a => a.ratio >= 0.7), [receipts]);

  const handlePhotoAttach = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const base64 = await new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(file);
    });
    setPreviewUrl(base64);
    setForm(p => ({ ...p, imageBase64: base64 }));
  };

  const handleManualAdd = () => {
    if (!form.vendor || !form.amount) {
      showNotif("店舗名と金額は必須です", "error");
      return;
    }
    addReceipt({ ...form, amount: Number(form.amount) });
    setForm(EMPTY_FORM);
    setPreviewUrl(null);
    setShowForm(false);
    showNotif(`「${form.vendor}」を追加しました`);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setAnalyzing(true);
    for (const file of files) {
      const base64 = await new Promise((res) => {
        const r = new FileReader();
        r.onload = () => res(r.result.split(",")[1]);
        r.readAsDataURL(file);
      });
      try {
        const resp = await fetch("http://localhost:3001/api/analyze-receipt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mediaType: file.type }),
        });
        if (!resp.ok) throw new Error("API失敗");
        const parsed = await resp.json();
        addReceipt({ imageBase64: `data:${file.type};base64,${base64}`, ...parsed, amount: Number(parsed.amount) || 0 });
        showNotif(`「${parsed.vendor}」を${parsed.category}に分類しました`);
      } catch {
        showNotif("AI分析失敗（手動で入力してください）", "error");
      }
    }
    setAnalyzing(false);
    e.target.value = "";
  };

  return (
    <>
      {selectedReceipt && (
        <DetailModal
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
          onUpdate={(updated) => { updateReceipt(updated); showNotif("更新しました"); }}
          onDelete={(id) => { deleteReceipt(id); showNotif("削除しました"); }}
        />
      )}

      {/* 上限アラート */}
      {limitAlerts.map(({ cat, total, limit, ratio }) => {
        const cfg = CATEGORIES[cat];
        const isOver = ratio >= 1;
        const color = isOver ? "#C96E6E" : ratio >= 0.9 ? "#C9A96E" : "#C9C96E";
        return (
          <div key={cat} style={{
            background: isOver ? "#1a0808" : "#1a1208",
            border: `1px solid ${color}55`,
            borderRadius: 12, padding: "16px 20px", marginBottom: 16,
            display: "flex", alignItems: "center", gap: 16,
          }}>
            <div style={{ fontSize: 28 }}>{isOver ? "🚨" : "⚠️"}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color, fontWeight: 600, marginBottom: 4 }}>
                {isOver ? `${cat}が上限を超えています` : `${cat}が上限の${Math.round(ratio * 100)}%に達しています`}
              </div>
              <div style={{ fontSize: 11, color: "#555" }}>
                {formatYen(total)} / {formatYen(limit)}
                {!isOver && ` · あと ${formatYen(limit - total)} で上限`}
              </div>
            </div>
            <div style={{ width: 100, background: "#333", borderRadius: 4, height: 6, flexShrink: 0 }}>
              <div style={{
                width: `${Math.min(ratio * 100, 100)}%`,
                background: color, borderRadius: 4, height: "100%",
              }} />
            </div>
          </div>
        );
      })}

      {/* 合計 */}
      <div style={{ background: "#111", borderRadius: 12, padding: "20px", marginBottom: 16, border: "1px solid #C9A96E22" }}>
        <div style={{ color: "#555", fontSize: 12, marginBottom: 4 }}>経費合計</div>
        <div style={{ color: "#C9A96E", fontSize: 32 }}>{formatYen(totalExpenses)}</div>
        <div style={{ color: "#444", fontSize: 12, marginTop: 4 }}>{receipts.length}件</div>
      </div>

      {/* カテゴリフィルター */}
      {catSummary.length > 0 && (
        <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 16, paddingBottom: 4 }}>
          <button onClick={() => setFilterCat("すべて")} style={{
            flexShrink: 0, background: filterCat === "すべて" ? "#C9A96E" : "#111",
            color: filterCat === "すべて" ? "#0a0a0a" : "#888",
            border: "1px solid #C9A96E44", borderRadius: 8,
            padding: "8px 14px", fontSize: 12, cursor: "pointer", whiteSpace: "nowrap",
          }}>
            すべて ({receipts.length})
          </button>
          {catSummary.map(({ cat, cfg, total, count }) => (
            <button key={cat} onClick={() => setFilterCat(cat === filterCat ? "すべて" : cat)} style={{
              flexShrink: 0,
              background: filterCat === cat ? cfg.bg : "#111",
              color: filterCat === cat ? cfg.color : "#666",
              border: `1px solid ${filterCat === cat ? cfg.color : cfg.color + "33"}`,
              borderRadius: 8, padding: "8px 14px", fontSize: 12,
              cursor: "pointer", whiteSpace: "nowrap",
            }}>
              {cfg.icon} {cat}<br />
              <span style={{ fontSize: 11, opacity: 0.8 }}>{formatYen(total)} · {count}件</span>
            </button>
          ))}
        </div>
      )}

      {/* 検索・ソートバー */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <div style={{ flex: 1, position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#555", fontSize: 14 }}>🔍</span>
          <input
            type="text" placeholder="店舗名・内容で検索..."
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: "100%", background: "#111", border: "1px solid #333",
              borderRadius: 8, padding: "10px 12px 10px 36px",
              color: "#ddd", fontSize: 13, outline: "none", fontFamily: "sans-serif",
            }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} style={{
              position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 16,
            }}>×</button>
          )}
        </div>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{
          background: "#111", border: "1px solid #333", color: "#888",
          borderRadius: 8, padding: "10px 12px", fontSize: 12,
          outline: "none", cursor: "pointer", fontFamily: "sans-serif",
        }}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* ボタン */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <button onClick={() => setShowForm(!showForm)} style={{
          background: "#C9A96E", color: "#0a0a0a", border: "none",
          borderRadius: 8, padding: "12px 24px", fontSize: 13, fontWeight: 700, cursor: "pointer",
        }}>＋ 手動で追加</button>
        <button onClick={() => !analyzing && fileRef.current?.click()} style={{
          background: "none", color: "#C9A96E", border: "1px solid #C9A96E44",
          borderRadius: 8, padding: "12px 24px", fontSize: 13, cursor: "pointer",
        }}>
          {analyzing ? "🔍 分析中..." : "📸 写真から追加（AI）"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ display: "none" }} />
      </div>

      {/* 手動入力フォーム */}
      {showForm && (
        <div style={{ background: "#111", borderRadius: 12, border: "1px solid #C9A96E33", padding: "24px", marginBottom: 24 }}>
          <div style={{ fontSize: 14, color: "#C9A96E", marginBottom: 20 }}>手動入力</div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 8 }}>写真（任意）</div>
            <div onClick={() => photoRef.current?.click()} style={{
              width: "100%", height: previewUrl ? "auto" : 100,
              border: "1.5px dashed #C9A96E44", borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", background: "#0a0a0a", overflow: "hidden",
            }}>
              {previewUrl
                ? <img src={previewUrl} alt="preview" style={{ width: "100%", maxHeight: 200, objectFit: "contain" }} />
                : <div style={{ textAlign: "center", color: "#555" }}><div style={{ fontSize: 24, marginBottom: 4 }}>📎</div><div style={{ fontSize: 12 }}>タップして写真を添付</div></div>
              }
            </div>
            <input ref={photoRef} type="file" accept="image/*" onChange={handlePhotoAttach} style={{ display: "none" }} />
            {previewUrl && (
              <button onClick={() => { setPreviewUrl(null); setForm(p => ({ ...p, imageBase64: null })); }}
                style={{ background: "none", border: "none", color: "#C96E6E", fontSize: 12, cursor: "pointer", marginTop: 6 }}>
                × 写真を削除
              </button>
            )}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            {[
              { key: "vendor",      label: "店舗名 *",  type: "text",   placeholder: "例：セブンイレブン" },
              { key: "amount",      label: "金額 *",    type: "number", placeholder: "例：1500" },
              { key: "date",        label: "日付",      type: "date",   placeholder: "" },
              { key: "description", label: "内容メモ",  type: "text",   placeholder: "例：打ち合わせ用" },
            ].map(f => (
              <div key={f.key}>
                <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}>{f.label}</div>
                <input type={f.type} value={form[f.key]} placeholder={f.placeholder}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  style={{ width: "100%", background: "#0a0a0a", border: "1px solid #333", borderRadius: 8, padding: "10px 14px", color: "#ddd", fontSize: 14, outline: "none" }} />
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}>カテゴリ</div>
            <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
              style={{ width: "100%", background: "#0a0a0a", border: "1px solid #333", borderRadius: 8, padding: "10px 14px", color: "#ddd", fontSize: 14, outline: "none" }}>
              {Object.keys(CATEGORIES).map(c => <option key={c} value={c}>{CATEGORIES[c].icon} {c}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <input type="checkbox" checked={form.tax_deductible} id="td"
              onChange={e => setForm(p => ({ ...p, tax_deductible: e.target.checked }))}
              style={{ accentColor: "#C9A96E" }} />
            <label htmlFor="td" style={{ fontSize: 13, color: "#888", cursor: "pointer" }}>経費として控除対象にする</label>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={handleManualAdd} style={{
              background: "#C9A96E", color: "#0a0a0a", border: "none",
              borderRadius: 8, padding: "12px 24px", fontSize: 13, fontWeight: 700, cursor: "pointer",
            }}>保存</button>
            <button onClick={() => { setForm(EMPTY_FORM); setPreviewUrl(null); setShowForm(false); }} style={{
              background: "none", color: "#666", border: "1px solid #333",
              borderRadius: 8, padding: "12px 24px", fontSize: 13, cursor: "pointer",
            }}>キャンセル</button>
          </div>
        </div>
      )}

      {/* 検索結果件数 */}
      {searchQuery && (
        <div style={{ fontSize: 12, color: "#555", marginBottom: 12 }}>
          「{searchQuery}」の検索結果：{filtered.length}件
        </div>
      )}

      {/* 領収書一覧 */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", color: "#333" }}>
          {searchQuery ? "検索結果がありません" : filterCat === "すべて" ? "まだレシートがありません" : `${filterCat}の記録がありません`}
        </div>
      ) : filtered.map(r => {
        const cfg = CATEGORIES[r.category] || CATEGORIES["その他経費"];
        return (
          <div key={r.id}
            onClick={() => setSelectedReceipt(r)}
            style={{
              background: "#111", borderRadius: 12,
              border: `1px solid ${cfg.color}33`,
              borderLeft: `3px solid ${cfg.color}`,
              padding: "16px 20px", marginBottom: 8,
              display: "flex", alignItems: "center", gap: 16,
              cursor: "pointer",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#161616"}
            onMouseLeave={e => e.currentTarget.style.background = "#111"}
          >
            <div style={{
              width: 52, height: 52, borderRadius: 8, flexShrink: 0,
              background: cfg.bg, display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: 22, overflow: "hidden",
            }}>
              {r.imageBase64
                ? <img src={r.imageBase64} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : cfg.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, color: "#ddd" }}>
                {searchQuery
                  ? r.vendor?.split(new RegExp(`(${searchQuery})`, "gi")).map((part, i) =>
                      part.toLowerCase() === searchQuery.toLowerCase()
                        ? <mark key={i} style={{ background: "#C9A96E33", color: "#C9A96E", borderRadius: 2 }}>{part}</mark>
                        : part
                    )
                  : r.vendor}
              </div>
              <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>
                {r.date} · <span style={{ color: cfg.color }}>{cfg.icon} {r.category}</span>
                {r.description && ` · ${r.description}`}
              </div>
            </div>
            <div style={{ fontSize: 18, color: cfg.color, marginRight: 12 }}>{formatYen(r.amount)}</div>
            <button onClick={e => { e.stopPropagation(); deleteReceipt(r.id); }} style={{
              background: "none", border: "1px solid #C96E6E33", color: "#C96E6E",
              borderRadius: 6, padding: "6px 12px", fontSize: 11, cursor: "pointer",
            }}>削除</button>
          </div>
        );
      })}
    </>
  );
}