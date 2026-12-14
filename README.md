# 放課後ミニゲームカフェ（minigame-arcade）

GitHub Pages でそのまま公開できる、明るくポップな学園カフェ風のミニゲーム集ポータルです。

## 収録ゲーム

- **放課後アバタースタジオ（`games/schoolgirls/`）**：橘・七瀬・藤堂・白峰の4人を直接触って動かせる Live2D 風インタラクティブ 2D スタジオ
- **ミニゲーム #1 / #2**：既存のミニゲームを追加するための準備スロット（`games.json` を編集するだけで追加可能）

## フォルダ構成

```text
minigame-arcade/
├── index.html          # ミニゲーム集トップページ
├── play.html           # 共通ゲームプレイヤー（トップへ戻るバー・全画面対応）
├── games.json          # ゲーム一覧の設定ファイル（ここを編集するだけで反映）
├── assets/             # トップページ用 CSS / JS / サムネイル画像
├── games/
│   └── schoolgirls/    # 放課後アバタースタジオ（相対パスビルド済み）
├── AI_GUIDE.md         # 他のAIにミニゲームを追加してもらうための手順書
└── .nojekyll           # GitHub Pages 静的配信用
```

## ローカルで動作確認する方法

`games.json` を `fetch` で読み込むため、簡易 HTTP サーバー経由で開いてください：

```bash
python3 -m http.server 8080
```

ブラウザで `http://127.0.0.1:8080/` を開くとトップページが表示されます。

## 他のAIに既存ゲームを追加してもらう場合

別の AI（Claude Code / Cursor / Codex / Gemini など）にこのリポジトリを渡すときは、まず **[AI_GUIDE.md](./AI_GUIDE.md)** を読ませてください。
