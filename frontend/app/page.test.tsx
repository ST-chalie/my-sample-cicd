import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import Home from "./page";

const registeredUser = {
  id: 3,
  name: "山田 太郎",
  age: 29,
  phoneNumber: "090-1234-5678",
  birthDate: "19960810",
  registeredAt: "2026-08-01T12:00:00",
  updatedAt: "2026-08-01T12:00:00",
};

describe("Home", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("displays the title menu", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "メニュー一覧" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /データ登録/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /登録データ表示/ }),
    ).toBeInTheDocument();
  });

  it("enables submit only after every field is entered and posts JSON", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(registeredUser), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole("button", { name: /データ登録/ }));
    const submitButton = screen.getByRole("button", { name: "送信" });
    expect(submitButton).toBeDisabled();

    await user.type(screen.getByLabelText("名前"), "山田 太郎");
    await user.type(screen.getByLabelText("年齢"), "29");
    await user.type(screen.getByLabelText("電話番号"), "090-1234-5678");
    expect(submitButton).toBeDisabled();

    await user.type(screen.getByLabelText("生年月日"), "19960810");
    expect(submitButton).toBeEnabled();
    await user.click(submitButton);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/users",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({
            name: "山田 太郎",
            age: 29,
            phoneNumber: "090-1234-5678",
            birthDate: "19960810",
          }),
        }),
      );
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      "ID 3 で登録しました。",
    );
  });

  it("loads and displays every database field in a table", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify([registeredUser]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole("button", { name: /登録データ表示/ }));

    expect(await screen.findByText("山田 太郎")).toBeInTheDocument();
    expect(screen.getByText("090-1234-5678")).toBeInTheDocument();
    expect(screen.getByText("19960810")).toBeInTheDocument();
    expect(screen.getAllByText("2026-08-01T12:00:00")).toHaveLength(2);
    expect(
      screen.getByRole("columnheader", { name: "更新日" }),
    ).toBeInTheDocument();
  });
});
