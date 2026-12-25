"use client";

import { motion } from "motion/react";
import {
  Check,
  Crown,
  Flame,
  Link2,
  ShieldCheck,
  Siren,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  computeEffectiveScore,
  getVerdict,
} from "@/data/audit-questions";
import { playTactileCue, SPRINGS } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { AuditEntryRow } from "@/types/database.types";
import { Pressable } from "./motion/pressable";
import { TactileProgressBar } from "./motion/progress-bar";
import { SpringTabs } from "./motion/spring-tabs";

export type LeaderboardSort = "naughty" | "nice";

interface NaughtyLeaderboardProps {
  roomCode: string;
  entries: AuditEntryRow[];
  myEntryId: string | null;
  myVotes: Record<string, "vouch" | "snitch">;
  pendingVoteId: string | null;
  soundOn: boolean;
  onVote: (entryId: string, voteType: "vouch" | "snitch") => void;
  onTakeAudit?: () => void;
}

const SORT_TABS: { id: LeaderboardSort; label: string }[] = [
  { id: "naughty", label: "🔥 Naughty List" },
  { id: "nice", label: "😇 Nice List" },
];

export function NaughtyLeaderboard({
  roomCode,
  entries,
  myEntryId,
  myVotes,
  pendingVoteId,
  soundOn,
  onVote,
  onTakeAudit,
}: NaughtyLeaderboardProps) {
  const [sortBy, setSortBy] = useState<LeaderboardSort>("naughty");
  const [copiedInvite, setCopiedInvite] = useState(false);

  const scoredEntries = entries.map((entry) => {
    const effectiveScore = computeEffectiveScore(
      entry.base_score,
      entry.vouch_count,
      entry.snitch_count
    );
    return {
      ...entry,
      effectiveScore,
      verdict: getVerdict(effectiveScore),
    };
  });

  const sorted = [...scoredEntries].sort((a, b) => {
    if (sortBy === "naughty") {
      if (b.effectiveScore !== a.effectiveScore) {
        return b.effectiveScore - a.effectiveScore;
      }
      return b.snitch_count - a.snitch_count;
    }
    if (a.effectiveScore !== b.effectiveScore) {
      return a.effectiveScore - b.effectiveScore;
    }
    return b.vouch_count - a.vouch_count;
  });

  const avgScore =
    scoredEntries.length > 0
      ? Math.round(
          scoredEntries.reduce((sum, e) => sum + e.effectiveScore, 0) /
            scoredEntries.length
        )
      : 0;

  async function copyRoomLink() {
    if (soundOn) playTactileCue("tap");
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/?room=${encodeURIComponent(roomCode)}`
        : `/?room=${encodeURIComponent(roomCode)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback toast still fires
    }
    setCopiedInvite(true);
    toast.success(`Copied invite link for room ${roomCode}!`);
    setTimeout(() => setCopiedInvite(false), 1800);
  }

  return (
    <section
      aria-label="Live Naughty and Nice Leaderboard"
      className="space-y-5"
    >
      {/* Leaderboard Header & Controls */}
      <div className="rounded-3xl border-2 border-stone-border border-b-4 bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald bg-emerald-soft px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                <span className="h-2 w-2 rounded-full bg-emerald" />
                Live Room · {roomCode}
              </span>
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                {entries.length} {entries.length === 1 ? "friend" : "friends"} audited
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {sortBy === "naughty"
                ? "2026 Naughty List Rankings"
                : "2026 Nice List Rankings"}
            </h2>
          </div>

          <Pressable
            variant="paper"
            size="sm"
            sound={soundOn}
            onClick={copyRoomLink}
            className="self-start sm:self-auto"
          >
            {copiedInvite ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-lip" />
                Link Copied
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                Copy Friend Invite
              </>
            )}
          </Pressable>
        </div>

        {/* Sort Switcher + Group Average Meter */}
        <div className="mt-5 flex flex-col gap-4 border-t-2 border-stone-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <SpringTabs
            items={SORT_TABS}
            value={sortBy}
            onChange={setSortBy}
            layoutId="leaderboard-sort-pill"
            sound={soundOn}
          />

          {scoredEntries.length > 0 && (
            <div className="w-full sm:max-w-[230px]">
              <TactileProgressBar
                progress={avgScore / 100}
                label={`Crew Naughty Avg`}
                tone={
                  avgScore >= 65
                    ? "cranberry"
                    : avgScore >= 40
                      ? "marigold"
                      : "emerald"
                }
              />
            </div>
          )}
        </div>
      </div>

      {/* Empty State */}
      {sorted.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-stone-border bg-surface/80 p-8 text-center">
          <p className="font-display text-xl font-bold text-ink">
            Nobody in room <span className="font-mono">{roomCode}</span> has confessed yet.
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            Finish the 60-second audit to claim the #1 spot and send the link to your group chat.
          </p>
          {onTakeAudit && (
            <div className="mt-5">
              <Pressable variant="emerald" sound={soundOn} onClick={onTakeAudit}>
                Be the First to Confess
              </Pressable>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((entry, idx) => {
            const rank = idx + 1;
            const isMe = entry.id === myEntryId;
            const activeVote = myVotes[entry.id];
            const isVoting = pendingVoteId === entry.id;
            const barTone =
              entry.effectiveScore >= 75
                ? "cranberry"
                : entry.effectiveScore >= 50
                  ? "coral"
                  : entry.effectiveScore >= 25
                    ? "marigold"
                    : "emerald";

            return (
              <motion.article
                key={entry.id}
                layout
                transition={SPRINGS.gentle}
                className={cn(
                  "rounded-3xl border-2 border-b-4 bg-surface p-4 sm:p-5",
                  isMe
                    ? "border-marigold-lip bg-marigold-soft/35"
                    : "border-stone-border"
                )}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  {/* Left: Rank + Avatar + Info */}
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    {/* Rank Badge */}
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-2xl border-2 font-mono text-sm font-bold tabular-nums",
                        rank === 1 && sortBy === "naughty"
                          ? "border-cranberry-lip bg-cranberry text-on-accent"
                          : rank === 1 && sortBy === "nice"
                            ? "border-emerald-lip bg-emerald text-on-accent"
                            : "border-stone-border bg-sand text-ink"
                      )}
                    >
                      {rank === 1 ? (
                        sortBy === "naughty" ? (
                          <Flame className="h-4 w-4" />
                        ) : (
                          <Crown className="h-4 w-4" />
                        )
                      ) : (
                        `#${rank}`
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xl leading-none" aria-hidden="true">
                          {entry.avatar_emoji}
                        </span>
                        <h3 className="truncate font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                          {entry.display_name}
                        </h3>
                        {isMe && (
                          <span className="rounded-lg border border-marigold-lip bg-marigold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-on-marigold">
                            YOU
                          </span>
                        )}
                        <span
                          className={cn(
                            "rounded-lg border px-2 py-0.5 font-mono text-[11px] font-semibold",
                            entry.verdict.tone === "emerald" &&
                              "border-emerald bg-emerald-soft text-ink",
                            entry.verdict.tone === "marigold" &&
                              "border-marigold bg-marigold-soft text-ink",
                            entry.verdict.tone === "coral" &&
                              "border-coral bg-coral-soft text-ink",
                            entry.verdict.tone === "ink" &&
                              "border-cranberry-lip bg-cranberry text-on-accent"
                          )}
                        >
                          {entry.verdict.emoji} {entry.verdict.title}
                        </span>
                      </div>

                      {entry.worst_offense && (
                        <p className="mt-1.5 text-xs font-medium text-ink-muted">
                          Top offense:{" "}
                          <span className="font-semibold text-ink">
                            {entry.worst_offense}
                          </span>
                        </p>
                      )}

                      {entry.confession && (
                        <blockquote className="mt-2 rounded-2xl border border-stone-border bg-paper px-3 py-2 text-xs italic leading-relaxed text-ink">
                          &ldquo;{entry.confession}&rdquo;
                        </blockquote>
                      )}

                      {/* Live Naughty Score Meter */}
                      <div className="mt-3 max-w-sm">
                        <div className="mb-1 flex items-center justify-between font-mono text-[11px] tabular-nums">
                          <span className="text-ink-muted">
                            {sortBy === "naughty"
                              ? `#${rank} Most Naughty`
                              : `#${rank} Most Innocent`}
                          </span>
                          <span className="font-bold text-ink">
                            {entry.effectiveScore} / 100 Naughty
                          </span>
                        </div>
                        <TactileProgressBar
                          progress={entry.effectiveScore / 100}
                          tone={barTone}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right: Vouch / Snitch Tactile Voting */}
                  <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
                    <Pressable
                      variant={activeVote === "vouch" ? "emerald" : "paper"}
                      size="sm"
                      sound={soundOn}
                      disabled={isVoting}
                      onClick={() => onVote(entry.id, "vouch")}
                      className="flex-1 justify-between sm:min-w-[132px]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Vouch
                      </span>
                      <span className="font-mono text-xs tabular-nums">
                        {entry.vouch_count}
                      </span>
                    </Pressable>

                    <Pressable
                      variant={activeVote === "snitch" ? "cranberry" : "paper"}
                      size="sm"
                      sound={soundOn}
                      disabled={isVoting}
                      onClick={() => onVote(entry.id, "snitch")}
                      className="flex-1 justify-between sm:min-w-[132px]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Siren className="h-3.5 w-3.5" />
                        Snitch
                      </span>
                      <span className="font-mono text-xs tabular-nums">
                        {entry.snitch_count}
                      </span>
                    </Pressable>
                  </div>
                </div>
              </motion.article>
            );
          })}

          <p className="flex items-center justify-center gap-1.5 pt-2 text-center font-mono text-[11px] text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-marigold-lip" />
            Vouch knocks -4 off their naughty score · Snitch adds +5 in real time
          </p>
        </div>
      )}
    </section>
  );
}
