export const TRIAL_LIMIT_SECONDS = 5 * 60; // 5 minutos
export const CONTRACT_WHATSAPP_NUMBER = "5511980295452";
export const TRIAL_OWNERS = ["sergio", "evaldo"] as const;
export const TRIAL_BLOCKED_EVENT = "soho-trial-blocked-write";
export const TRIAL_READONLY_ERROR_CODE = "TRIAL_READONLY_BLOCKED";

export function normalizeTrialKey(val?: string | null): string {
  return String(val || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function getActiveTrialOwner(
  username?: string | null,
  displayName?: string | null
): "sergio" | "evaldo" | null {
  const rawUser =
    username ??
    (typeof window !== "undefined"
      ? sessionStorage.getItem("adminUsername") || localStorage.getItem("adminUsername") || ""
      : "");
  const rawName =
    displayName ??
    (typeof window !== "undefined"
      ? sessionStorage.getItem("adminDisplayName") || ""
      : "");

  const uKey = normalizeTrialKey(rawUser);
  const nKey = normalizeTrialKey(rawName);

  if (
    uKey === "suporte" ||
    uKey === "orabolasdigital" ||
    nKey === "suporte" ||
    nKey === "orabolasdigital"
  ) {
    return null;
  }

  for (const owner of TRIAL_OWNERS) {
    if (uKey === owner || nKey === owner || uKey.startsWith(`${owner}@`)) {
      return owner;
    }
  }
  return null;
}

export function isTrialReadOnlyUser(
  username?: string | null,
  displayName?: string | null
): boolean {
  return getActiveTrialOwner(username, displayName) !== null;
}

export function triggerTrialContractModal(reason?: string): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(
      new CustomEvent(TRIAL_BLOCKED_EVENT, {
        detail: { reason: reason || "" },
      })
    );
  } catch {
    // ignore
  }
}

export function isTrialReadOnlyError(err: unknown): boolean {
  const msg = String((err as any)?.message || (err as any)?.code || err || "");
  return msg.includes(TRIAL_READONLY_ERROR_CODE);
}
