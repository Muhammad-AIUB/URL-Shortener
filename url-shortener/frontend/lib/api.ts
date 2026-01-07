const API_BASE_URL = "http://localhost:5000";

type ApiOptions = {
  method?: "GET" | "POST" | "DELETE";
  body?: unknown;
  token?: string;
};

async function request(
  endpoint: string,
  { method = "GET", body, token }: ApiOptions
) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const api = {
  // 🔐 protected
  get: (endpoint: string, token: string) => request(endpoint, { token }),

  delete: (endpoint: string, token: string) =>
    request(endpoint, { method: "DELETE", token }),

  // 🌐 public
  post: (endpoint: string, body: unknown, token?: string) =>
    request(endpoint, { method: "POST", body, token }),
};
