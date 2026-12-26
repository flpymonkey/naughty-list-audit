"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Copy,
  RotateCcw,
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
import {
  CustomsSealSvg,
  SnowCapLedgeSvg,
  SnowflakeStampSvg,
  VerdictStampSvg,
} from "./rough-stamps";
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
    toast.success(`Switched docket to room ${clean}.`);
  }

  function startAudit() {
    const trimmed = displayName.trim();
    if (!trimmed) {
      if (soundOn) playTactileCue("oops");
      setMood("oops");
      toast.error("Write a name first so the room knows whose file this is.");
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
      toast.success("File stamped onto the room manifest.");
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
        toast("Vote cleared.");
      } else {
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
            ? "Vouched (-4 pts)."
            : "Snitched (+5 pts)."
        );
      }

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
      `TERMINAL 12 // 2026 AFTER-HOURS NAUGHTY AUDIT`,
      `${myLiveEntry.avatar_emoji} ${myLiveEntry.display_name}: ${myRanks.score}/100 Guilty (#${myRanks.naughtyRank} of ${myRanks.total})`,
      `Stamp: ${myRanks.verdict.stamp} — ${myRanks.verdict.title}`,
      myLiveEntry.worst_offense ? `Flagged for: ${myLiveEntry.worst_offense}` : null,
      myLiveEntry.confession ? `Declared: "${myLiveEntry.confession}"` : null,
      `Vouch (-4) or Snitch (+5) on the room manifest: ${roomUrl}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // ignore in headless browsers
    }
    setCopiedCard(true);
    toast.success("Roast card copied to clipboard.");
    setTimeout(() => setCopiedCard(false), 1800);
  }

  const currentQuestion = AUDIT_QUESTIONS[questionIdx];

  return (
    <div className="relative z-20 flex min-h-full flex-col px-3 py-4 sm:px-6 sm:py-8">
      {/*
        ANTI-ALGORITHM LAYOUT PIVOT ("one big shape and nothing else"):
        Instead of a floating dark-glass navbar + two rounded SaaS cards,
        the entire app lives inside one monumental screen-printed customs tag.
      */}
      <main className="mx-auto w-full max-w-4xl flex-1">
        <div className="relative border-[3px] border-ink bg-surface docket-shadow">
          {/* Hand-cut screen-print snow drifts resting on the top edges of the docket */}
          <SnowCapLedgeSvg
            side="left"
            className="absolute -top-[11px] left-3 z-20 h-[18px] w-[96px] sm:left-5 sm:h-[20px] sm:w-[112px]"
          />
          <SnowCapLedgeSvg
            side="right"
            className="absolute -top-[11px] right-3 z-20 hidden h-[18px] w-[92px] sm:block sm:right-6 sm:h-[20px] sm:w-[106px]"
          />

          {/* TOP BAGGAGE-TAG STUB + INSPECTION BAR */}
          <header className="relative border-b-2 border-ink bg-ink text-on-accent">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
              <button
                type="button"
                onClick={() => setStage("intro")}
                className="inline-flex min-w-0 items-center gap-2 text-left font-mono text-xs font-bold uppercase tracking-widest text-on-accent cursor-pointer"
              >
                <span className="inline-block h-3 w-3 shrink-0 bg-cranberry" />
                <SnowflakeStampSvg className="h-3.5 w-3.5 text-surface/90" />
                <span className="truncate">NORTH POLE // TERM 12</span>
              </button>

              {/* Center punched baggage-tag lanyard eyelet on desktop */}
              <span
                aria-hidden="true"
                className="hidden h-4 w-4 rounded-full border-2 border-on-accent/70 bg-paper md:inline-block"
              />

              <div className="flex items-center gap-2">
                <span className="hidden border border-on-accent/35 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-marigold sm:inline-block">
                  ROOM {roomCode}
                </span>

                <button
                  type="button"
                  onClick={() => setSoundOn((v) => !v)}
                  aria-label={soundOn ? "Mute sound cues" : "Enable sound cues"}
                  className="inline-flex h-8 w-8 items-center justify-center border border-on-accent/40 text-on-accent hover:bg-on-accent/10 cursor-pointer"
                >
                  {soundOn ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setStage((s) =>
                      s === "leaderboard"
                        ? myLiveEntry
                          ? "verdict"
                          : "intro"
                        : "leaderboard"
                    )
                  }
                  className={cn(
                    "inline-flex h-8 items-center gap-2 border border-on-accent px-2.5 font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors",
                    stage === "leaderboard"
                      ? "bg-marigold text-on-marigold border-marigold"
                      : "bg-cranberry text-on-accent border-cranberry hover:brightness-110"
                  )}
                >
                  <span>Manifest</span>
                  <span className="bg-ink/25 px-1.5 py-0.5 tabular-nums">
                    {entries.length}
                  </span>
                </button>
              </div>
            </div>
          </header>

          {/* STAGE BODY INSIDE THE SINGLE MONUMENTAL FORM */}
          <AnimatePresence mode="wait">
            {/* STAGE 1: INTRO / CUSTOMS INTAKE DOCKET */}
            {stage === "intro" && (
              <motion.div
                key="stage-intro"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRINGS.gentle}
              >
                {/* POSTER-SCALE STENCIL STATEMENT BAND */}
                <div className="grid border-b-2 border-ink md:grid-cols-12">
                  <div className="min-w-0 p-5 sm:p-7 md:col-span-9 md:border-r-2 md:border-ink">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-cranberry">
                      <SnowflakeStampSvg className="h-3.5 w-3.5 text-cranberry" />
                      <span>NORTH POLE CUSTOMS DESK</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-ink-muted">DEC 25 · 02:14 AM</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-ink-muted">NO LOGIN</span>
                    </div>

                    <h1 className="mt-3 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
                      Did you behave this year?
                    </h1>

                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                      Eight questions everyone dodges at dinner. Answer honestly.
                      Your room sees the score, reads your confession, and votes
                      on whether you lied.
                    </p>
                  </div>

                  {/* Oversized numeric index + real rough.py customs seal */}
                  <div className="flex items-center justify-between gap-4 border-t-2 border-ink bg-sand/75 p-4 md:col-span-3 md:flex-col md:justify-center md:border-t-0 md:p-5">
                    <CustomsSealSvg roomCode={roomCode} />
                    <div className="text-right font-mono md:text-center">
                      <div className="font-display text-4xl font-bold leading-none tabular-nums text-ink">
                        08
                      </div>
                      <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                        DECLARED ITEMS
                      </div>
                    </div>
                  </div>
                </div>

                {/* PERFORATED TEAR LINE */}
                <div className="docket-tear w-full" aria-hidden="true" />

                {/* COMPARTMENTALIZED INTAKE FORM (NO FLOATING CARDS) */}
                <div className="grid md:grid-cols-12">
                  {/* Left compartment: Inspector + Room Code */}
                  <div className="flex flex-col justify-between gap-5 border-b-2 border-ink bg-sand/45 p-5 sm:p-6 md:col-span-5 md:border-b-0 md:border-r-2">
                    <div className="flex items-start gap-4">
                      <SantaSprout mood={mood} />
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-cranberry">
                          DUTY INSPECTOR
                        </p>
                        <p className="mt-1 font-display text-xl font-bold uppercase leading-tight text-ink">
                          Empty your pockets.
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                          Takes one minute. Friends can vouch (-4) or snitch (+5)
                          once your file hits the manifest.
                        </p>
                      </div>
                    </div>

                    <div className="border-t-2 border-ink/25 pt-4">
                      <label
                        htmlFor="room-code-input"
                        className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted"
                      >
                        Crew Room Code (shared link)
                      </label>
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          id="room-code-input"
                          type="text"
                          value={roomInput}
                          onChange={(e) =>
                            setRoomInput(
                              e.target.value.toUpperCase().slice(0, 16)
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") applyRoomChange();
                          }}
                          placeholder="XMAS26"
                          className="h-9 min-w-0 flex-1 border-2 border-ink bg-surface px-3 font-mono text-sm font-bold uppercase tracking-wider text-ink focus:bg-marigold-soft/40 focus:outline-none"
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

                  {/* Right compartment: Name + Stamp Mark + Submit */}
                  <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 md:col-span-7">
                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="player-name"
                          className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted"
                        >
                          01. Name on Docket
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
                          placeholder="Write what your friends call you"
                          className="mt-1.5 h-12 w-full border-2 border-ink bg-surface px-3.5 text-base font-semibold text-ink placeholder:text-ink-muted/65 focus:bg-marigold-soft/35 focus:outline-none"
                        />
                      </div>

                      <div>
                        <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                          02. Stamp Mark
                        </span>
                        <div className="mt-2 grid grid-cols-5 gap-1.5">
                          {AVATAR_CHOICES.map((emoji) => {
                            const selected = avatar === emoji;
                            return (
                              <motion.button
                                key={emoji}
                                type="button"
                                whileTap={{ y: 2, scale: 0.96 }}
                                transition={SPRINGS.snappy}
                                onClick={() => {
                                  if (soundOn) playTactileCue("tap");
                                  setAvatar(emoji);
                                }}
                                className={cn(
                                  "flex h-11 items-center justify-center border-2 border-ink border-b-4 text-xl cursor-pointer transition-colors",
                                  selected
                                    ? "bg-marigold text-on-marigold"
                                    : "bg-surface hover:bg-sand"
                                )}
                              >
                                {emoji}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                      <Pressable
                        variant="cranberry"
                        size="lg"
                        sound={soundOn}
                        onClick={startAudit}
                        className="flex-1"
                      >
                        Open My File
                        <ArrowRight className="h-4 w-4" />
                      </Pressable>
                      {entries.length > 0 && (
                        <Pressable
                          variant="paper"
                          size="lg"
                          sound={soundOn}
                          onClick={() => setStage("leaderboard")}
                        >
                          Read Manifest ({entries.length})
                        </Pressable>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live room manifest directly attached below the tear line */}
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

            {/* STAGE 2: 8-ITEM INSPECTION QUIZ */}
            {stage === "quiz" && currentQuestion && (
              <motion.div
                key="stage-quiz"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRINGS.gentle}
              >
                {/* Progress & Running Guilt Meter Strip */}
                <div className="flex flex-col gap-3 border-b-2 border-ink bg-sand/70 p-4 sm:flex-row sm:items-center sm:px-6">
                  <div className="min-w-0 flex-1">
                    <TactileProgressBar
                      progress={
                        (questionIdx + (currentPick ? 1 : 0)) /
                        AUDIT_QUESTIONS.length
                      }
                      label={`INSPECTION PROGRESS (${questionIdx + 1} / ${AUDIT_QUESTIONS.length})`}
                      tone={liveQuizScore >= 55 ? "cranberry" : "emerald"}
                    />
                  </div>
                  <motion.div
                    key={liveQuizScore}
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={SPRINGS.bouncy}
                    className="inline-flex shrink-0 items-center justify-between gap-3 border-2 border-ink bg-surface px-3 py-1.5 font-mono text-xs font-bold uppercase tabular-nums text-ink"
                  >
                    <span className="text-ink-muted">GUILT SCORE</span>
                    <span className="text-base text-cranberry">
                      {liveQuizScore}
                    </span>
                  </motion.div>
                </div>

                <div className="p-5 sm:p-7">
                  {/* Inspector + Prompt */}
                  <div className="flex items-start gap-4">
                    <SantaSprout mood={mood} />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-cranberry">
                        {currentQuestion.category}
                      </p>
                      <AnimatePresence mode="wait">
                        <motion.h2
                          key={currentQuestion.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={SPRINGS.gentle}
                          className="mt-1.5 font-display text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl"
                        >
                          {currentQuestion.prompt}
                        </motion.h2>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* 4 Numbered Declaration Checkboxes */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentQuestion.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={SPRINGS.gentle}
                      className="mt-6 space-y-2.5"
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
                            whileTap={{ y: 2, scale: 0.99 }}
                            transition={SPRINGS.snappy}
                            onClick={() => handleOptionPick(option)}
                            className={cn(
                              "flex w-full items-center justify-between gap-3 border-2 border-ink border-b-4 px-4 py-3.5 text-left transition-colors cursor-pointer",
                              chosen &&
                                isSpicy &&
                                "bg-cranberry-soft text-ink",
                              chosen &&
                                isAngel &&
                                "bg-emerald-soft text-ink",
                              chosen &&
                                !isSpicy &&
                                !isAngel &&
                                "bg-marigold-soft text-ink",
                              !chosen && "bg-surface text-ink hover:bg-sand/70"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={cn(
                                  "inline-flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink font-mono text-xs font-bold",
                                  chosen
                                    ? "bg-ink text-on-accent"
                                    : "bg-sand text-ink"
                                )}
                              >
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
                                  "inline-flex h-6 w-6 shrink-0 items-center justify-center border border-ink text-on-accent",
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

                  {/* Blunt Inspector Margin Note + Next */}
                  <AnimatePresence>
                    {currentPick && (
                      <motion.div
                        key={currentPick.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={SPRINGS.snappy}
                        className={cn(
                          "mt-5 flex flex-col gap-3 border-2 border-ink p-4 sm:flex-row sm:items-center sm:justify-between",
                          currentPick.points >= 11
                            ? "bg-cranberry-soft"
                            : currentPick.points === 0
                              ? "bg-emerald-soft"
                              : "bg-marigold-soft"
                        )}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                            {currentPick.points >= 11
                              ? `+${currentPick.points} PTS // FLAGGED`
                              : currentPick.points === 0
                                ? "+0 PTS // UNVERIFIED"
                                : `+${currentPick.points} PTS // NOTED`}
                          </p>
                          <p className="text-sm font-semibold leading-snug text-ink">
                            {currentPick.roast}
                          </p>
                        </div>
                        <Pressable
                          variant={
                            currentPick.points >= 11 ? "cranberry" : "ink"
                          }
                          size="md"
                          sound={soundOn}
                          onClick={handleNextQuestion}
                          className="shrink-0"
                        >
                          {questionIdx + 1 === AUDIT_QUESTIONS.length
                            ? "Sin Box"
                            : "Next Item"}
                          <ArrowRight className="h-4 w-4" />
                        </Pressable>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* STAGE 3: OPTIONAL SIN BOX DECLARATION */}
            {stage === "confess" && (
              <motion.div
                key="stage-confess"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRINGS.gentle}
                className="p-5 sm:p-7"
              >
                <div className="flex items-start gap-4 border-b-2 border-ink pb-5">
                  <SantaSprout mood="thinking" />
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-cranberry">
                      SECTION B // OPTIONAL SIN BOX
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl">
                      Anything else to declare?
                    </h2>
                    <p className="mt-1 text-sm text-ink-muted">
                      Prints on your manifest row so friends can decide whether
                      to vouch or snitch. Leave blank to stay quiet.
                    </p>
                  </div>
                </div>

                <textarea
                  rows={3}
                  maxLength={160}
                  value={confession}
                  onChange={(e) => setConfession(e.target.value)}
                  placeholder="Write one honest sentence (or leave blank)..."
                  className="mt-5 w-full border-2 border-ink bg-surface p-3.5 text-sm font-medium text-ink placeholder:text-ink-muted/65 focus:bg-marigold-soft/35 focus:outline-none"
                />

                <div className="mt-4">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Standard Declarations (tap to fill):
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
                        className="border-2 border-ink bg-sand/70 px-3 py-1.5 text-left text-xs font-semibold text-ink transition-colors hover:bg-marigold-soft cursor-pointer"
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
                    {submitting
                      ? "Stamping File..."
                      : "Stamp Verdict & Post to Room"}
                  </Pressable>
                </div>
              </motion.div>
            )}

            {/* STAGE 4: STAMPED VERDICT + LIVE MANIFEST */}
            {stage === "verdict" && myLiveEntry && myRanks && (
              <motion.div
                key="stage-verdict"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRINGS.gentle}
              >
                <div className="p-5 sm:p-7">
                  <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      <SantaSprout
                        mood={myRanks.score >= 53 ? "oops" : "celebrate"}
                      />
                      <div className="min-w-0">
                        {/* Real rough.py rubber verdict stamp slamming down */}
                        <motion.div
                          initial={{ scale: 1.35, rotate: -10, opacity: 0 }}
                          animate={{ scale: 1, rotate: -3, opacity: 1 }}
                          transition={SPRINGS.bouncy}
                          className="inline-block"
                        >
                          <VerdictStampSvg
                            stamp={myRanks.verdict.stamp}
                            sublabel={`SCORE ${myRanks.score}/100 · ROOM ${roomCode}`}
                            tone={myRanks.verdict.tone}
                          />
                        </motion.div>

                        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-ink sm:text-4xl">
                          {myLiveEntry.avatar_emoji} {myLiveEntry.display_name}:{" "}
                          {myRanks.verdict.title}
                        </h1>
                        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-muted">
                          {myRanks.verdict.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Crisp Tabular Rank Boxes */}
                    <div className="grid shrink-0 grid-cols-2 gap-2.5 md:w-[220px]">
                      <div className="border-2 border-ink bg-cranberry-soft p-3 text-center">
                        <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                          Guilty Rank
                        </div>
                        <div className="mt-0.5 font-display text-3xl font-bold tabular-nums text-ink">
                          #{myRanks.naughtyRank}
                        </div>
                        <div className="font-mono text-[10px] text-ink-muted">
                          OF {myRanks.total}
                        </div>
                      </div>
                      <div className="border-2 border-ink bg-emerald-soft p-3 text-center">
                        <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                          Clean Rank
                        </div>
                        <div className="mt-0.5 font-display text-3xl font-bold tabular-nums text-ink">
                          #{myRanks.niceRank}
                        </div>
                        <div className="font-mono text-[10px] text-ink-muted">
                          OF {myRanks.total}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Live Score Meter */}
                  <div className="mt-6 border-t-2 border-ink/25 pt-5">
                    <TactileProgressBar
                      progress={myRanks.score / 100}
                      label={`LIVE SCORE (${myLiveEntry.vouch_count} VOUCHES · ${myLiveEntry.snitch_count} SNITCHES)`}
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

                  {/* Share & Retake Controls */}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Pressable
                      variant="ink"
                      size="md"
                      sound={soundOn}
                      onClick={copyShareCard}
                    >
                      {copiedCard ? (
                        <>
                          <Check className="h-4 w-4 text-marigold" />
                          Copied Roast Card
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Roast Card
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
                      Pass Phone / New File
                    </Pressable>
                  </div>
                </div>

                {/* Live Manifest directly below */}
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

            {/* STAGE 5: STANDALONE MANIFEST VIEW */}
            {stage === "leaderboard" && (
              <motion.div
                key="stage-leaderboard"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={SPRINGS.gentle}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 bg-sand/50 px-4 py-3 sm:px-6">
                  <Pressable
                    variant="paper"
                    size="sm"
                    sound={soundOn}
                    onClick={() => setStage(myLiveEntry ? "verdict" : "intro")}
                  >
                    ← {myLiveEntry ? "Back to My Verdict" : "Back to Intake"}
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
                    + File Another Friend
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

          {/* BOTTOM SCREEN-PRINT REGISTRATION STRIP */}
          <footer className="halftone-strip flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink bg-sand/75 px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink-muted sm:px-6">
            <span>NORTH POLE TERMINAL 12 · EXP/ANTI-ALGORITHM</span>
            <span>SCREEN PRINT · ROUGH.PY STAMPS · LIVE SUPABASE</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
