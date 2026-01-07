"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Toast from "@/components/ui/Toast";
import Navbar from "@/components/ui/Navbar";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";

type UrlItem = {
  id: number;
  original_url: string;
  short_code: string;
  clicks: number;
  created_at: string;
};

type ToastType = {
  message: string;
  type: "success" | "error" | "info";
};

function truncate(text: string, length = 45): string {
  return text.length > length ? text.slice(0, length) + "…" : text;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function decodeJWT(token: string): { email?: string } | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const router = useRouter();

  const [urls, setUrls] = useState<UrlItem[]>([]);
  const [totalUrls, setTotalUrls] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");

  const [longUrl, setLongUrl] = useState("");
  const [creating, setCreating] = useState(false);

  const [toast, setToast] = useState<ToastType | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 10;

  function showToast(message: string, type: ToastType["type"] = "success") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }

  useEffect(() => {
    const tokenFromStorage = localStorage.getItem("token");

    if (!tokenFromStorage) {
      router.push("/login");
      return;
    }

    // Decode email from JWT
    const decoded = decodeJWT(tokenFromStorage);
    if (decoded?.email) {
      setUserEmail(decoded.email);
    }

    const token: string = tokenFromStorage;

    async function fetchDashboard(): Promise<void> {
      try {
        const res = await api.get(
          `/dashboard?page=${page}&limit=${pageSize}`,
          token
        );
        setUrls(res.data.urls || res.data);
        setTotalUrls(res.data.total || res.data.length || 0);
      } catch (err: unknown) {
        if (err instanceof Error) {
          if (
            err.message.includes("expired") ||
            err.message.includes("Invalid")
          ) {
            localStorage.removeItem("token");
            router.push("/login");
            return;
          }
          setError(err.message);
        } else {
          setError("Failed to load dashboard");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [router, page]);

  async function handleCreate(): Promise<void> {
    const url = longUrl.trim();

    if (!url) {
      showToast("Please enter a URL", "error");
      return;
    }

    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      showToast("URL must start with http:// or https://", "error");
      return;
    }

    if (totalUrls >= 100) {
      showToast("Free limit reached (100 URLs)", "error");
      return;
    }

    const tokenFromStorage = localStorage.getItem("token");
    if (!tokenFromStorage) {
      router.push("/login");
      return;
    }

    const token: string = tokenFromStorage;
    setCreating(true);

    try {
      const res = await api.post("/urls", { original_url: url }, token);
      setUrls((prev) => [res.data, ...prev.slice(0, pageSize - 1)]);
      setTotalUrls((prev) => prev + 1);
      setLongUrl("");
      showToast("Short URL created successfully!");
    } catch (err: unknown) {
      if (err instanceof Error) {
        showToast(err.message, "error");
      } else {
        showToast("Failed to create URL", "error");
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: number): Promise<void> {
    const tokenFromStorage = localStorage.getItem("token");
    if (!tokenFromStorage) return;

    const token: string = tokenFromStorage;

    // Optimistic update
    const previousUrls = urls;
    setUrls((prev) => prev.filter((u) => u.id !== id));
    setTotalUrls((prev) => prev - 1);
    setDeleteConfirm(null);

    try {
      await api.delete(`/urls/${id}`, token);
      showToast("URL deleted successfully");
    } catch {
      // Rollback on error
      setUrls(previousUrls);
      setTotalUrls((prev) => prev + 1);
      showToast("Failed to delete URL", "error");
    }
  }

  function copyToClipboard(shortCode: string) {
    const shortUrl = `http://localhost:5000/${shortCode}`;
    navigator.clipboard.writeText(shortUrl);
    showToast("Copied to clipboard!", "info");
  }

  const totalPages = Math.ceil(totalUrls / pageSize);

  if (loading) {
    return (
      <div className="pt-20">
        <Navbar userEmail={userEmail} />
        <DashboardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-20">
        <Navbar userEmail={userEmail} />
        <Card className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Something went wrong
          </h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-8">
      <Navbar userEmail={userEmail} />

      <section className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-600">
              Manage your shortened URLs and track performance.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">
              {totalUrls} / 100 URLs
            </span>
          </div>
        </div>

        {/* Create URL Card */}
        <Card>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                label="Paste your long URL"
                value={longUrl}
                placeholder="https://example.com/your-very-long-url-here"
                onChange={setLongUrl}
                disabled={creating}
              />
            </div>
            <div className="sm:self-end">
              <Button
                onClick={handleCreate}
                disabled={creating || !longUrl.trim()}
                size="lg"
              >
                {creating ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Creating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                      />
                    </svg>
                    Shorten URL
                  </span>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* URLs Table */}
        <Card padding="none">
          {urls.length === 0 ? (
            <div className="text-center py-16 px-6">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
                <svg
                  className="w-10 h-10 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">
                No URLs yet
              </h3>
              <p className="text-slate-600 mb-4">
                Create your first short URL to get started.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-6 py-4">
                        Original URL
                      </th>
                      <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-6 py-4">
                        Short URL
                      </th>
                      <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-6 py-4">
                        Clicks
                      </th>
                      <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-6 py-4">
                        Created
                      </th>
                      <th className="text-right text-xs font-semibold text-slate-600 uppercase tracking-wider px-6 py-4">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {urls.map((u) => (
                      <tr
                        key={u.id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="group relative">
                            <span className="text-sm text-slate-900">
                              {truncate(u.original_url)}
                            </span>
                            {u.original_url.length > 45 && (
                              <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-10">
                                <div className="bg-slate-900 text-white text-xs rounded-lg px-3 py-2 max-w-md break-all shadow-lg">
                                  {u.original_url}
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => copyToClipboard(u.short_code)}
                            className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                          >
                            <span>{u.short_code}</span>
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                              />
                            </svg>
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                            {u.clicks}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-500">
                            {formatDate(u.created_at)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {deleteConfirm === u.id ? (
                            <div className="inline-flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => handleDelete(u.id)}
                              >
                                Confirm
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDeleteConfirm(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setDeleteConfirm(u.id)}
                            >
                              <svg
                                className="w-4 h-4 text-slate-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200">
                  <p className="text-sm text-slate-600">
                    Showing {(page - 1) * pageSize + 1} to{" "}
                    {Math.min(page * pageSize, totalUrls)} of {totalUrls} URLs
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-slate-600 px-2">
                      Page {page} of {totalPages}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={page === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </section>

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
