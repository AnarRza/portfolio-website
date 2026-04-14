export async function deletePreviewTokenClient(token: string): Promise<boolean> {
  const res = await fetch("/api/preview", {
    method: "DELETE",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  return res.ok;
}
