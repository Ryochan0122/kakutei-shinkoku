import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export function useReceipts() {
  // 選択中の年度(localStorage保存)
  const [year, setYear] = useState(() => {
    return Number(localStorage.getItem("selectedYear")) || new Date().getFullYear();
  });

  // 領収書データ
  const [receipts, setReceipts] = useState([]);

  // 年間所得
  const [income, setIncomeState] = useState(0);

  // ローディング状態
  const [loading, setLoading] = useState(true);

  // 年度が変わったらlocalStorageに保存
  useEffect(() => {
    localStorage.setItem("selectedYear", String(year));
  }, [year]);

  // 領収書と所得をSupabaseから取得
  useEffect(() => {
    fetchReceipts();
    fetchIncome();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year]); // yearが変わったら再取得

  // 領収書を取得する関数
  const fetchReceipts = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("receipts")
        .select("*")
        .eq("user_id", user.id) // 自分のデータだけ取得
        .eq("year", year)
        .order("date", { ascending: false });

      if (error) {
        console.error("領収書取得エラー:", error);
        setReceipts([]);
      } else if (data) {
        // Supabaseのsnake_caseをcamelCaseに変換
        // image_urlがあれば公開URLを取得
        const receiptsWithImages = await Promise.all(
          data.map(async (r) => {
            let imageUrl = null;
            if (r.image_url) {
              // Storageパスから公開URLを取得
              const { data: publicUrlData } = supabase.storage
                .from("receipt-images")
                .getPublicUrl(r.image_url);
              imageUrl = publicUrlData?.publicUrl || null;
            }
            return {
              id: r.id,
              vendor: r.vendor,
              amount: r.amount,
              date: r.date,
              category: r.category,
              description: r.description,
              tax_deductible: r.tax_deductible,
              imageBase64: imageUrl, // 公開URLをセット
              year: r.year,
            };
          })
        );
        setReceipts(receiptsWithImages);
      }
    } catch (err) {
      console.error("予期しないエラー:", err);
      setReceipts([]);
    } finally {
      setLoading(false);
    }
  };

  // 所得を取得する関数
  const fetchIncome = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("incomes")
        .select("amount")
        .eq("user_id", user.id) // 自分のデータだけ取得
        .eq("year", year)
        .maybeSingle(); // 0件または1件を取得(エラーにならない)

      if (error) {
        console.error("所得取得エラー:", error);
        setIncomeState(0);
      } else {
        setIncomeState(data?.amount || 0);
      }
    } catch (err) {
      console.error("予期しないエラー:", err);
      setIncomeState(0);
    }
  };

  // Base64文字列からFileオブジェクトに変換
  const base64ToFile = (base64String, filename) => {
    const arr = base64String.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  // 画像をStorageにアップロード
  const uploadImage = async (imageBase64) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // ファイル名を生成(ユーザーID/タイムスタンプ.jpg)
      const timestamp = Date.now();
      const filename = `${user.id}/${timestamp}.jpg`;

      // Base64をFileに変換
      const file = base64ToFile(imageBase64, filename);

      // Storageにアップロード
      const { data, error } = await supabase.storage
        .from("receipt-images")
        .upload(filename, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        console.error("画像アップロードエラー:", error);
        return null;
      }

      // アップロードしたパスを返す
      return data.path;
    } catch (err) {
      console.error("予期しないエラー:", err);
      return null;
    }
  };

  // 領収書を追加
  const addReceipt = async (receipt) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("ログインが必要です");
        return;
      }

      // 画像がある場合はStorageにアップロード
      let imagePath = null;
      if (receipt.imageBase64) {
        imagePath = await uploadImage(receipt.imageBase64);
        if (!imagePath) {
          alert("画像のアップロードに失敗しました");
          return;
        }
      }

      const { data, error } = await supabase
        .from("receipts")
        .insert({
          user_id: user.id,
          vendor: receipt.vendor,
          amount: receipt.amount,
          date: receipt.date,
          category: receipt.category,
          description: receipt.description || "",
          tax_deductible: receipt.tax_deductible,
          image_url: imagePath, // Storageのパスを保存
          year: year,
        })
        .select()
        .single();

      if (error) {
        console.error("領収書追加エラー:", error);
        alert("領収書の追加に失敗しました");
        return;
      }

      if (data) {
        // 公開URLを取得
        let imageUrl = null;
        if (data.image_url) {
          const { data: publicUrlData } = supabase.storage
            .from("receipt-images")
            .getPublicUrl(data.image_url);
          imageUrl = publicUrlData?.publicUrl || null;
        }

        // 画面に即座に反映
        setReceipts(prev => [{
          id: data.id,
          vendor: data.vendor,
          amount: data.amount,
          date: data.date,
          category: data.category,
          description: data.description,
          tax_deductible: data.tax_deductible,
          imageBase64: imageUrl, // 公開URLをセット
          year: data.year,
        }, ...prev]);
      }
    } catch (err) {
      console.error("予期しないエラー:", err);
      alert("領収書の追加に失敗しました");
    }
  };

  // 領収書を削除
  const deleteReceipt = async (id) => {
    try {
      // 削除する領収書を取得
      const receiptToDelete = receipts.find(r => r.id === id);
      
      // 画像がある場合はStorageからも削除
      if (receiptToDelete?.imageBase64) {
        // 公開URLからパスを抽出
        const { data } = await supabase
          .from("receipts")
          .select("image_url")
          .eq("id", id)
          .single();
        
        if (data?.image_url) {
          await supabase.storage
            .from("receipt-images")
            .remove([data.image_url]);
        }
      }

      const { error } = await supabase
        .from("receipts")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("領収書削除エラー:", error);
        alert("領収書の削除に失敗しました");
        return;
      }

      // 画面から即座に削除
      setReceipts(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error("予期しないエラー:", err);
      alert("領収書の削除に失敗しました");
    }
  };

  // 領収書を更新
  const updateReceipt = async (updated) => {
    try {
      const { error } = await supabase
        .from("receipts")
        .update({
          vendor: updated.vendor,
          amount: updated.amount,
          date: updated.date,
          category: updated.category,
          description: updated.description || "",
          tax_deductible: updated.tax_deductible,
        })
        .eq("id", updated.id);

      if (error) {
        console.error("領収書更新エラー:", error);
        alert("領収書の更新に失敗しました");
        return;
      }

      // 画面に即座に反映
      setReceipts(prev => prev.map(r => r.id === updated.id ? updated : r));
    } catch (err) {
      console.error("予期しないエラー:", err);
      alert("領収書の更新に失敗しました");
    }
  };

  // 所得を設定
  const setIncome = async (amount) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("ログインが必要です");
        return;
      }

      setIncomeState(amount);

      const { error } = await supabase
        .from("incomes")
        .upsert({
          user_id: user.id,
          year: year,
          amount: amount,
        }, {
          onConflict: "user_id,year" // 既存レコードがあれば更新
        });

      if (error) {
        console.error("所得設定エラー:", error);
        alert("所得の保存に失敗しました");
      }
    } catch (err) {
      console.error("予期しないエラー:", err);
      alert("所得の保存に失敗しました");
    }
  };

  // 経費控除対象の合計金額を計算
  const totalExpenses = receipts
    .filter(r => r.tax_deductible)
    .reduce((sum, r) => sum + r.amount, 0);

  return {
    receipts,
    income,
    setIncome,
    addReceipt,
    deleteReceipt,
    updateReceipt,
    totalExpenses,
    year,
    setYear,
    loading,
  };
}