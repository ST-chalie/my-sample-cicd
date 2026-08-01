const backendUrl = process.env.BACKEND_URL ?? "http://localhost:8080";

function createProxyResponse(response: Response) {
  return new Response(response.body, {
    status: response.status,
    headers: {
      "content-type":
        response.headers.get("content-type") ?? "application/json",
    },
  });
}

export async function GET() {
  const response = await fetch(backendUrl + "/api/users", {
    cache: "no-store",
  });
  return createProxyResponse(response);
}

export async function POST(request: Request) {
  const response = await fetch(backendUrl + "/api/users", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: await request.text(),
  });
  return createProxyResponse(response);
}
