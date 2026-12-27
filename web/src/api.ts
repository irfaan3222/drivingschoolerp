export type Row = Record<string, any>;

export async function api<T = any>(path: string, body?: object, method?: string): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api/${path}`, {
    method: method ?? (body ? "POST" : "GET"),
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (res.status === 401 && !path.startsWith("auth/")) location.assign("/");
  if (!res.ok) throw new Error((data as any)?.detail ?? "Request failed");
  return data as T;
}

export const list = (path: string) => api<Row[]>(path);
export const signOut = () => api("auth/logout/", {}).finally(() => location.assign("/"));
