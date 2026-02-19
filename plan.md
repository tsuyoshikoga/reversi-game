# オセロゲーム実装計画

## 概要
ブラウザで動作するオセロ（リバーシ）ゲームをHTML/CSS/JavaScriptで実装する。
まず2人対戦（同PC）の基本版を完成させ、その後に機能を拡張していく。

## フェーズ1: 基本版（完了）

### 実装内容
- 8×8のゲームボード描画
- 石の配置ロジック（有効手の判定・石のひっくり返し）
- 2人対戦モード（黒・白が交互に入力）
- 現在のターン表示
- スコア（石の数）表示
- ゲーム終了判定・勝敗表示
- リスタートボタン

---

## フェーズ2: アニメーション（現在のブランチ: add-animation-effects）

### 目標
石をひっくり返すとき、1秒かけてコインのように横向きにフリップするアニメーションを追加する。

### 実装方針

#### CSS（style.css）
`scaleX` を使ったコインフリップ風アニメーション。CSS Keyframes で色の切り替えも同時に行う。

```css
@keyframes flip-to-black {
  0%   { transform: scaleX(1);    background: /* white */ }
  49%  { transform: scaleX(0.01); background: /* white */ }
  50%  { transform: scaleX(0.01); background: /* black */ }
  100% { transform: scaleX(1);    background: /* black */ }
}
/* flip-to-white も同様 */
```

#### game.js の変更点
1. `animating` フラグを追加し、アニメーション中のクリックを無効化
2. `placeStone` を以下の流れに変更：
   - 置いた石だけ即座に board モデルへ反映・描画
   - ひっくり返す石は **まだモデルを更新しない**
   - DOM から対象セルの stone 要素を取得し `flipping-to-black/white` クラスを付与
   - 500ms 後: board モデルのフリップ石を更新 + stone クラスを新色に差し替え
   - 1000ms 後: `animating = false`、`nextTurn()` 呼び出し

> セル要素の特定は `boardEl.children[r * 8 + c]` で O(1) アクセスできる。

### TODOs
1. style.css: `@keyframes flip-to-black` / `flip-to-white` 追加、`.stone.flipping-to-*` クラス追加
2. game.js: `animating` フラグ追加、`placeStone` をアニメーション対応に書き換え

---

## フェーズ3: 機能追加候補（後で追加）
- AIプレイヤー（ランダム → ミニマックス法など）
- 対局履歴・アンドゥ機能
- スコアランキング

## 技術方針
- 外部ライブラリなし（純粋なVanilla JS）
- レスポンシブ対応（PCブラウザで快適に遊べる）
- シンプルで読みやすいコード（AIエージェントとの連携を意識）

