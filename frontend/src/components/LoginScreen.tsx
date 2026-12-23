import { type FormEvent, useState } from "react";
import { ArrowRight, Database, Moon, ShieldAlert, Sun } from "lucide-react";
import { usePreferences } from "@/contexts/PreferencesContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginScreenProps {
  onLogin: (username: string) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const { language, toggleLanguage, theme, toggleTheme, t } = usePreferences();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanUser = username.trim();

    if (!cleanUser) {
      setError(t.login.userRequired);
      return;
    }

    if (password.trim().length < 4) {
      setError(t.login.passwordTooShort);
      return;
    }

    setError(null);
    onLogin(cleanUser);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#f8f9fb] p-4 dark:bg-[#09090b] sm:p-6">
      <div className="absolute right-4 top-4 flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={t.sidebar.switchLanguageAria}
          className="inline-flex h-7 items-center rounded-md border border-zinc-200 bg-white px-2 font-mono text-[11px] font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-[#111113] dark:text-zinc-400 dark:hover:border-white/[0.16] dark:hover:text-zinc-100"
        >
          {language === "pt-BR" ? "PT" : "EN"}
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? t.sidebar.switchToLight : t.sidebar.switchToDark
          }
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-[#111113] dark:text-zinc-400 dark:hover:border-white/[0.16] dark:hover:text-zinc-100"
        >
          {theme === "dark" ? (
            <Sun className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="animate-view-enter w-full max-w-[360px]">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:shadow-2xl dark:shadow-black/40 dark:hover:border-white/[0.12]">
          <div className="mb-6 flex flex-col items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-zinc-900 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-zinc-100">
              <Database className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {t.sidebar.brand}
              </h1>
              <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
                {t.login.subtitle}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
              >
                <ShieldAlert
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="login-username">{t.login.username}</Label>
              <Input
                id="login-username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="admin"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">{t.login.password}</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••"
              />
            </div>

            <Button type="submit" className="mt-2 w-full justify-center">
              {t.login.submit}
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </form>

          <p className="mt-5 border-t border-zinc-200/80 pt-4 text-[11px] leading-relaxed text-zinc-500 dark:border-white/[0.06]">
            {t.login.demoNote}
          </p>
        </div>
      </div>
    </main>
  );
}
