# GitHub Actionsワークフロー

このディレクトリでは、バックエンドの単体テスト、フロントエンドの単体テストとビルド、Docker Compose上でのE2Eテストを自動実行します。

## ファイル構成

| ファイル      | 概要                                                               |
| ------------- | ------------------------------------------------------------------ |
| `java-ci.yml` | Java、フロントエンド、E2Eを検証するメインワークフローです。        |
| `README.md`   | ワークフローの構成、各ジョブ、調査方法を説明するこのファイルです。 |

## 実行タイミング

`java-ci.yml` は次のタイミングで実行されます。

- `main`、`agent/**`、`feature/**` ブランチへのpush
- Pull Requestの作成・更新

GitHub Actionsに付与する権限は `contents: read` のみです。

## ジョブの実行順序

`backend-unit-test` と `frontend-test-and-build` は並列実行され、両方が成功した場合だけ `e2e-test` が実行されます。

| ジョブ                    | 主な処理                                                                                      | 成功条件                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `backend-unit-test`       | Java 21をセットアップし、`mvn -B -ntp test` を実行します。                                    | JUnit 5のテストがすべて成功すること                                   |
| `frontend-test-and-build` | Node.js 22で依存関係を復元し、VitestとNext.jsの本番ビルドを実行します。                       | `npm test` と `npm run build` が成功すること                          |
| `e2e-test`                | Chromiumを導入し、Docker Composeでアプリをビルド・起動して、CucumberのE2Eテストを実行します。 | TypeScript型チェック、アプリ起動確認、E2Eシナリオがすべて成功すること |

## `e2e-test` の処理内容

1. `e2e/package-lock.json` を使用して `npm ci` を実行
2. `npm run typecheck` でE2Eコードを型チェック
3. Playwright用のChromiumとLinux依存パッケージを導入
4. `docker compose config` でCompose設定を検証
5. `docker compose up --build --detach` でMySQL、バックエンド、フロントエンドをビルド・起動
6. フロント画面と初期データ取得APIが応答するまで待機
7. `e2e/.env` からヘッドレス、タイムゾーン、タイムアウト設定を読み込み、`BASE_URL=http://localhost:3000` を指定して `npm test` を実行
8. CucumberのHTML・JSONレポートを `cucumber-reports` Artifactとして7日間保存
9. 成否にかかわらずコンテナログを出力し、コンテナとボリュームを削除

## 使用しているGitHub Actions

| Action                       | 用途                                           |
| ---------------------------- | ---------------------------------------------- |
| `actions/checkout@v4`        | リポジトリをRunnerへチェックアウトします。     |
| `actions/setup-java@v4`      | Temurin Java 21とMavenキャッシュを設定します。 |
| `actions/setup-node@v4`      | Node.js 22とnpmキャッシュを設定します。        |
| `actions/upload-artifact@v4` | E2EのCucumberレポートを保存します。            |

## 失敗時の確認方法

1. GitHubの対象Pull Requestで「Checks」を開きます。
2. 失敗したジョブとステップを確認します。
3. E2E失敗時は `Run Cucumber E2E test` と `Show container logs` を確認します。
4. Actionsの実行結果にある `cucumber-reports` Artifactをダウンロードし、`cucumber-report.html` をブラウザで開きます。

E2E失敗時のスクリーンショットはCucumberレポートに添付されます。ローカルでの再現方法は [`e2e/README.md`](../../e2e/README.md) を参照してください。

## 変更時の注意点

- `package.json` を変更した場合は、対応する `package-lock.json` も `npm install` で更新します。
- 通常の依存関係復元には、ロックファイルを変更しない `npm ci` を使用します。
- Node.jsやJavaのバージョンを変更する場合は、Dockerfile、各 `package.json`、READMEとの整合性も確認します。
- E2Eの接続先やポートを変更した場合は、Compose設定、待機処理、`BASE_URL` をまとめて修正します。
