import { type FormEvent, useEffect, useState } from "react";
import { Check, LogOut, ShieldCheck } from "lucide-react";
import { usePreferences } from "@/contexts/PreferencesContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface UserProfile {
  username: string;
  displayName: string;
  email: string;
}

interface AccountViewProps {
  profile: UserProfile;
  totalModules: number;
  coreModules: number;
  dynamicModules: number;
  totalRecords: number;
  onSaveProfile: (next: UserProfile) => void;
  onLogout: () => void;
}

export function AccountView({
  profile,
  totalModules,
  coreModules,
  dynamicModules,
  totalRecords,
  onSaveProfile,
  onLogout,
}: AccountViewProps) {
  const { t } = usePreferences();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [email, setEmail] = useState(profile.email);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setEmail(profile.email);
  }, [profile]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSaveProfile({
      username: profile.username,
      displayName: displayName.trim() || profile.username,
      email: email.trim(),
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const initials = (profile.displayName || profile.username || "A")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <section className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-xs font-semibold tracking-wider text-zinc-800 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-zinc-100">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {profile.displayName || profile.username}
                </h2>
                <Badge variant="neutral">{t.account.localBadge}</Badge>
              </div>
              <p className="mt-0.5 truncate text-xs text-zinc-500">
                @{profile.username}
                {profile.email ? ` · ${profile.email}` : ""}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="text-zinc-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:text-zinc-300 dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            {t.account.logout}
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-zinc-200/80 pt-4 dark:border-white/[0.06] sm:grid-cols-4">
          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <p className="text-[11px] text-zinc-500">{t.account.statModules}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {totalModules}
            </p>
          </div>
          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <p className="text-[11px] text-zinc-500">{t.account.statCore}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {coreModules}
            </p>
          </div>
          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <p className="text-[11px] text-zinc-500">{t.account.statDynamic}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {dynamicModules}
            </p>
          </div>
          <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <p className="text-[11px] text-zinc-500">{t.account.statRecords}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {totalRecords}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]">
        <div className="mb-4">
          <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {t.account.profileTitle}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            {t.account.profileSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="account-display-name">
                {t.account.displayName}
              </Label>
              <Input
                id="account-display-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder={t.account.displayNamePlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="account-email">{t.account.email}</Label>
              <Input
                id="account-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t.account.emailPlaceholder}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 pt-4 dark:border-white/[0.06]">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
              <ShieldCheck
                className="h-3.5 w-3.5 text-zinc-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {t.account.localSessionNote}
            </span>

            <Button type="submit" size="sm">
              {saved && (
                <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
              {saved ? t.account.saved : t.account.saveProfile}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
