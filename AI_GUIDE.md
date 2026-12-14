# AI 向け編集ガイド（ミニゲーム追加・更新マニュアル）

このリポジトリは **GitHub Pages** で静的公開されるミニゲーム集ポータルです。
既存のミニゲームを追加・差し替えするときは、以下のルールに従って作業してください。

---

## 絶対ルール（壊さないための注意点）

1. **`games/schoolgirls/` の中身は変更・削除しないこと**（ビルド済みの Live2D 風アバタースタジオ本体です）。
2. **すべてのパスは相対パス（`./`）で書くこと**
   - GitHub Pages は `https://<user>.github.io/<repo-name>/` のような **サブパス配下** で配信されます。
   - `/assets/...` や `/images/...` のような先頭スラッシュの絶対パスは **404 になる** ため、必ず `./assets/...` や相対パスを使ってください。
   - Vite / React / Next.js 等でビルドしたゲームを持ち込む場合は、必ず `base: './'`（例：`vite build --base=./`）でビルドした静的ファイル一式を `games/<slug>/` に配置してください。
3. **ビルド不要の静的サイト構成を維持すること**
   - リポジトリのルート直下がそのまま GitHub Pages の公開ルートです（`.nojekyll` 配置済み）。
   - トップページ（`index.html`）や `play.html` に特別なビルド手順を持ち込まず、純粋な HTML / CSS / JS で動作する状態を保ってください。

---

## 新しいミニゲームを追加（または `game-1` / `game-2` を差し替え）する手順

### Step 1. ゲームのファイル一式を配置する

`games/` 配下に半角英数字のスラッグ名フォルダを作り、その中に `index.html` と必要アセット一式を入れます。

```text
games/
├── schoolgirls/         ← 既存（触らない）
├── my-puzzle-game/      ← 追加例1（index.html + js/css/images）
└── my-rhythm-game/      ← 追加例2（index.html + js/css/images）
```

> **サムネイル画像がある場合**：`assets/<slug>-thumb.png`（推奨 16:9 / 1200×675 または 800×450）に配置するとトップページのカードがきれいに表示されます。

### Step 2. `games.json` を更新する

ルート直下の `games.json` にある `games` 配列の `game-1` / `game-2` エントリを書き換える（または末尾に新規オブジェクトを追加する）だけで、トップページとプレイヤーに自動反映されます。

```json
{
  "id": "my-puzzle-game",
  "title": "ゲームのタイトル",
  "subtitle": "ひとことサブタイトル",
  "description": "ゲーム内容の短い説明文（2〜3行程度）。",
  "category": "パズル",
  "badge": "NEW",
  "accent": "amber",
  "status": "playable",
  "featured": false,
  "launchMode": "player",
  "url": "./games/my-puzzle-game/index.html",
  "thumbnail": "./assets/my-puzzle-game-thumb.png",
  "icon": "🧩",
  "tags": ["パズル", "ハイスコア", "スマホ対応"]
}
```

#### `games.json` フィールド仕様

| フィールド | 必須 | 説明 |
| --- | --- | --- |
| `id` | 必須 | URL の `?game=<id>` に使われる一意なスラッグ（半角英数字・ハイフン） |
| `title` | 必須 | ゲーム名 |
| `subtitle` | 任意 | カードのタイトル下に表示する短い副題 |
| `description` | 必須 | カードの説明文 |
| `category` | 推奨 | トップページのカテゴリ絞り込みタブに使われます（例：`アクション`, `パズル`, `ふれあい`） |
| `badge` | 任意 | サムネイル左上のバッジ（例：`NEW`, `人気`, `おすすめ`） |
| `accent` | 任意 | カードの配色アクセント（`pink` / `sky` / `amber` / `mint`） |
| `status` | 必須 | `"playable"`（公開・遊べる）または `"coming_soon"`（準備中表示） |
| `featured` | 任意 | `true` にするとトップ上部の大型ピックアップ枠に表示（通常は1件のみ `true`） |
| `launchMode` | 推奨 | `"player"`（`play.html` の共通上部バー付き iframe で起動・推奨）または `"direct"`（直接リンク遷移。iframe 非対応の外部サイト等に利用） |
| `url` | 必須 | ゲームの起動先（相対パス `./games/<slug>/index.html` または外部 `https://...` URL） |
| `thumbnail` | 任意 | サムネイル画像パス（空文字 `""` にすると `icon` の絵文字プレースホルダーが表示されます） |
| `tags` | 任意 | ハッシュタグ表示用の文字列配列（2〜4個推奨） |
| `openInNewTab` | 任意 | `true` にすると別タブで開く（外部リンク向け） |

---

## Step 3. ローカル動作確認チェックリスト

変更後、必ず以下を確認してから `git commit` & `git push` してください：

1. ルートで `python3 -m http.server 8080` を起動し、`http://127.0.0.1:8080/` を開く。
2. トップページのヘッダー右上の `X / Y OPEN` 件数が更新され、追加したゲームのカードが表示されていること。
3. カードの **「あそぶ ▶」** をクリックして `play.html?game=<id>`（または直リンク）でゲームが正常に起動し、ブラウザのコンソールエラー・画像 404 が 0 件であること。
4. スマホ幅（390px 前後）でも画面崩れがないこと。
5. `games/schoolgirls/`（放課後アバタースタジオ）が引き続き正常に動作すること。
