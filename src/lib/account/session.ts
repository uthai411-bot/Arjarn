// Signing in and out in the browser (real mode). Kept apart from the screens so every screen does it
// the same way: pull the cloud save BEFORE opening the child's pages, push pending changes BEFORE
// signing out.

import { api, applyMe, clearLocalAccount, makeKey, type ApiResult, type Me } from "./client";
import { flush, syncNow } from "./sync";

export async function refreshMe(): Promise<Me | null> {
  const r = await api<Me>("GET", "me");
  if (!r.ok) return null;
  const { ok: _ok, ...me } = r;
  void _ok;
  applyMe(me as Me);
  return me as Me;
}

/** After any successful sign-in: load the family, pull the saves, open the right home page. */
export async function afterSignIn(go = true): Promise<Me | null> {
  const me = await refreshMe();
  if (!me) return null;
  await syncNow({ siblings: true });
  if (go) window.location.replace(me.role === "child" ? "/home" : "/parent");
  return me;
}

export async function signIn(username: string, password: string, stay: boolean): Promise<ApiResult<{ role: string }>> {
  const key = await makeKey(username, password);
  const r = await api<{ role: string }>("POST", "login", { username, key, stay });
  if (r.ok) await afterSignIn();
  return r;
}

export async function signOut(to = "/") {
  // send what is not saved yet, but never keep a child waiting on bad Wi-Fi
  await Promise.race([flush(), new Promise((r) => setTimeout(r, 5000))]);
  await api("POST", "logout", {});
  clearLocalAccount();
  window.location.replace(to);
}

/** The signed-in person's password, as the key the server checks before sensitive changes. */
export const recheckKey = (username: string, password: string) => makeKey(username, password);
