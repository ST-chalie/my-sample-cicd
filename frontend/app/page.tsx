"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Screen = "home" | "register" | "list";

type UserRecord = {
  id: number;
  name: string;
  age: number;
  phoneNumber: string;
  birthDate: string;
  registeredAt: string;
  updatedAt: string;
};

type UserForm = {
  name: string;
  age: string;
  phoneNumber: string;
  birthDate: string;
};

const emptyForm: UserForm = {
  name: "",
  age: "",
  phoneNumber: "",
  birthDate: "",
};

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const isFormComplete = useMemo(
    () => Object.values(form).every((value) => value.trim().length > 0),
    [form],
  );

  useEffect(() => {
    if (screen !== "list") {
      return;
    }

    const controller = new AbortController();
    const loadUsers = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await fetch("/api/users", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("登録データを取得できませんでした。");
        }
        setUsers((await response.json()) as UserRecord[]);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name !== "AbortError") {
          setError(loadError.message);
        }
      } finally {
        setIsLoading(false);
      }
    };

    void loadUsers();
    return () => controller.abort();
  }, [screen, reloadKey]);

  const moveTo = (nextScreen: Screen) => {
    setMessage("");
    setError("");
    setScreen(nextScreen);
  };

  const updateField = (field: keyof UserForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage("");
    setError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFormComplete || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          age: Number(form.age),
          phoneNumber: form.phoneNumber,
          birthDate: form.birthDate,
        }),
      });
      if (!response.ok) {
        throw new Error(
          "データを登録できませんでした。入力内容を確認してください。",
        );
      }

      const registeredUser = (await response.json()) as UserRecord;
      setMessage("ID " + registeredUser.id + " で登録しました。");
      setForm(emptyForm);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "データを登録できませんでした。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">SAMPLE USER CONSOLE</p>
          <h1>ユーザー管理</h1>
        </div>
        <span className="screen-badge">
          {screen === "home"
            ? "タイトル"
            : screen === "register"
              ? "データ登録"
              : "登録データ"}
        </span>
      </header>

      {screen === "home" && (
        <section className="panel home-panel" aria-labelledby="home-title">
          <div className="section-heading">
            <p className="section-number">01</p>
            <div>
              <h2 id="home-title">メニュー一覧</h2>
              <p>利用する機能を選択してください。</p>
            </div>
          </div>
          <div className="menu-grid">
            <button
              className="menu-card"
              type="button"
              onClick={() => moveTo("register")}
            >
              <span className="menu-icon" aria-hidden="true">
                ＋
              </span>
              <span>
                <strong>データ登録</strong>
                <small>新しいユーザー情報を登録します</small>
              </span>
              <span className="menu-arrow" aria-hidden="true">
                →
              </span>
            </button>
            <button
              className="menu-card"
              type="button"
              onClick={() => moveTo("list")}
            >
              <span className="menu-icon" aria-hidden="true">
                ≡
              </span>
              <span>
                <strong>登録データ表示</strong>
                <small>登録済みのユーザー情報を確認します</small>
              </span>
              <span className="menu-arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </section>
      )}

      {screen === "register" && (
        <section className="panel" aria-labelledby="register-title">
          <div className="panel-toolbar">
            <button
              className="back-button"
              type="button"
              onClick={() => moveTo("home")}
            >
              ← 戻る
            </button>
            <span>必須項目</span>
          </div>
          <div className="section-heading">
            <p className="section-number">02</p>
            <div>
              <h2 id="register-title">データを入力してください</h2>
              <p>すべての項目を入力すると送信ボタンが有効になります。</p>
            </div>
          </div>

          <form className="registration-form" onSubmit={submit}>
            <label>
              <span>名前</span>
              <input
                name="name"
                type="text"
                maxLength={100}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="例：山田 太郎"
                required
              />
            </label>
            <label>
              <span>年齢</span>
              <input
                name="age"
                type="number"
                min="0"
                max="150"
                value={form.age}
                onChange={(event) => updateField("age", event.target.value)}
                placeholder="例：29"
                required
              />
            </label>
            <label>
              <span>電話番号</span>
              <input
                name="phoneNumber"
                type="tel"
                maxLength={30}
                value={form.phoneNumber}
                onChange={(event) =>
                  updateField("phoneNumber", event.target.value)
                }
                placeholder="例：090-1234-5678"
                required
              />
            </label>
            <label>
              <span>生年月日</span>
              <input
                name="birthDate"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{8}"
                maxLength={8}
                value={form.birthDate}
                onChange={(event) =>
                  updateField("birthDate", event.target.value)
                }
                placeholder="YYYYMMDD"
                required
              />
            </label>

            {message && (
              <p className="status-message" role="status">
                {message}
              </p>
            )}
            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            <button
              className="submit-button"
              type="submit"
              disabled={!isFormComplete || isSubmitting}
            >
              {isSubmitting ? "送信中..." : "送信"}
            </button>
          </form>
        </section>
      )}

      {screen === "list" && (
        <section className="panel list-panel" aria-labelledby="list-title">
          <div className="panel-toolbar">
            <button
              className="back-button"
              type="button"
              onClick={() => moveTo("home")}
            >
              ← 戻る
            </button>
            <button
              className="reload-button"
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              再読み込み
            </button>
          </div>
          <div className="section-heading">
            <p className="section-number">03</p>
            <div>
              <h2 id="list-title">登録データ表示</h2>
              <p>データベースに登録されている全項目を表示します。</p>
            </div>
          </div>

          {isLoading && (
            <p className="loading-message" role="status">
              読み込み中...
            </p>
          )}
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          {!isLoading && !error && (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>名前</th>
                    <th>年齢</th>
                    <th>電話番号</th>
                    <th>生年月日</th>
                    <th>登録日</th>
                    <th>更新日</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="empty-cell">
                        登録データはありません。
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.age}</td>
                        <td>{user.phoneNumber}</td>
                        <td>{user.birthDate}</td>
                        <td>{user.registeredAt}</td>
                        <td>{user.updatedAt}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
