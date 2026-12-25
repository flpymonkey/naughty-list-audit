"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Copy,
  Flame,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AUDIT_QUESTIONS,
  AVATAR_CHOICES,
  CONFESSION_CHIPS,
  computeEffectiveScore,
  getVerdict,
  normalizeBaseScore,
  sanitizeRoomCode,
  type AuditOption,
} from "@/data/audit-questions";
import { playTactileCue, SPRINGS } from "@/lib/motion";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";
import type { AuditEntryRow } from "@/types/database.types";
import { Pressable } from "./motion/pressable";
import { TactileProgressBar } from "./motion/progress-bar";
import { NaughtyLeaderboard } from "./naughty-leaderboard";
import { SantaSprout, type SantaMood } from "./santa-sprout";

type Stage = "intro" | "quiz" | "confess" | "verdict" | "leaderboard";

const VOTER_TOKEN_KEY = "naughty-audit-voter-token";
const MY_ENTRY_PREFIX = "naughty-audit-entry-";

function getOrCreateVoterToken(): string {
  if (typeof window === "undefined") return "server-placeholder-token";
  let token = window.localStorage.getItem(VOTER_TOKEN_KEY);
  if (!token || token.length < 8) {
    token =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `v_${Math.random().toString(36).slice(2)}_${Date.now()}`;
    window.localStorage.setItem(VOTER_TOKEN_KEY, token);
  }
  return token;
}

export function NaughtyAuditApp() {
  const searchParams = useSearchParams();
  const initialRoom = sanitizeRoomCode(searchParams.get("room"));

  const [roomCode, setRoomCode] = useState(initialRoom);
  const [roomInput, setRoomInput] = useState(initialRoom);
  const [stage, setStage] = useState<Stage>("intro");
  const [displayName, setDisplayName] = useState("");
  const [avatar, setAvatar] = useState<string>(AVATAR_CHOICES[0]);
  const [soundOn, setSoundOn] = useState(true);

  // Quiz state
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AuditOption>>({});
  const [currentPick, setCurrentPick] = useState<AuditOption | null>(null);
  const [mood, setMood] = useState<SantaMood>("idle");
  const [confession, setConfession] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Live Supabase leaderboard state
  const [entries, setEntries] = useState<AuditEntryRow[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [myEntryId, setMyEntryId] = useState<string | null>(null);
  const [myVotes, setMyVotes] = useState<Record<string, "vouch" | "snitch">>({});
  const [pendingVoteId, setPendingVoteId] = useState<string | null>(null);
  const [copiedCard, setCopiedCard] = useState(false);

  const voterTokenRef = useRef<string>("");

  const supabaseReady = getSupabaseEnv().isConfigured;

  // Initial fetch + Supabase Realtime subscription for the active room
  useEffect(() => {
    let cancelled = false;
    const token = getOrCreateVoterToken();
    voterTokenRef.current = token;
    const savedEntry = window.localStorage.getItem(`${MY_ENTRY_PREFIX}${roomCode}`);

    async function loadRoom() {
      if (!supabaseReady) {
        if (!cancelled) {
          setMyEntryId(savedEntry);
          setLoadingBoard(false);
        }
        return;
      }

      const supabase = createClient();
      const { data, error } = await supabase
        .from("audit_entries")
        .select("*")
        .eq("room_code", roomCode)
        .order("created_at", { ascending: false })
        .limit(60);

      if (cancelled) return;

      setMyEntryId(savedEntry);

      if (error) {
        console.error("Failed to fetch leaderboard:", error.message);
        setLoadingBoard(false);
        return;
      }

      setEntries(data ?? []);
      setLoadingBoard(false);

      if (data && data.length > 0) {
        const ids = data.map((row) => row.id);
        const { data: votes } = await supabase
          .from("audit_votes")
          .select("entry_id, vote_type")
          .eq("voter_token", token)
          .in("entry_id", ids);

        if (!cancelled && votes) {
          const mapped: Record<string, "vouch" | "snitch"> = {};
          for (const v of votes) {
            if (v.vote_type === "vouch" || v.vote_type === "snitch") {
              mapped[v.entry_id] = v.vote_type;
            }
          }
          setMyVotes(mapped);
        }
      }
    }

    void loadRoom();

    if (!supabaseReady) {
      return () => {
        cancelled = true;
      };
    }

    const supabase = createClient();
    const channel = supabase
      .channel(`audit-room-${roomCode}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "audit_entries",
          filter: `room_code=eq.${roomCode}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const inserted = payload.new as AuditEntryRow;
            setEntries((prev) =>
              prev.some((r) => r.id === inserted.id)
                ? prev
                : [inserted, ...prev]
            );
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as AuditEntryRow;
            setEntries((prev) =>
              prev.map((r) => (r.id === updated.id ? updated : r))
            );
          } else if (payload.eventType === "DELETE") {
            const deleted = payload.old as { id?: string };
            if (deleted.id) {
              setEntries((prev) => prev.filter((r) => r.id !== deleted.id));
            }
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [roomCode, supabaseReady]);

  const rawPoints = useMemo(
    () =>
      Object.values(answers).reduce((sum, opt) => sum + opt.points, 0) +
      (currentPick && !answers[AUDIT_QUESTIONS[questionIdx]?.id ?? ""]
        ? currentPick.points
        : 0),
    [answers, currentPick, questionIdx]
  );

  const liveQuizScore = normalizeBaseScore(rawPoints);

  const myLiveEntry = useMemo(
    () => entries.find((e) => e.id === myEntryId) ?? null,
    [entries, myEntryId]
  );

  // Compute live rank of current user's entry on both Naughty & Nice lists
  const myRanks = useMemo(() => {
    if (!myLiveEntry) return null;
    const scored = entries.map((e) => ({
      id: e.id,
      score: computeEffectiveScore(e.base_score, e.vouch_count, e.snitch_count),
      snitches: e.snitch_count,
      vouches: e.vouch_count,
    }));

    const naughtySorted = [...scored].sort(
      (a, b) => b.score - a.score || b.snitches - a.snitches
    );
    const niceSorted = [...scored].sort(
      (a, b) => a.score - b.score || b.vouches - a.vouches
    );

    const naughtyRank = naughtySorted.findIndex((x) => x.id === myLiveEntry.id) + 1;
    const niceRank = niceSorted.findIndex((x) => x.id === myLiveEntry.id) + 1;
    const score = computeEffectiveScore(
      myLiveEntry.base_score,
      myLiveEntry.vouch_count,
      myLiveEntry.snitch_count
    );

    return {
      naughtyRank,
      niceRank,
      total: entries.length,
      score,
      verdict: getVerdict(score),
    };
  }, [entries, myLiveEntry]);

  function applyRoomChange() {
    const clean = sanitizeRoomCode(roomInput);
    setRoomCode(clean);
    setRoomInput(clean);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("room", clean);
      window.history.replaceState({}, "", url.toString());
    }
    toast.success(`Switched to room ${clean}`);
  }

  function startAudit() {
    const trimmed = displayName.trim();
    if (!trimmed) {
      if (soundOn) playTactileCue("oops");
      setMood("oops");
      toast.error("Drop your name first so your friends know who to snitch on.");
      return;
    }
    if (soundOn) playTactileCue("tap");
    setQuestionIdx(0);
    setAnswers({});
    setCurrentPick(null);
    setConfession("");
    setMood("thinking");
    setStage("quiz");
  }

  function handleOptionPick(opt: AuditOption) {
    setCurrentPick(opt);
    const question = AUDIT_QUESTIONS[questionIdx];
    setAnswers((prev) => ({ ...prev, [question.id]: opt }));

    if (opt.points >= 11) {
      setMood("oops");
      if (soundOn) playTactileCue("oops");
    } else if (opt.points === 0) {
      setMood("celebrate");
      if (soundOn) playTactileCue("success");
    } else {
      setMood("thinking");
      if (soundOn) playTactileCue("tap");
    }
  }

  function handleNextQuestion() {
    if (!currentPick) return;
    if (soundOn) playTactileCue("tap");

    if (questionIdx + 1 >= AUDIT_QUESTIONS.length) {
      setMood("thinking");
      setStage("confess");
      return;
    }
    setQuestionIdx((i) => i + 1);
    setCurrentPick(null);
    setMood("thinking");
  }

  async function submitAudit() {
    if (submitting) return;
    setSubmitting(true);

    const pickedOptions = Object.values(answers);
    const totalPoints = pickedOptions.reduce((sum, o) => sum + o.points, 0);
    const baseScore = normalizeBaseScore(totalPoints);
    const verdict = getVerdict(baseScore);
    const spiciest = [...pickedOptions].sort((a, b) => b.points - a.points)[0];

    const payload = {
      room_code: roomCode,
      display_name: displayName.trim().slice(0, 28),
      avatar_emoji: avatar,
      base_score: baseScore,
      verdict_key: verdict.key,
      verdict_title: verdict.title,
      worst_offense: spiciest?.tag ?? "",
      confession: confession.trim().slice(0, 160),
    };

    try {
      if (supabaseReady) {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("audit_entries")
          .insert(payload)
          .select("*")
          .single();

        if (error || !data) {
          throw new Error(error?.message ?? "Could not save verdict");
        }

        setEntries((prev) =>
          prev.some((r) => r.id === data.id) ? prev : [data, ...prev]
        );
        setMyEntryId(data.id);
        window.localStorage.setItem(`${MY_ENTRY_PREFIX}${roomCode}`, data.id);
      } else {
        const localRow: AuditEntryRow = {
          id: `local-${Date.now()}`,
          ...payload,
          vouch_count: 0,
          snitch_count: 0,
          created_at: new Date().toISOString(),
        };
        setEntries((prev) => [localRow, ...prev]);
        setMyEntryId(localRow.id);
      }

      setMood(baseScore >= 53 ? "oops" : "celebrate");
      if (soundOn) playTactileCue(baseScore >= 53 ? "oops" : "success");
      setStage("verdict");
      toast.success("Verdict stamped onto the live leaderboard!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save audit";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVote(entryId: string, voteType: "vouch" | "snitch") {
    if (!supabaseReady) return;
    const token = voterTokenRef.current || getOrCreateVoterToken();
    const existing = myVotes[entryId];
    setPendingVoteId(entryId);

    if (soundOn) {
      playTactileCue(voteType === "vouch" ? "success" : "oops");
    }

    try {
      const supabase = createClient();

      if (existing === voteType) {
        // Toggle off existing vote
        const { error } = await supabase
          .from("audit_votes")
          .delete()
          .eq("entry_id", entryId)
          .eq("voter_token", token);
        if (error) throw error;

        setMyVotes((prev) => {
          const next = { ...prev };
          delete next[entryId];
          return next;
        });
        toast("Vote removed");
      } else {
        // Upsert new or switched vote
        const { error } = await supabase.from("audit_votes").upsert(
          {
            entry_id: entryId,
            voter_token: token,
            vote_type: voteType,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "entry_id,voter_token" }
        );
        if (error) throw error;

        setMyVotes((prev) => ({ ...prev, [entryId]: voteType }));
        toast.success(
          voteType === "vouch"
            ? "Vouched! (-4 Naughty pts)"
            : "Snitched! (+5 Naughty pts)"
        );
      }

      // Immediately refresh row counts so UI updates even if Realtime lags
      const { data: refreshed } = await supabase
        .from("audit_entries")
        .select("*")
        .eq("id", entryId)
        .single();

      if (refreshed) {
        setEntries((prev) =>
          prev.map((row) => (row.id === refreshed.id ? refreshed : row))
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Vote failed");
    } finally {
      setPendingVoteId(null);
    }
  }

  async function copyShareCard() {
    if (!myLiveEntry || !myRanks) return;
    if (soundOn) playTactileCue("tap");
    const roomUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/?room=${encodeURIComponent(roomCode)}`
        : "";
    const shareText = [
      `🎅 2026 AFTER-HOURS NAUGHTY LIST AUDIT`,
      `${myLiveEntry.avatar_emoji} ${myLiveEntry.display_name}: ${myRanks.score}/100 Naughty (#${myRanks.naughtyRank} of ${myRanks.total})`,
      `Verdict: ${myRanks.verdict.emoji} ${myRanks.verdict.title}`,
      myLiveEntry.worst_offense ? `Top offense: ${myLiveEntry.worst_offense}` : null,
      myLiveEntry.confession ? `Confession: "${myLiveEntry.confession}"` : null,
      `Vouch for me or snitch on the live leaderboard: ${roomUrl}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // ignore in headless browsers
    }
    setCopiedCard(true);
    toast.success("Copied group-chat roast card!");
    setTimeout(() => setCopiedCard(false), 1800);
  }

  const currentQuestion = AUDIT_QUESTIONS[questionIdx];

  return (
    <div className="relative z-20 min-h-full flex flex-col">
      {/* Compact Sticky App Header */}
      <header className="sticky top-0 z-40 border-b-2 border-stone-border bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setStage("intro")}
            className="inline-flex shrink-0 items-center gap-2 font-display text-base font-extrabold tracking-tight text-ink cursor-pointer sm:text-lg"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-cranberry-lip border-b-3 bg-cranberry text-base">
              🎅
            </span>
            <span>naughty/audit</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              aria-label={soundOn ? "Mute sound cues" : "Enable sound cues"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-stone-border bg-surface text-ink-muted hover:text-ink cursor-pointer"
            >
              {soundOn ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <Pressable
              variant={stage === "leaderboard" ? "ink" : "paper"}
              size="sm"
              sound={soundOn}
              onClick={() =>
                setStage((s) =>
                  s === "leaderboard" ? (myLiveEntry ? "verdict" : "intro") : "leaderboard"
                )
              }
            >
              <Trophy className="h-3.5 w-3.5 text-marigold-lip" />
              <span>List</span>
              <span className="rounded-md bg-sand px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-ink">
                {entries.length}
              </span>
            </Pressable>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        <AnimatePresence mode="wait">
          {/* STAGE 1: INTRO */}
          {stage === "intro" && (
            <motion.div
              key="stage-intro"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={SPRINGS.gentle}
              className="space-y-8"
            >
              <div className="grid items-start gap-6 lg:grid-cols-12">
                {/* Editorial pitch */}
                <div className="lg:col-span-6 lg:pt-2">
                  <p className="inline-flex items-center gap-2 rounded-full border border-cranberry bg-cranberry-soft px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                    <Flame className="h-3.5 w-3.5 text-cranberry" />
                    Friends-Only · 2026 Holiday Edition
                  </p>

                  <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.03] tracking-[-0.03em] text-ink sm:text-5xl">
                    Official 2026 Naughty List Audit.
                  </h1>

                  <p className="mt-4 text-base leading-relaxed text-ink-muted">
                    8 brutally honest confessions about your 2 AM texts,
                    &ldquo;one drink&rdquo; lies, and holiday chaos. Finish to see
                    where you rank on the live crew leaderboard — then vouch for
                    your friends or snitch on them.
                  </p>

                  {/* Room selector pill */}
                  <div className="mt-6 rounded-2xl border-2 border-stone-border bg-surface p-3.5">
                    <label
                      htmlFor="room-code-input"
                      className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Crew Room Code (share with friends)
                    </label>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        id="room-code-input"
                        type="text"
                        value={roomInput}
                        onChange={(e) =>
                          setRoomInput(e.target.value.toUpperCase().slice(0, 16))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") applyRoomChange();
                        }}
                        placeholder="XMAS26"
                        className="h-10 min-w-0 flex-1 rounded-xl border-2 border-stone-border bg-paper px-3 font-mono text-sm font-bold uppercase tracking-wider text-ink focus:border-ink focus:outline-none"
                      />
                      <Pressable
                        variant="paper"
                        size="sm"
                        sound={soundOn}
                        onClick={applyRoomChange}
                        className="shrink-0 whitespace-nowrap"
                      >
                        Set Room
                      </Pressable>
                    </div>
                  </div>
                </div>

                {/* Sign-in-free player card */}
                <div className="rounded-3xl border-2 border-stone-border border-b-4 bg-surface p-6 lg:col-span-6">
                  <div className="flex items-center gap-4">
                    <SantaSprout mood={mood} />
                    <div>
                      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Santa&apos;s Auditor
                      </p>
                      <h2 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-ink">
                        Step up to the clipboard.
                      </h2>
                      <p className="mt-1 text-xs text-ink-muted">
                        Takes 60 seconds. Zero login required.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="player-name"
                        className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted"
                      >
                        Your Name / Nickname
                      </label>
                      <input
                        id="player-name"
                        type="text"
                        maxLength={28}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") startAudit();
                        }}
                        placeholder="e.g. Benj, Chaotic Sarah..."
                        className="mt-1.5 h-12 w-full rounded-2xl border-2 border-stone-border bg-paper px-4 text-base font-semibold text-ink placeholder:text-ink-muted/60 focus:border-ink focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Pick Your Festive Mugshot
                      </span>
                      <div className="mt-2 grid grid-cols-5 gap-2">
                        {AVATAR_CHOICES.map((emoji) => {
                          const selected = avatar === emoji;
                          return (
                            <motion.button
                              key={emoji}
                              type="button"
                              whileTap={{ y: 2, scale: 0.95 }}
                              transition={SPRINGS.snappy}
                              onClick={() => {
                                if (soundOn) playTactileCue("tap");
                                setAvatar(emoji);
                              }}
                              className={cn(
                                "flex h-11 items-center justify-center rounded-xl border-2 border-b-4 text-xl cursor-pointer transition-colors",
                                selected
                                  ? "border-marigold-lip bg-marigold-soft"
                                  : "border-stone-border bg-paper hover:bg-sand"
                              )}
                            >
                              {emoji}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-1 flex flex-col gap-2.5 sm:flex-row">
                      <Pressable
                        variant="cranberry"
                        size="lg"
                        sound={soundOn}
                        onClick={startAudit}
                        className="flex-1"
                      >
                        Start 2026 Audit
                        <ArrowRight className="h-4 w-4" />
                      </Pressable>
                      {entries.length > 0 && (
                        <Pressable
                          variant="paper"
                          size="lg"
                          sound={soundOn}
                          onClick={() => setStage("leaderboard")}
                        >
                          <Trophy className="h-4 w-4 text-marigold-lip" />
                          Rankings
                        </Pressable>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview of the live crew leaderboard right below */}
              {!loadingBoard && entries.length > 0 && (
                <NaughtyLeaderboard
                  roomCode={roomCode}
                  entries={entries}
                  myEntryId={myEntryId}
                  myVotes={myVotes}
                  pendingVoteId={pendingVoteId}
                  soundOn={soundOn}
                  onVote={handleVote}
                />
              )}
            </motion.div>
          )}

          {/* STAGE 2: 8-QUESTION SPICY QUIZ */}
          {stage === "quiz" && currentQuestion && (
            <motion.div
              key="stage-quiz"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={SPRINGS.gentle}
              className="mx-auto max-w-2xl"
            >
              <div className="rounded-3xl border-2 border-stone-border border-b-4 bg-surface p-5 sm:p-7">
                {/* Progress + live Naughty meter */}
                <div className="flex items-center gap-3">
                  <TactileProgressBar
                    progress={
                      (questionIdx + (currentPick ? 1 : 0)) /
                      AUDIT_QUESTIONS.length
                    }
                    tone={liveQuizScore >= 55 ? "cranberry" : "emerald"}
                  />
                  <motion.div
                    key={liveQuizScore}
                    initial={{ scale: 0.85 }}
                    animate={{ scale: 1 }}
                    transition={SPRINGS.bouncy}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border-2 border-cranberry bg-cranberry-soft px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-ink"
                  >
                    <Flame className="h-3.5 w-3.5 text-cranberry" />
                    {liveQuizScore}
                  </motion.div>
                </div>

                {/* Mascot + Question */}
                <div className="mt-5 flex items-start gap-4">
                  <SantaSprout mood={mood} />
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                      {currentQuestion.category} · {questionIdx + 1} of{" "}
                      {AUDIT_QUESTIONS.length}
                    </p>
                    <AnimatePresence mode="wait">
                      <motion.h2
                        key={currentQuestion.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={SPRINGS.gentle}
                        className="mt-1 font-display text-xl font-extrabold leading-snug tracking-tight text-ink sm:text-2xl"
                      >
                        {currentQuestion.prompt}
                      </motion.h2>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Tactile Answer Options */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={SPRINGS.gentle}
                    className="mt-5 space-y-2.5"
                  >
                    {currentQuestion.options.map((option, idx) => {
                      const chosen = currentPick?.id === option.id;
                      const isSpicy = option.points >= 11;
                      const isAngel = option.points === 0;

                      return (
                        <motion.button
                          key={option.id}
                          type="button"
                          whileHover={{ y: -1 }}
                          whileTap={{ y: 3, scale: 0.985 }}
                          transition={SPRINGS.snappy}
                          onClick={() => handleOptionPick(option)}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left transition-colors cursor-pointer",
                            chosen && isSpicy &&
                              "border-cranberry-lip bg-cranberry-soft text-ink",
                            chosen && isAngel &&
                              "border-emerald-lip bg-emerald-soft text-ink",
                            chosen && !isSpicy && !isAngel &&
                              "border-marigold-lip bg-marigold-soft text-ink",
                            !chosen &&
                              "border-stone-border bg-paper/75 text-ink hover:bg-sand/70"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-stone-border bg-surface font-mono text-xs font-bold text-ink-muted">
                              {idx + 1}
                            </span>
                            <span className="text-sm font-semibold leading-snug sm:text-[15px]">
                              {option.label}
                            </span>
                          </div>
                          {chosen && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={SPRINGS.bouncy}
                              className={cn(
                                "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-on-accent",
                                isSpicy
                                  ? "bg-cranberry"
                                  : isAngel
                                    ? "bg-emerald"
                                    : "bg-marigold-lip"
                              )}
                            >
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </motion.span>
                          )}
                        </motion.button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                {/* Instant Sprout Roast Banner + Continue */}
                <AnimatePresence>
                  {currentPick && (
                    <motion.div
                      key={currentPick.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={SPRINGS.snappy}
                      className={cn(
                        "mt-5 flex flex-col gap-3 rounded-2xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between",
                        currentPick.points >= 11
                          ? "border-cranberry bg-cranberry-soft/75"
                          : currentPick.points === 0
                            ? "border-emerald bg-emerald-soft/75"
                            : "border-marigold bg-marigold-soft/75"
                      )}
                    >
                      <div className="space-y-0.5">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                          {currentPick.points >= 11
                            ? `+${currentPick.points} Naughty · Yikes`
                            : currentPick.points === 0
                              ? "+0 Naughty · Suspiciously Pure"
                              : `+${currentPick.points} Naughty · Questionable`}
                        </p>
                        <p className="text-sm font-medium leading-snug text-ink">
                          {currentPick.roast}
                        </p>
                      </div>
                      <Pressable
                        variant={
                          currentPick.points >= 11 ? "cranberry" : "emerald"
                        }
                        size="md"
                        sound={soundOn}
                        onClick={handleNextQuestion}
                        className="shrink-0"
                      >
                        {questionIdx + 1 === AUDIT_QUESTIONS.length
                          ? "Final Step"
                          : "Continue"}
                        <ArrowRight className="h-4 w-4" />
                      </Pressable>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* STAGE 3: OPTIONAL 2026 CONFESSION */}
          {stage === "confess" && (
            <motion.div
              key="stage-confess"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={SPRINGS.gentle}
              className="mx-auto max-w-2xl"
            >
              <div className="rounded-3xl border-2 border-stone-border border-b-4 bg-surface p-6 sm:p-7">
                <div className="flex items-start gap-4">
                  <SantaSprout mood="thinking" />
                  <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-ink-muted">
                      Bonus Round · Optional
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                      Confess one 2026 sin for the leaderboard.
                    </h2>
                    <p className="mt-1 text-sm text-ink-muted">
                      Shows up on your card so friends can decide whether to vouch
                      or snitch.
                    </p>
                  </div>
                </div>

                <textarea
                  rows={3}
                  maxLength={160}
                  value={confession}
                  onChange={(e) => setConfession(e.target.value)}
                  placeholder="Write a cheeky one-liner (or leave blank to plead the Fifth)..."
                  className="mt-5 w-full rounded-2xl border-2 border-stone-border bg-paper p-4 text-sm font-medium text-ink placeholder:text-ink-muted/60 focus:border-ink focus:outline-none"
                />

                <div className="mt-3">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Or tap a quick confession:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CONFESSION_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          if (soundOn) playTactileCue("tap");
                          setConfession(chip);
                        }}
                        className="rounded-xl border border-stone-border bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-sand cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Pressable
                    variant="cranberry"
                    size="lg"
                    sound={soundOn}
                    disabled={submitting}
                    onClick={() => void submitAudit()}
                    className="flex-1"
                  >
                    <Sparkles className="h-4 w-4" />
                    {submitting ? "Stamping Verdict..." : "Stamp My Verdict & Rank Me"}
                  </Pressable>
                </div>
              </div>
            </motion.div>
          )}

          {/* STAGE 4: VERDICT + LIVE LEADERBOARD */}
          {stage === "verdict" && myLiveEntry && myRanks && (
            <motion.div
              key="stage-verdict"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={SPRINGS.gentle}
              className="space-y-8"
            >
              {/* Verdict Stamp Hero Card */}
              <div className="relative overflow-hidden rounded-3xl border-2 border-stone-border border-b-4 bg-surface p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <SantaSprout
                      mood={myRanks.score >= 53 ? "oops" : "celebrate"}
                    />
                    <div>
                      <motion.span
                        initial={{ scale: 1.5, rotate: -10, opacity: 0 }}
                        animate={{ scale: 1, rotate: -3, opacity: 1 }}
                        transition={SPRINGS.bouncy}
                        className={cn(
                          "inline-block rounded-xl border-2 px-3 py-1 font-mono text-xs font-extrabold uppercase tracking-wider",
                          myRanks.verdict.tone === "emerald" &&
                            "border-emerald-lip bg-emerald-soft text-ink",
                          myRanks.verdict.tone === "marigold" &&
                            "border-marigold-lip bg-marigold-soft text-ink",
                          myRanks.verdict.tone === "coral" &&
                            "border-coral-lip bg-coral-soft text-ink",
                          myRanks.verdict.tone === "ink" &&
                            "border-cranberry-lip bg-cranberry text-on-accent"
                        )}
                      >
                        {myRanks.verdict.stamp}
                      </motion.span>

                      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                        {myLiveEntry.avatar_emoji} {myLiveEntry.display_name}:{" "}
                        {myRanks.verdict.title}
                      </h1>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-muted">
                        {myRanks.verdict.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Big Live Rank Readout */}
                  <div className="grid grid-cols-2 gap-2.5 sm:min-w-[220px]">
                    <div className="rounded-2xl border-2 border-cranberry bg-cranberry-soft/65 p-3 text-center">
                      <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                        Naughty Rank
                      </div>
                      <div className="mt-0.5 font-display text-3xl font-extrabold tabular-nums text-ink">
                        #{myRanks.naughtyRank}
                      </div>
                      <div className="font-mono text-[10px] text-ink-muted">
                        of {myRanks.total}
                      </div>
                    </div>
                    <div className="rounded-2xl border-2 border-emerald bg-emerald-soft/65 p-3 text-center">
                      <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                        Nice Rank
                      </div>
                      <div className="mt-0.5 font-display text-3xl font-extrabold tabular-nums text-ink">
                        #{myRanks.niceRank}
                      </div>
                      <div className="font-mono text-[10px] text-ink-muted">
                        of {myRanks.total}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Score Bar */}
                <div className="mt-6">
                  <TactileProgressBar
                    progress={myRanks.score / 100}
                    label={`Live Naughty Score (${myLiveEntry.vouch_count} vouches · ${myLiveEntry.snitch_count} snitches)`}
                    tone={
                      myRanks.score >= 75
                        ? "cranberry"
                        : myRanks.score >= 50
                          ? "coral"
                          : myRanks.score >= 25
                            ? "marigold"
                            : "emerald"
                    }
                  />
                </div>

                {/* Share & Retake Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Pressable
                    variant="emerald"
                    size="md"
                    sound={soundOn}
                    onClick={copyShareCard}
                  >
                    {copiedCard ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copied Roast Card!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy Group-Chat Verdict
                      </>
                    )}
                  </Pressable>
                  <Pressable
                    variant="paper"
                    size="md"
                    sound={soundOn}
                    onClick={() => {
                      setStage("intro");
                      setMood("idle");
                    }}
                  >
                    <RotateCcw className="h-4 w-4" />
                    Take Again / Pass Phone
                  </Pressable>
                </div>
              </div>

              {/* Full Live Naughty & Nice Leaderboard */}
              <NaughtyLeaderboard
                roomCode={roomCode}
                entries={entries}
                myEntryId={myEntryId}
                myVotes={myVotes}
                pendingVoteId={pendingVoteId}
                soundOn={soundOn}
                onVote={handleVote}
                onTakeAudit={() => setStage("intro")}
              />
            </motion.div>
          )}

          {/* STANDALONE LEADERBOARD VIEW */}
          {stage === "leaderboard" && (
            <motion.div
              key="stage-leaderboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={SPRINGS.gentle}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Pressable
                  variant="paper"
                  size="sm"
                  sound={soundOn}
                  onClick={() => setStage(myLiveEntry ? "verdict" : "intro")}
                >
                  ← {myLiveEntry ? "Back to My Verdict" : "Take the Audit"}
                </Pressable>
                <Pressable
                  variant="cranberry"
                  size="sm"
                  sound={soundOn}
                  onClick={() => {
                    setStage("intro");
                    setMood("idle");
                  }}
                >
                  + Add Another Friend
                </Pressable>
              </div>

              <NaughtyLeaderboard
                roomCode={roomCode}
                entries={entries}
                myEntryId={myEntryId}
                myVotes={myVotes}
                pendingVoteId={pendingVoteId}
                soundOn={soundOn}
                onVote={handleVote}
                onTakeAudit={() => setStage("intro")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
