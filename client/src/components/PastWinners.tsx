import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Crown, Trophy } from "lucide-react";
import {
  getPastSeasons,
  type PastSeason,
  type PastSeasonWinner,
  type SeasonBoard,
} from "../api/seasonLeaderboard.js";
import { cn } from "../lib/cn.js";
import { Avatar, RCoin, CenteredSpinner } from "./ui/index.js";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

const BOARDS: { key: SeasonBoard; title: string }[] = [
  { key: "games", title: "Most games" },
  { key: "points", title: "Most points" },
];

function Prize({ amount }: { amount: number }) {
  if (amount <= 0) return null;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold tabular-nums text-amber-400">
      <RCoin size={11} />
      {amount}
    </span>
  );
}

function BoardWinners({
  title,
  winners,
}: {
  title: string;
  winners: PastSeasonWinner[];
}) {
  const [champion, ...rest] = [...winners].sort((a, b) => a.rank - b.rank);
  return (
    <div className="rounded-xl bg-base-content/4 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-base-content/40">
        {title}
      </p>
      {!champion ? (
        <p className="py-4 text-center text-sm text-base-content/60">
          No winner
        </p>
      ) : (
        <>
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-linear-to-r from-amber-400/25 to-amber-400/0 p-2.5 ring-1 ring-inset ring-amber-400/45">
            <Avatar
              username={champion.username}
              gradient={champion.avatarGradient}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <Link
                to={`/profile/${champion.username}`}
                className="block truncate font-bold hover:underline"
              >
                {champion.username}
              </Link>
              <p className="flex items-center gap-1.5 text-xs text-base-content/60">
                <Crown className="h-3.5 w-3.5 text-amber-400" />
                Champion
                {champion.value != null && ` · ${champion.value} games`}
              </p>
            </div>
            <Prize amount={champion.prize} />
          </div>
          {rest.length > 0 && (
            <ul className="mt-1.5">
              {rest.map((w) => (
                <li
                  key={w.user}
                  className="flex items-center gap-2.5 px-2.5 py-1.5 text-sm"
                >
                  <span className="w-4 shrink-0 text-center text-xs font-semibold tabular-nums text-base-content/50">
                    {w.rank}
                  </span>
                  <Avatar
                    username={w.username}
                    gradient={w.avatarGradient}
                    size="xs"
                  />
                  <Link
                    to={`/profile/${w.username}`}
                    className="min-w-0 flex-1 truncate hover:underline"
                  >
                    {w.username}
                  </Link>
                  <Prize amount={w.prize} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

/** Collapsed "Past winners" drop down. Nothing is fetched until it's first
 *  opened, and only one season shows at a time so it never stacks up. */
export function PastWinners() {
  const [open, setOpen] = useState(false);
  const [seasons, setSeasons] = useState<PastSeason[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  function load() {
    setFailed(false);
    getPastSeasons()
      .then((r) =>
        setSeasons([...r.seasons].sort((a, b) => b.season - a.season)),
      )
      .catch(() => setFailed(true));
  }

  function toggle() {
    if (!open && !seasons) load();
    setOpen(!open);
  }

  const season = seasons?.find((s) => s.season === picked) ?? seasons?.[0];

  return (
    <div className="overflow-hidden rounded-2xl bg-base-200/70">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 px-4 py-3 text-left"
      >
        <Trophy className="h-4 w-4 text-amber-400" />
        <span className="flex-1 text-sm font-semibold">Past winners</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-base-content/60 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <div className="space-y-3 px-3 pb-3">
          {failed ? (
            <p className="py-4 text-center text-sm text-base-content/60">
              Couldn't load past winners.{" "}
              <button type="button" onClick={load} className="underline">
                Try again
              </button>
            </p>
          ) : !seasons ? (
            <CenteredSpinner className="py-8" />
          ) : !season ? (
            <p className="py-4 text-center text-sm text-base-content/60">
              No finished seasons yet.
            </p>
          ) : (
            <>
              <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
                {seasons.map((s) => (
                  <button
                    key={s.season}
                    type="button"
                    onClick={() => setPicked(s.season)}
                    aria-pressed={s.season === season.season}
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
                      s.season === season.season
                        ? "bg-primary/20 ring-1 ring-inset ring-primary/40"
                        : "bg-base-content/8 text-base-content/70",
                    )}
                  >
                    Season {s.season}
                  </button>
                ))}
              </div>
              <p className="px-1 text-xs text-base-content/50">
                {fmtDate(season.startsAt)} to {fmtDate(season.endsAt)}
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {BOARDS.map((b) => (
                  <BoardWinners
                    key={b.key}
                    title={b.title}
                    winners={season.winners.filter((w) => w.board === b.key)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
