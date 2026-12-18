export const TRIAL_LIMIT_SECONDS = 5 * 60; // 5 minutos
export const CONTRACT_WHATSAPP_NUMBER = "5511980295452";
export const TRIAL_OWNERS = ["sergio", "evaldo"] as const;
export const SUPORTE_IDENTIFIERS = ["suporte", "orabolasdigital", "hora bola"] as const;
export const TRIAL_BLOCKED_EVENT = "soho-trial-blocked-write";
export const TRIAL_READONLY_ERROR_CODE = "TRIAL_READONLY_BLOCKED";

export function normalizeTrialKey(val?: string | null): string {
  return String(val || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function isSuporteIdentifier(
  username?: string | null,
  displayName?: string | null
): boolean {
  const uKey = normalizeTrialKey(username);
  const nKey = normalizeTrialKey(displayName);
  return (
    SUPORTE_IDENTIFIERS.some((id) => uKey === id || nKey === id) ||
    uKey.startsWith("suporte@") ||
    uKey.startsWith("orabolasdigital@")
  );
}

/**
 * Qualquer login autenticado fora do SUPORTE opera em modo demonstrativo/degustação:
 * - Limite de 5 minutos logado
 * - Somente leitura (bloqueio total de gravação/alteração)
 */
export function getActiveTrialOwner(
  username?: string | null,
  displayName?: string | null
): string | null {
  const hasExplicitArgs = Boolean(
    (username && username.trim()) || (displayName && displayName.trim())
  );

  let isAdminSession = hasExplicitArgs;
  let storedUser = "";
  let storedName = "";

  if (typeof window !== "undefined") {
    const authFlag = sessionStorage.getItem("adminAuth");
    storedUser =
      sessionStorage.getItem("adminUsername") ||
      localStorage.getItem("adminUsername") ||
      "";
    storedName = sessionStorage.getItem("adminDisplayName") || "";
    if (authFlag === "true" || storedUser) {
      isAdminSession = true;
    }
  }

  if (!isAdminSession) {
    return null;
  }

  const rawUser = (username ?? storedUser) || "";
  const rawName = (displayName ?? storedName) || "";

  const uKey = normalizeTrialKey(rawUser);
  const nKey = normalizeTrialKey(rawName);

  if (!uKey && !nKey) {
    return null;
  }

  if (isSuporteIdentifier(uKey, nKey)) {
    return null;
  }

  return uKey || nKey;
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
