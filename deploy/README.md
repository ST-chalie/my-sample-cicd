# Raspberry Pi 5への手動デプロイ

GitHub Actionsから手動でワークフローを開始し、ビルド、単体テスト、E2Eテストがすべて成功した場合だけ、Raspberry Pi 5へアプリケーションをデプロイします。スマートフォンからはTailscale Serveを経由してアクセスします。

## 全体構成

1. GitHub-hosted runnerでバックエンドUT、フロントエンドUT・ビルド、E2Eを実行
2. 成功した場合だけRaspberry Pi 5のself-hosted runnerへデプロイジョブを割り当て
3. Raspberry Pi 5でDocker Composeをビルド・起動
4. フロント画面とAPIの応答をヘルスチェック
5. Tailscale Serveがローカルの3000番ポートをtailnet内へHTTPS公開

デプロイはActions画面から手動実行した場合だけ開始され、`main` 以外のブランチを選択すると失敗します。

## 前提環境

- Raspberry Pi 5
- 64bit版Raspberry Pi OSまたはUbuntu Server（ARM64）
- Docker EngineとDocker Compose v2
- Tailscale
- GitHub Actions self-hosted runner

次のコマンドが成功することを確認します。

```bash
uname -m
docker version
docker compose version
tailscale version
```

`uname -m` は通常 `aarch64` と表示されます。

## 1. Dockerの準備

[Docker公式のRaspberry Pi OSまたはUbuntu向け手順](https://docs.docker.com/engine/install/)でDocker EngineとCompose pluginをインストールします。self-hosted runnerを実行するユーザーが、`sudo` なしでDockerを操作できるようにしてください。

```bash
sudo usermod -aG docker <runnerを実行するユーザー名>
```

グループ追加後はログインし直すか、Raspberry Piを再起動してから `docker info` を確認します。

## 2. self-hosted runnerの登録

GitHubで次の画面を開きます。

1. リポジトリの `Settings`
2. `Actions` → `Runners`
3. `New self-hosted runner`
4. OSに `Linux`、アーキテクチャに `ARM64` を選択

画面に表示されるコマンドをRaspberry Pi上で実行します。設定時の追加ラベルには `home-server` を指定してください。詳細は[GitHub公式のself-hosted runner追加手順](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners)を参照してください。

登録後、runnerディレクトリでサービスとして起動します。

```bash
sudo ./svc.sh install
sudo ./svc.sh start
sudo ./svc.sh status
```

GitHubのRunners画面で、次のラベルを持つrunnerが `Idle` になれば準備完了です。

- `self-hosted`
- `linux`
- `ARM64`
- `home-server`

## 3. GitHub EnvironmentとSecretsの登録

リポジトリの `Settings` → `Environments` から、`home-server` Environmentを作成します。Environment secretsとして次の3件を登録します。

| Secret                     | 用途                           | 設定例               |
| -------------------------- | ------------------------------ | -------------------- |
| `HOME_MYSQL_ROOT_PASSWORD` | MySQL rootパスワード           | 十分に長いランダム値 |
| `HOME_MYSQL_USER`          | アプリケーション用DBユーザー   | `sample_user`        |
| `HOME_MYSQL_PASSWORD`      | アプリケーション用DBパスワード | 十分に長いランダム値 |

Secretsが未設定の場合、デプロイジョブはコンテナを変更する前に失敗します。

データは `my-sample-cicd-home_mysql-data` Docker volumeへ保存されます。2回目以降のデプロイでもvolumeは削除されません。既存volume作成後にMySQLのSecretだけ変更してもDB内部のユーザー情報は自動更新されないため、パスワード変更時はMySQL側も同時に変更してください。

## 4. Tailscaleの設定

Raspberry Piとスマートフォンに[Tailscale](https://tailscale.com/download)をインストールし、同じtailnetへログインします。

Raspberry PiでフロントエンドをTailscale Serveへ登録します。この操作は初回だけ必要です。

```bash
sudo tailscale up
sudo tailscale serve --bg 3000
tailscale serve status
```

表示された `https://<端末名>.<tailnet名>.ts.net` をスマートフォンで開きます。スマートフォン側もTailscaleへ接続している必要があります。

ServeのHTTPS公開範囲と設定の詳細は[Tailscale Serve公式ドキュメント](https://tailscale.com/docs/features/tailscale-serve)を参照してください。ここではインターネット全体へ公開するFunnelは使用しません。

デプロイ環境では3000、8080、3306番ポートを `127.0.0.1` にだけ公開します。フロントエンド以外のポートがtailnetや自宅LANへ直接公開されることはありません。

## 5. 手動デプロイ

1. Pull Requestを `main` へマージ
2. GitHubの `Actions` を開く
3. `Home server deployment` を選択
4. `Run workflow` を押す
5. Branchに `main` を選び、実行する

処理順は次のとおりです。

1. mainブランチであることを確認
2. JUnit、Vitest、Next.jsビルドを実行
3. Docker Compose上でPlaywright・Cucumber E2Eを実行
4. Raspberry Piで `scripts/deploy-home.sh` を実行
5. `http://127.0.0.1:3000` と `/api/users` の応答を確認

CIまたはE2Eが失敗した場合、デプロイジョブは実行されません。

## 確認・トラブルシューティング

### runnerが待機状態のままになる

GitHubのRunners画面でrunnerがOnlineになっていることと、`home-server` ラベルが設定されていることを確認します。

### Dockerの権限エラーになる

runnerの実行ユーザーで次を実行できるか確認します。

```bash
docker info
docker compose ps
```

### コンテナの状態とログを確認する

self-hosted runnerのチェックアウトディレクトリで実行します。

```bash
COMPOSE_PROJECT_NAME=my-sample-cicd-home docker compose ps
COMPOSE_PROJECT_NAME=my-sample-cicd-home docker compose logs --tail=200
```

### スマートフォンから接続できない

```bash
curl http://127.0.0.1:3000
tailscale status
tailscale serve status
```

Raspberry Piとスマートフォンが同じtailnetに接続されていることも確認します。
