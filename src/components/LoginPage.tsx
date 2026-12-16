"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { useSiteConfig } from "@/components/SiteConfigProvider";
import { ArrowIcon } from "@/components/icons/ArrowIcon";

import styles from "@/styles/AuthGate.module.css";

type AuthStatus = {
  configured: boolean;
  authenticated: boolean;
  setupAvailable: boolean;
};

export function LoginPage() {
  const router = useRouter();
  const { config } = useSiteConfig();
  const autoSetupStarted = useRef(false);
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [setupKey, setSetupKey] = useState("");
  const [secret, setSecret] = useState("");
  const [otpUri, setOtpUri] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    void fetch("/api/auth/status", { cache: "no-store" })
      .then((response) => response.json())
      .then((next: AuthStatus) => {
        if (next.authenticated) router.replace("/admin");
        else setStatus(next);
      })
      .catch(() => setError("Unable to load admin authentication"));
  }, [router]);

  const beginSetup = async (key = setupKey) => {
    if (working) return;
    if (status?.setupAvailable && !key) return;

    setWorking(true);
    setError("");

    try {
      const response = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(key ? { setupKey: key } : {}),
          accountName: config.profile.name || "Search",
        }),
      });
      const data = (await response.json()) as { secret?: string; otpUri?: string; error?: string };
      if (!response.ok || !data.secret || !data.otpUri) throw new Error(data.error || "Setup failed");
      setSecret(data.secret);
      setOtpUri(data.otpUri);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Setup failed");
    } finally {
      setWorking(false);
    }
  };

  useEffect(() => {
    if (!status || status.configured || status.setupAvailable || secret || autoSetupStarted.current) return;
    autoSetupStarted.current = true;
    void beginSetup("");
  }, [status, secret]);

  const submitCode = async () => {
    if (code.length !== 6 || working) return;
    setWorking(true);
    setError("");

    try {
      const setupMode = !status?.configured;
      const response = await fetch(setupMode ? "/api/auth/complete" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          setupMode
            ? {
                ...(setupKey ? { setupKey } : {}),
                secret,
                code,
              }
            : { code },
        ),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Authentication failed");
      router.replace("/admin");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Authentication failed");
    } finally {
      setWorking(false);
    }
  };

  if (!status) return <main className={styles.screen} aria-label="Loading secure access" />;

  const setupMode = !status.configured;
  const waitingForSetupKey = setupMode && status.setupAvailable && !secret;
  const generatingSetup = setupMode && !status.setupAvailable && !secret;

  return (
    <main className={styles.screen}>
      <div className={styles.noise} />
      <section className={styles.panel}>
        <div className={styles.topline}>
          <span>ADMIN ACCESS</span>
          <i />
        </div>

        <div className={styles.identity}>
          <span>{setupMode ? "FIRST-TIME SETUP" : "AUTHENTICATION REQUIRED"}</span>
          <h1>{config.profile.name || "SEARCH"}</h1>
          <p>
            {waitingForSetupKey
              ? "Enter the optional private setup key configured on the server."
              : generatingSetup
                ? "Generating your authenticator setup key."
                : setupMode
                  ? "Add this key to Google Authenticator or Authy, then enter the current six-digit code."
                  : "Enter the current six-digit code from your authenticator app."}
          </p>
        </div>

        {waitingForSetupKey ? (
          <label className={styles.codeField}>
            <span>PRIVATE SETUP KEY</span>
            <input
              type="password"
              value={setupKey}
              onChange={(event) => setSetupKey(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void beginSetup();
              }}
              autoFocus
            />
          </label>
        ) : generatingSetup ? null : (
          <>
            {setupMode && (
              <div className={styles.setup}>
                <span>AUTHENTICATOR SETUP KEY</span>
                <code>{secret.match(/.{1,4}/g)?.join(" ")}</code>
                <details>
                  <summary>Authenticator URI</summary>
                  <textarea readOnly value={otpUri} aria-label="Authenticator URI" />
                </details>
              </div>
            )}

            <label className={styles.codeField}>
              <span>AUTHENTICATOR CODE</span>
              <input
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void submitCode();
                }}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                autoFocus
              />
            </label>
          </>
        )}

        {error && <p className={styles.error}>{error}</p>}

        {!generatingSetup && (
          <button
            type="button"
            onClick={() => void (waitingForSetupKey ? beginSetup() : submitCode())}
            disabled={working || (waitingForSetupKey ? !setupKey : code.length !== 6)}
          >
            {working ? "WORKING" : waitingForSetupKey ? "START SETUP" : setupMode ? "COMPLETE SETUP" : "UNLOCK ADMIN"}
            <span><ArrowIcon /></span>
          </button>
        )}
      </section>
    </main>
  );
}
