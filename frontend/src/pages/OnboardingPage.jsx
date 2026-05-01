const INDUSTRIES = [
  {
    id: "engineer",
    label: "エンジニア・IT",
    icon: "💻",
    desc: "システム開発・Web制作・フリーランスエンジニア",
    categories: ["通信費", "消耗品費", "旅費交通費", "その他経費"],
    tips: [
      "PC・周辺機器は消耗品費で経費になります",
      "自宅兼事務所の家賃は按分して地代家賃に計上できます",
      "技術書・オンライン学習費は新聞図書費として経費になります",
      "クラウドサービス・SaaS料金は通信費に計上できます",
    ],
  },
  {
    id: "designer",
    label: "デザイナー・クリエイター",
    icon: "🎨",
    desc: "グラフィック・UI/UX・イラスト・動画制作",
    categories: ["消耗品費", "通信費", "広告宣伝費", "その他経費"],
    tips: [
      "Adobe・Figmaなどのサブスク料金は全額経費になります",
      "撮影機材・照明機器は工具器具備品として経費になります",
      "ポートフォリオサイトの費用は広告宣伝費に計上できます",
      "フォント・素材購入費は消耗品費として経費になります",
    ],
  },
  {
    id: "youtuber",
    label: "YouTuber・インフルエンサー",
    icon: "🎥",
    desc: "動画配信・SNS・コンテンツクリエイター",
    categories: ["消耗品費", "広告宣伝費", "旅費交通費", "接待交際費"],
    tips: [
      "撮影機材・マイク・照明は全額経費になります",
      "企画のための体験・取材費は経費として計上できます",
      "コラボ相手との食事は接待交際費になります",
      "衣装・小道具は撮影目的なら経費になります",
    ],
  },
  {
    id: "consultant",
    label: "コンサルタント・士業",
    icon: "💼",
    desc: "経営・マーケ・税理士・弁護士・社労士",
    categories: ["旅費交通費", "接待交際費", "通信費", "地代家賃"],
    tips: [
      "クライアントとの会食は接待交際費として経費になります",
      "資格維持費・研修費は研修教育費として経費になります",
      "名刺・パンフレット作成費は広告宣伝費になります",
      "移動費・交通費は全額経費として計上できます",
    ],
  },
  {
    id: "shop",
    label: "飲食・小売・サービス",
    icon: "🏪",
    desc: "飲食店・物販・美容・サロン・教室",
    categories: ["消耗品費", "水道光熱費", "地代家賃", "広告宣伝費"],
    tips: [
      "仕入れ原価は売上原価として経費になります",
      "店舗の家賃・光熱費は全額経費として計上できます",
      "ユニフォーム・制服は消耗品費として経費になります",
      "チラシ・SNS広告費は広告宣伝費に計上できます",
    ],
  },
  {
    id: "other",
    label: "その他・フリーランス",
    icon: "✨",
    desc: "上記以外・複数の仕事を持つ方",
    categories: ["その他経費", "旅費交通費", "通信費", "消耗品費"],
    tips: [
      "事業に関係する支出は原則すべて経費になります",
      "按分（事業用と私用の割合）を意識して記録しましょう",
      "領収書は7年間保管する義務があります",
      "青色申告にすると最大65万円の特別控除が受けられます",
    ],
  },
];

export { INDUSTRIES };

export function OnboardingPage({ onComplete }) {
  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a0a",
      color: "#e8e0d0", fontFamily: "sans-serif",
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "48px 24px",
    }}>
      <div style={{ maxWidth: 720, width: "100%" }}>
        {/* ヘッダー */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>確</div>
          <h1 style={{ color: "#C9A96E", fontSize: 28, marginBottom: 12 }}>確定申告AI へようこそ</h1>
          <p style={{ color: "#555", fontSize: 14, lineHeight: 1.8 }}>
            あなたの業種に合わせた経費カテゴリと節税アドバイスを設定します<br />
            あとからいつでも変更できます
          </p>
        </div>

        {/* 業種グリッド */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginBottom: 32 }}>
          {INDUSTRIES.map(ind => (
            <button
              key={ind.id}
              onClick={() => onComplete(ind)}
              style={{
                background: "#111", border: "1px solid #C9A96E22",
                borderRadius: 16, padding: "24px 20px",
                cursor: "pointer", textAlign: "left",
                transition: "all 0.2s",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.border = "1px solid #C9A96E88";
                e.currentTarget.style.background = "#1a1208";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.border = "1px solid #C9A96E22";
                e.currentTarget.style.background = "#111";
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 12 }}>{ind.icon}</div>
              <div style={{ fontSize: 15, color: "#e8e0d0", fontWeight: 600, marginBottom: 6 }}>{ind.label}</div>
              <div style={{ fontSize: 12, color: "#555", lineHeight: 1.6 }}>{ind.desc}</div>
            </button>
          ))}
        </div>

        <div style={{ textAlign: "center", fontSize: 12, color: "#333" }}>
          選択した業種はあとから設定で変更できます
        </div>
      </div>
    </div>
  );
}