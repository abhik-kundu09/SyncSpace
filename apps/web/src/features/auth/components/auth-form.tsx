"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Layers3, LoaderCircle } from "lucide-react";
import { API_BASE_URL, authClient } from "@/lib/auth-client";

type AuthFormProps = { mode: "login" | "register" };

type WorkspaceListResponse = {
  data?: { workspaces?: Array<{ slug: string }> };
  error?: { message?: string };
};

type ApiErrorResponse = { error?: { message?: string } };

function safeLocalRedirect() {
  const requested = new URLSearchParams(window.location.search).get("redirect");
  if (!requested || !requested.startsWith("/") || requested.startsWith("//") || requested.includes("\\")) {
    return null;
  }
  return requested;
}

async function readApiError(response: Response, fallback: string) {
  try {
    const payload = (await response.json()) as ApiErrorResponse;
    return payload.error?.message || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Verify the newly-issued Better Auth cookie through the API itself.
 * This catches host/CORS/cookie mistakes before the UI navigates into a redirect loop.
 */
async function resolveAuthenticatedDestination(redirect: string | null) {
  const sessionResponse = await fetch(`${API_BASE_URL}/api/v1/me`, {
    credentials: "include",
    cache: "no-store",
  });

  if (sessionResponse.status === 401) {
    throw new Error(
      "Your account request succeeded, but SyncSpace could not read the session cookie. Open the app at http://127.0.0.1:3000 (not localhost) and make sure the API uses http://127.0.0.1:4000.",
    );
  }

  if (!sessionResponse.ok) {
    throw new Error(await readApiError(sessionResponse, "We couldn't verify your session. Please try again."));
  }

  if (redirect) return redirect;

  const workspaceResponse = await fetch(`${API_BASE_URL}/api/v1/workspaces`, {
    credentials: "include",
    cache: "no-store",
  });

  if (workspaceResponse.status === 401) {
    throw new Error(
      "Your session is not reaching the workspace service. Use http://127.0.0.1:3000 consistently, then sign in again.",
    );
  }

  if (!workspaceResponse.ok) {
    throw new Error(await readApiError(workspaceResponse, "We couldn't load your workspaces. Please try again."));
  }

  const payload = (await workspaceResponse.json()) as WorkspaceListResponse;
  const firstWorkspace = payload.data?.workspaces?.[0];
  return firstWorkspace ? `/w/${firstWorkspace.slug}` : "/onboarding";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (isRegister && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    if (password.length < 12) {
      setError("Use a password with at least 12 characters.");
      return;
    }

    setBusy(true);
    try {
      const redirect = safeLocalRedirect();

      if (isRegister) {
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: normalizedEmail,
          password,
          callbackURL: `${window.location.origin}${redirect || "/onboarding"}`,
        });

        if (result.error) {
          setError(result.error.message || "We couldn't create your account. Please check your details.");
          return;
        }
      } else {
        const result = await authClient.signIn.email({
          email: normalizedEmail,
          password,
          rememberMe: true,
        });

        if (result.error) {
          setError(result.error.message || "Email or password is incorrect.");
          return;
        }
      }

      const destination = await resolveAuthenticatedDestination(redirect);
      router.replace(destination);
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "SyncSpace couldn't complete authentication. Check that the API server is running.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 text-text-primary">
      <div className="w-full max-w-[440px]">
        <Link href="/" className="mb-8 inline-flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white"><Layers3 size={21} /></span>
          <span className="text-lg font-semibold tracking-tight">SyncSpace</span>
        </Link>

        <section className="rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8">
          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Engineering workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">{isRegister ? "Create your account" : "Welcome back"}</h1>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              {isRegister ? "Start a workspace for your engineering team." : "Sign in to continue working with your team."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <Field label="Full name" htmlFor="name">
                <input id="name" name="name" required autoComplete="name" maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className={inputClass} />
              </Field>
            )}
            <Field label="Email address" htmlFor="email">
              <input id="email" name="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className={inputClass} />
            </Field>
            <Field label="Password" htmlFor="password">
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} required minLength={12} maxLength={128} autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? "At least 12 characters" : "Your password"} className={`${inputClass} pr-11`} />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-text-muted hover:text-text-primary">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </Field>
            {isRegister && (
              <Field label="Confirm password" htmlFor="confirmPassword">
                <input id="confirmPassword" name="confirmPassword" type={showPassword ? "text" : "password"} required minLength={12} maxLength={128} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your password again" className={inputClass} />
              </Field>
            )}

            {error && <p role="alert" aria-live="polite" className="rounded-control border border-danger-bg bg-danger-bg px-3 py-2.5 text-sm text-danger-fg">{error}</p>}

            <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-control bg-action px-4 text-sm font-semibold text-action-foreground transition hover:bg-action-hover active:bg-action-active disabled:cursor-not-allowed disabled:opacity-60">
              {busy ? <LoaderCircle size={17} className="animate-spin" /> : null}
              {busy ? (isRegister ? "Creating account…" : "Signing in…") : isRegister ? "Create account" : "Sign in"}
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-text-secondary">
            {isRegister ? "Already have an account?" : "New to SyncSpace?"}{" "}
            <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-primary hover:underline">{isRegister ? "Sign in" : "Create an account"}</Link>
          </p>
        </section>
        <p className="mt-5 text-center text-xs leading-5 text-text-muted">By continuing, you agree to use SyncSpace responsibly and keep your account credentials private.</p>
      </div>
    </main>
  );
}

const inputClass = "h-11 w-full rounded-control border border-border bg-canvas px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-4 focus:ring-[var(--ss-focus-ring)]";

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block space-y-1.5">
      <span className="text-xs font-medium text-text-secondary">{label}</span>
      {children}
    </label>
  );
}
