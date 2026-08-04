# React / Next.js + Spring Boot / Doma 3 Sample

React・TypeScript・Next.jsのSPAから、Spring Boot 4とDoma 3で構築したAPIを通してMySQLへユーザー情報を登録・表示するサンプルです。Docker Composeの初回起動時にテーブル作成とテストデータ2件の登録も行います。

## 使用技術

- フロントエンド: React 19 / TypeScript 6 / Next.js 16 / Vitest 4
- バックエンド: Java 21 / Spring Boot 4.1.0 / Doma 3.11.1 / JUnit 5
- E2E: TypeScript / Playwright / Cucumber.js
- データベース: MySQL 8.4
- 実行環境: Docker / Docker Compose

## 画面

- タイトル画面: データ登録・登録データ表示のメニュー
- データ登録画面: 名前、年齢、電話番号、生年月日（YYYYMMDD）の入力と登録
- 登録データ表示画面: DBに保存された全項目の表形式表示

登録画面の送信ボタンは、全項目を入力した場合だけ有効になります。

## Dockerで起動

```bash
docker compose up --build
```

起動後は次のURLを利用できます。

| 対象            | URL                             |
| --------------- | ------------------------------- |
| フロントエンド  | http://localhost:3000           |
| バックエンドAPI | http://localhost:8080/api/users |
| MySQL           | localhost:3306                  |

フロントエンドの `/api/users` はNext.js Route Handlerがバックエンドへ中継します。

## API

### ユーザー登録

```bash
curl -i -X POST http://localhost:8080/api/users \
  -H 'Content-Type: application/json' \
  -d '{"name":"山田 太郎","age":29,"phoneNumber":"090-1234-5678","birthDate":"19960810"}'
```

レスポンス例:

```json
{
  "id": 3,
  "name": "山田 太郎",
  "age": 29,
  "phoneNumber": "090-1234-5678",
  "birthDate": "19960810",
  "registeredAt": "2026-08-01T12:00:00",
  "updatedAt": "2026-08-01T12:00:00"
}
```

### 登録済みユーザーの取得

```bash
curl http://localhost:8080/api/users
```

## DB初期化

MySQL公式イメージがデータボリュームの初回作成時に、次のSQLを順番に実行します。

1. `docker/mysql/init/001-schema.sql`: `users` テーブルを作成
2. `docker/mysql/init/002-data.sql`: テストデータを2件登録

`users` テーブルには、ID、名前、年齢、電話番号、生年月日、登録日、更新日を保存します。IDは自動採番、登録日・更新日はMySQLの `CURRENT_TIMESTAMP` が初期値です。

初期化SQLを再実行するときは、データボリュームを削除してから起動します。

```bash
docker compose down --volumes
docker compose up --build
```

## ローカル開発と単体テスト

バックエンド:

```bash
mvn test
mvn spring-boot:run
```

フロントエンド:

```bash
cd frontend
npm ci
npm test
npm run dev
```

フロントエンドだけをローカル起動する場合は、バックエンドを `http://localhost:8080` で起動してください。別URLを利用するときは `BACKEND_URL` を指定できます。

## E2Eテスト

`e2e` 配下に、PlaywrightとCucumber.jsを組み合わせたTypeScriptのシナリオテストを配置しています。画面操作はPage Object Modelで、タイトル画面、データ登録画面、登録データ表示画面ごとに分離しています。

テストでは次の操作を実ブラウザで確認します。

1. タイトル画面からデータ登録画面へ遷移
2. シナリオ固有のユーザーデータを登録
3. タイトル画面へ戻り、登録データ表示画面へ遷移
4. 登録した全項目が一覧に表示されることを検証

Docker Composeでアプリケーションを起動してから実行します。

```bash
docker compose up --build --detach

cd e2e
npm ci
npx playwright install chromium
npm test
```

接続先を変更する場合は `BASE_URL` を指定します。失敗時のスクリーンショットはCucumberレポートへ添付され、HTMLとJSONのレポートが `e2e/reports` に生成されます。

フォルダ構成、Page Object Model、ヘッドレス／画面表示の切り替え、トラブルシューティングは [`e2e/README.md`](e2e/README.md) を参照してください。

## CI

GitHub Actionsで次を検証します。

- JUnit 5によるバックエンド単体テスト
- Vitestによるフロントエンド単体テスト
- Next.js本番ビルド
- Docker Composeによるフロントエンド・バックエンド・MySQLのビルドと起動
- Playwright＋Cucumber.jsによるE2Eテストとレポート保存

各ジョブ、実行順序、使用Action、失敗時の確認方法は [`.github/workflows/README.md`](.github/workflows/README.md) を参照してください。

## Raspberry Pi 5へのデプロイ

Actions画面から手動でデプロイワークフローを開始できます。`main` のビルド、単体テスト、E2Eがすべて成功した場合だけ、ARM64のself-hosted runnerを使用してRaspberry Pi 5へDocker Compose環境をデプロイします。

スマートフォンからはTailscale Serve経由でアクセスします。Raspberry Pi、GitHub Actions runner、Environment secrets、Tailscaleの設定方法は [`deploy/README.md`](deploy/README.md) を参照してください。
