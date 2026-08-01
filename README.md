# Spring Boot 4 + Doma 3 + MySQL Sample

Spring Boot 4とDoma 3を使い、JSONで受け取ったユーザー情報をMySQLへ登録する最小サンプルです。
Docker Composeの初回起動時にテーブルを作成し、確認用データを2件登録します。

## 使用技術

- Java 21
- Spring Boot 4.1.0
- Doma 3.11.1 / Doma Spring Boot 3.0.0
- MySQL 8.4
- Maven
- Docker / Docker Compose

## 起動方法

~~~bash
docker compose up --build
~~~

起動後、アプリケーションは http://localhost:8080、MySQLは localhost:3306 で待ち受けます。
Dockerイメージのビルド中に mvn clean package が実行されるため、単体テストも同時に実行されます。

## API

### ユーザー登録

~~~bash
curl -i -X POST http://localhost:8080/api/users \
  -H 'Content-Type: application/json' \
  -d '{"name":"Taro Yamada","email":"taro@example.com"}'
~~~

レスポンス例:

~~~json
{
  "id": 3,
  "name": "Taro Yamada",
  "email": "taro@example.com",
  "createdAt": "2026-08-01T12:00:00.000000"
}
~~~

### 登録済みユーザーの確認

~~~bash
curl http://localhost:8080/api/users
~~~

初回起動時には次のデータが登録されています。

- Sample User / sample@example.com
- Doma User / doma@example.com

## DB初期化

MySQL公式イメージが初回起動時に次のSQLを順番に実行します。

1. docker/mysql/init/001-schema.sql: usersテーブルを作成
2. docker/mysql/init/002-data.sql: テストデータを登録

初期化SQLはMySQLのデータボリュームが空の場合だけ実行されます。SQLを変更して再実行する場合は、次のコマンドでボリュームを削除してから起動してください。

~~~bash
docker compose down -v
docker compose up --build
~~~

## 単体テスト

JDK 21とMavenがローカルにある場合は次のコマンドで実行できます。

~~~bash
mvn test
~~~

- UserControllerTest: POSTされたJSONとHTTP 201レスポンスを確認
- UserServiceTest: Doma DAOのinsert呼び出しとレスポンス変換を確認

## CI

Java CIワークフローでは、Java 21で単体テストを実行した後、Docker ComposeでアプリとMySQLを起動します。
初期データの取得とPOST APIによる新規登録までをスモークテストで確認します。
