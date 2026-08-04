# E2Eテスト

このディレクトリには、ユーザー登録から登録データの一覧確認までを実ブラウザで検証するE2Eテストがあります。シナリオはCucumber.js、ブラウザ操作はPlaywright、実装言語はTypeScriptを使用しています。

## テストシナリオ

`features/user-registration.feature` で次の操作を検証します。

1. タイトル画面で「データ登録」を選択
2. シナリオ固有のユーザーデータを登録
3. タイトル画面へ戻り「登録データ表示」を選択
4. 登録した名前、年齢、電話番号、生年月日、登録日、更新日が一覧に表示されることを確認

テストデータの名前と電話番号には時刻から生成した値を使用するため、繰り返し実行しても既存データと重複しにくい構成です。

## 技術スタック

| 技術        | バージョン | 用途                                   |
| ----------- | ---------- | -------------------------------------- |
| TypeScript  | 6.0.3      | E2Eコードの実装と型チェック            |
| Playwright  | 1.62.1     | Chromiumの起動と画面操作・検証         |
| Cucumber.js | 13.2.0     | GherkinシナリオとStep Definitionの実行 |
| tsx         | 4.23.1     | TypeScriptをES Modulesとして実行       |
| Node.js     | 22推奨     | ローカル実行とGitHub Actionsの実行環境 |

## フォルダ・ファイル構成

| パス                                 | 役割                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------- |
| `features/`                          | Gherkin形式のFeatureファイルを配置します。                                 |
| `features/user-registration.feature` | 登録から一覧確認までの日本語シナリオです。                                 |
| `src/config/environment.ts`          | `.env` を読み込み、環境変数の型変換と妥当性検証を行います。                |
| `src/model/`                         | シナリオ内で使用するテストデータの型を定義します。                         |
| `src/page-objects/`                  | 画面ごとの操作と検証をPage Object Modelとして定義します。                  |
| `src/step-definitions/`              | Featureファイルの各ステップとPage Objectを結び付けます。                   |
| `src/support/world.ts`               | ブラウザ、ページ、登録データをシナリオ内で共有します。                     |
| `src/support/hooks.ts`               | シナリオ前後のブラウザ起動・終了と失敗時のスクリーンショットを制御します。 |
| `reports/`                           | CucumberのHTML・JSONレポート出力先です。                                   |
| `.env`                               | ヘッドレス、タイムゾーン、タイムアウト秒数を定義します。                   |
| `cucumber.mjs`                       | Feature、Step Definition、レポート形式を指定するCucumber設定です。         |
| `tsx-register.mjs`                   | CucumberからTypeScriptをES Modulesとして読み込むための設定です。           |
| `tsconfig.json`                      | TypeScriptのコンパイル・型チェック設定です。                               |
| `package.json`                       | 実行スクリプトと依存パッケージを定義します。                               |

## Page Object Model

| Page Object        | 対象画面           | 主な責務                                                         |
| ------------------ | ------------------ | ---------------------------------------------------------------- |
| `TitlePage`        | タイトル画面       | 画面表示の確認、登録画面・一覧画面への遷移                       |
| `RegistrationPage` | データ登録画面     | 入力、送信ボタンの活性確認、登録完了確認、タイトル画面へ戻る操作 |
| `DataListPage`     | 登録データ表示画面 | 登録したデータ行と全項目の表示確認                               |

Step Definitionには画面のセレクターや詳細操作を直接記述せず、Page Objectのメソッドを呼び出します。画面変更時の修正箇所をPage Objectへ集約するためです。

## 事前準備

- Node.js 22
- npm
- Docker Desktop
- `3000`、`8080`、`3306` ポートが利用可能であること

Node.jsのバージョンを確認します。

```powershell
node --version
```

Node.js 20ではCucumber.js 13を起動できないため、Node.js 22を使用してください。

## 環境変数

`e2e/.env` にローカルとCIで共通利用する設定を定義します。`src/config/environment.ts` がNode.js標準の `process.loadEnvFile()` でファイルを読み込み、`process.env` から各設定を取得します。

```dotenv
HEADLESS=true
TIMEZONE_ID=Asia/Tokyo
DEFAULT_TIMEOUT_SECONDS=30
```

| 環境変数                  | 設定内容                                                         | 設定例       |
| ------------------------- | ---------------------------------------------------------------- | ------------ |
| `HEADLESS`                | `true` ならブラウザを表示せず、`false` なら画面を表示します。    | `true`       |
| `TIMEZONE_ID`             | Playwrightのブラウザコンテキストに設定するIANAタイムゾーンです。 | `Asia/Tokyo` |
| `DEFAULT_TIMEOUT_SECONDS` | Cucumberの1ステップあたりのデフォルトタイムアウト秒数です。      | `30`         |

`HEADLESS` は `true` または `false`、`DEFAULT_TIMEOUT_SECONDS` は1以上の整数である必要があります。不正な値や未設定値がある場合は、テスト開始時にエラーで停止します。

PowerShellなどで同名の環境変数を指定した場合は、`.env` より実行環境の値が優先されます。`.env` にはパスワードやトークンなどの秘密情報を記載しないでください。

## ローカル実行方法

### 1. アプリケーションを起動

リポジトリのルートディレクトリで実行します。

```powershell
docker compose up --build --detach
docker compose ps
```

ブラウザで `http://localhost:3000` を開き、タイトル画面が表示されることを確認します。

### 2. E2Eの依存関係とブラウザを導入

```powershell
cd e2e
npm ci
npx playwright install chromium
```

Playwright更新後に「Executable doesn't exist」と表示された場合も、`npx playwright install chromium` を再実行します。

### 3. 型チェックとE2Eを実行

```powershell
npm run typecheck
npm test
```

デフォルト接続先は `http://localhost:3000` です。別環境を対象にする場合は、PowerShellで `BASE_URL` を指定します。

```powershell
$env:BASE_URL = "http://localhost:3000"
npm test
```

FeatureファイルとStep Definitionの対応だけを確認する場合は、ブラウザを起動せずにdry-runできます。

```powershell
npm test -- --dry-run
```

### 4. アプリケーションを停止

リポジトリのルートディレクトリへ戻って実行します。

```powershell
cd ..
docker compose down
```

テーブルと初期データも作り直す場合は、MySQLボリュームを削除します。

```powershell
docker compose down --volumes
```

## ブラウザを表示して実行する

通常は `.env` の `HEADLESS=true` によってヘッドレスモードで実行されるため、ブラウザ画面は表示されません。画面を表示する場合は `.env` を次のように変更します。

```dotenv
HEADLESS=false
```

ファイルを変更せず一時的に切り替える場合は、PowerShellで環境変数を上書きします。

```powershell
$env:HEADLESS = "false"
npm test
Remove-Item Env:HEADLESS -ErrorAction SilentlyContinue
```

## レポート

実行後、次のファイルが生成されます。

| ファイル                       | 内容                                     |
| ------------------------------ | ---------------------------------------- |
| `reports/cucumber-report.html` | ブラウザで確認できるHTMLレポート         |
| `reports/cucumber-report.json` | ツール連携や集計に使用できるJSONレポート |

シナリオ失敗時は、その時点の画面全体のスクリーンショットがレポートへ添付されます。レポートファイルはGit管理対象外です。

## トラブルシューティング

| 症状                                    | 確認・対応                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `ERR_REQUIRE_ESM` が発生する            | `node --version` を確認し、Node.js 22へ切り替えてから `npm ci` を実行します。                                            |
| `Executable doesn't exist` が発生する   | `npx playwright install chromium` を実行します。                                                                         |
| ブラウザが表示されない                  | `.env` の `HEADLESS=false`、または `$env:HEADLESS = "false"` を指定します。                                              |
| `ECONNREFUSED` や画面遷移のタイムアウト | `docker compose ps` と `docker compose logs` で3サービスの起動状態を確認します。                                         |
| ポートが使用中                          | `netstat -ano \| findstr :3000` などで使用プロセスを確認します。                                                         |
| npm依存関係の不整合                     | `package.json` を変更していない場合は `npm ci` で復元します。変更した場合は `npm install` でロックファイルも更新します。 |

## シナリオを追加する場合

1. `features/` にFeatureまたはシナリオを追加します。
2. 新しい画面操作が必要なら `src/page-objects/` にPage Objectまたはメソッドを追加します。
3. `src/step-definitions/` に対応するStep Definitionを追加します。
4. 必要な共有データを `E2EWorld` に追加します。
5. `npm run typecheck` と `npm test -- --dry-run` で定義漏れを確認してから、実ブラウザで実行します。

GitHub Actionsでの実行順序やArtifactの確認方法は [`.github/workflows/README.md`](../.github/workflows/README.md) を参照してください。
