import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/api/analyze-receipt", async (req, res) => {
  const { imageBase64, mediaType } = req.body;

  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const result = await model.generateContent([
    {
      inlineData: { data: imageBase64, mimeType: mediaType }
    },
    `あなたは日本の確定申告の専門家です。レシートや領収書の画像を分析し、以下のJSON形式のみで回答してください（マークダウン不可）:
{"vendor":"店舗名","date":"YYYY-MM-DD","amount":金額数値,"category":"カテゴリ","description":"内容説明","tax_deductible":true}
カテゴリは必ず以下から選択: 接待交際費, 旅費交通費, 消耗品費, 通信費, 広告宣伝費, 水道光熱費, 地代家賃, その他経費`
  ]);

  const text = result.response.text();
  const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
  res.json(parsed);
});

app.listen(process.env.PORT, () => {
  console.log(`サーバー起動: http://localhost:${process.env.PORT}`);
});
