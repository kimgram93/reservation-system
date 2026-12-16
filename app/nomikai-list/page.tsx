
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Nomikai = {
  id: number;
  name: string;
  room: string | null;
  responsible: string | null;
  date: string | null;
  time: string | null;
  description: string | null;
  tags: string[] | null;
};

export default function Home() {
  const [nomikais, setNomikais] = useState<Nomikai[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchNomikais = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      console.log("Supabase取得開始");

      const { data, error } = await supabase
        .from("nomikai")
        .select("*");

      console.log("Supabase data:", data);
      console.log("Supabase error:", error);

      if (error) {
        throw error;
      }

      setNomikais(data ?? []);

    } catch (error) {
      console.error("飲み会取得エラー:", error);
      setNomikais([]);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "データの取得に失敗しました。"
      );

    } finally {
      setLoading(false);
      console.log("読み込み処理終了");
    }
  };

  useEffect(() => {
    fetchNomikais();
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#E6E6E6",
        padding: "110px 20px 100px",
        fontFamily:
          "Arial, 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif",
      }}
    >
      {/* ヘッダー */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          boxSizing: "border-box",
          background: "#ffffff",
          padding: "40px 15px 10px",
          borderBottom: "8px solid #CBB824",
          zIndex: 1000,
        }}
      >
        <h1
          style={{
            margin: 0,
            color: "#000000",
            fontSize: "20px",
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          合宿飲み部屋リスト
        </h1>
      </header>

      <div style={{ maxWidth: "none", margin: "0 auto" }}>

        {/* 注意書き */}
        <div
          style={{
            width: "100%",
            minHeight: "70px",
            color: "#002ead",
            padding: "10px 0",
            fontSize: "13px",
          }}
        >
          ※ホテルの備品設備の破壊汚し行為、飲み会ルールを破る行為を発見次第、当人と関係している人含めて「夜間部屋からの外室禁止」などの罰則を与えることがあります。
        </div>

        {/* 日付 */}
        <div
          style={{
            fontSize: "15px",
            color: "#000000",
            marginBottom: "15px",
          }}
        >
          [{new Date().getMonth() + 1}月
          {new Date().getDate()}日]
        </div>

        {/* 再読み込み */}
        <button
          onClick={fetchNomikais}
          style={{
            marginBottom: "15px",
            padding: "8px 16px",
            border: "none",
            borderRadius: "8px",
            background: "#ffffff",
            color: "#333",
            cursor: "pointer",
          }}
        >
          更新する
        </button>

        {/* 読み込み中 */}
        {loading && (
          <div
            style={{
              background: "#fff",
              padding: "30px",
              borderRadius: "12px",
              textAlign: "center",
            }}
          >
            読み込み中...
          </div>
        )}

        {/* エラー */}
        {!loading && errorMessage && (
          <div
            style={{
              background: "#fef2f2",
              color: "#b91c1c",
              padding: "20px",
              borderRadius: "16px",
              marginBottom: "20px",
              wordBreak: "break-word",
            }}
          >
            <strong>データ取得エラー</strong>
            <p>{errorMessage}</p>
            <button onClick={fetchNomikais}>
              もう一度読み込む
            </button>
          </div>
        )}

        {/* データがない場合 */}
        {!loading &&
          !errorMessage &&
          nomikais.length === 0 && (
            <div
              style={{
                background: "#fff",
                padding: "40px",
                borderRadius: "16px",
                textAlign: "center",
                color: "#666",
              }}
            >
              <p>まだ飲み会が登録されていません。</p>

              <Link
                href="/nomikai-yoyaku"
                style={{
                  color: "#2563eb",
                  fontWeight: "700",
                }}
              >
                最初の飲み会を登録する
              </Link>
            </div>
          )}

        {/* 飲み会リスト */}
        {!loading &&
          !errorMessage &&
          nomikais.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: "12px",
              }}
            >
              {nomikais.map((nomikai) => (
                <div
                  key={nomikai.id}
                  style={{
                    position: "relative",
                    width: "100%",
                    minHeight: "180px",
                    boxSizing: "border-box",
                    background: "white",
                    padding: "20px 24px",
                    borderRadius: "3px",
                    boxShadow: "0 3px 4px rgba(0,0,0,0.30)",
                  }}
                >
                  {/* 黄色の装飾 */}
                  <div
                    style={{
                      position: "absolute",
                      left: "20px",
                      top: 0,
                      bottom: 0,
                      width: "15px",
                      background:
                        "linear-gradient(to top left, #ffe100, #fffad3)",
                    }}
                  />

                  <div
                    style={{
                      position: "relative",
                      padding: "0 20px",
                      color: "#444",
                      left: "10px",
                      fontSize: "14px",
                    }}
                  >
                    {nomikai.responsible && (
                      <div>{nomikai.responsible}</div>
                    )}
                  </div>

                  {/* タグ */}
                  {nomikai.tags &&
                    nomikai.tags.length > 0 && (
                      <div
                        style={{
                          position: "relative",
                          left: "30px",
                          top: "8px",
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "6px",
                        }}
                      >
                        {nomikai.tags.map((tag, index) => (
                          <span
                            key={`${tag}-${index}`}
                            style={{
                              padding: "1px 10px",
                              borderRadius: "20px",
                              background: "#fef2db",
                              color: "#ca9d20",
                              fontSize: "9px",
                              fontWeight: "700",
                            }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                  {/* 飲み会名 */}
                  <h2
                    style={{
                      position: "relative",
                      padding: "25px 30px 0",
                      letterSpacing: "2px",
                      fontWeight: "bold",
                      fontSize: "26px",
                      marginBottom: "15px",
                    }}
                  >
                    {nomikai.name}
                  </h2>

                  {/* 説明 */}
                  {nomikai.description && (
                    <div
                      style={{
                        position: "relative",
                        marginTop: "-5px",
                        left: "30px",
                        padding: "10px 0 20px",
                        color: "#555",
                        lineHeight: "1.6",
                        fontSize: "12px",
                      }}
                    >
                      - {nomikai.description} -
                    </div>
                  )}

                  {/* 部屋・時間 */}
                  <div
                    style={{
                      position: "relative",
                      display: "grid",
                      justifyContent: "end",
                      paddingRight: "10px",
                      color: "#444",
                      fontSize: "14px",
                    }}
                  >
                    {nomikai.room && (
                      <div>
                        <strong>部屋：</strong>
                        {nomikai.room}
                      </div>
                    )}

                    {nomikai.time && (
                      <div>
                        <strong>時間：</strong>
                        {nomikai.time}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>

      {/* 右下の追加ボタン */}
      <Link
        href="/nomikai-yoyaku"
        style={{
          position: "fixed",
          right: "20px",
          bottom: "40px",
          zIndex: 1000,
          background: "#CBB824",
          color: "white",
          padding: "14px 20px",
          borderRadius: "50px",
          textDecoration: "none",
          fontWeight: "bold",
          fontSize: "32px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
        }}
      >
        ＋
      </Link>
    </main>
  );
}
