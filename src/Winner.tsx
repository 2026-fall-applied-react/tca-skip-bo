import { Navigate, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { formatDuration } from "./gameResults";
import type { GameResult } from "./gameResults";
import { CookieJar } from "./CookieJar";

type WinnerProps = {
  result: GameResult | null;
  setTitle: (title: string) => void;
};

const confettiColors = [
  "var(--color-skipbo-purple)",
  "var(--color-skipbo-green)",
  "var(--color-skipbo-pink)",
  "var(--color-skipbo-red)",
  "var(--color-skipbo-blue)",
];

type ConfettiPiece = {
  left: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
};

const makeConfetti = (): ConfettiPiece[] =>
  Array.from({ length: 30 }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 2.5 + Math.random() * 2,
    color: confettiColors[i % confettiColors.length],
    size: 6 + Math.random() * 6,
  }));

export const Winner: React.FC<WinnerProps> = ({ result, setTitle }) => {
  const nav = useNavigate();
  const [confetti] = useState(makeConfetti);

  useEffect(() => {
    setTitle("Winner");
  }, [setTitle]);

  if (!result) {
    return <Navigate to="/" replace />;
  }

  const durationMs = Date.parse(result.end) - Date.parse(result.start);
  const duration =
    durationMs < 1000 ? "less than a second" : formatDuration(durationMs);

  return (
    <div className="pb-20">
      <div className="confetti" aria-hidden="true">
        {confetti.map((piece, index) => (
          <span
            key={index}
            className="confetti-piece"
            style={{
              left: `${piece.left}%`,
              width: `${piece.size}px`,
              height: `${piece.size * 1.6}px`,
              backgroundColor: piece.color,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="card bg-base-200 shadow-lg mt-6 skipbo-card">
        <div className="card-body items-center text-center">
          <h2 className="text-4xl font-bold break-words max-w-full">
            {result.winner}
          </h2>
          <p className="text-xl">Congratulations on the win!</p>
          <p>Game duration: {duration}</p>
          {result.rounds !== undefined && <p>Rounds played: {result.rounds}</p>}
          {result.stockpileRemaining && (
            <div className="mt-2 w-full max-w-xs">
              <h3 className="font-bold mb-1">Cards left in stockpile</h3>
              <ul className="flex flex-col gap-1">
                {result.players.map((player) => (
                  <li key={player} className="flex justify-between gap-4">
                    <span className="break-words min-w-0">{player}</span>
                    <span>{result.stockpileRemaining?.[player] ?? "?"}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            className="btn btn-lg mt-4 skipbo-setup-btn"
            onClick={() => nav("/")}
          >
            Back to Leaderboard
          </button>
        </div>
      </div>

      <CookieJar />
    </div>
  );
};
