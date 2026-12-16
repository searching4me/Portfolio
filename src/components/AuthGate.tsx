"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import styles from "@/styles/AuthGate.module.css";

export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    void fetch("/api/auth/status", { cache: "no-store" })
      .then((response) => response.json())
      .then((status: { authenticated?: boolean }) => {
        if (!active) return;
        if (status.authenticated) setAuthorized(true);
        else router.replace("/admin/login");
      })
      .catch(() => router.replace("/admin/login"));

    return () => {
      active = false;
    };
  }, [router]);

  if (!authorized) return <main className={styles.screen} aria-label="Checking admin session" />;
  return <>{children}</>;
}
