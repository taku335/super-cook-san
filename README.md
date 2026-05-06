# super-cook-san

GitHub Pagesで公開できるブラウザゲーム「スーパーコックさん」です。ボンバーマン風のグリッド型アクションをベースに、次元スコップで土を掘り、食材を集めて料理図鑑を埋めます。

## 開発

```bash
npm install
npm run dev
```

ローカルでは `http://localhost:5173/super-cook-san/` を開きます。

## 操作

- WASD / 矢印: 移動
- Space: 次元スコップ設置
- Enter: 決定
- ESC: 戻る / 図鑑
- Nintendo Switch Proコントローラー: 左スティック / 十字キーで移動、Aでスコップ、+で決定、Bでキャンセル

## 構成

- `src/game`: ワールド生成、掘削、食材回収、動物AI、料理判定
- `src/input`: キーボードとGamepad APIの共通入力抽象化
- `src/render`: Canvas描画
- `src/scenes`: タイトル、ゲーム、料理完成、図鑑、ゲームオーバー
- `src/data`: 食材、レシピ、ステージのJSONデータ

## GitHub Pagesデプロイ

1. GitHub repository settingsのPagesでSourceを「GitHub Actions」に設定します。
2. `main` にpushすると `.github/workflows/deploy.yml` が `npm ci` と `npm run build` を実行します。
3. `dist` がPages artifactとして公開されます。

Viteの `base` は `/super-cook-san/` に設定済みです。

## 検証

```bash
npm run test
npm run build
npm run preview
```
