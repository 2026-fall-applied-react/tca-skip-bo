import { useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import type { GameResult } from "./gameResults";
import { Stepper } from "./Stepper";

type PlayProps = {
  addNewGameResult: (result: GameResult) => void;
  setTitle: (title: string) => void;
  selectedPlayers: string[];
  stockpileSize: number;
};

// pick: first round, choose who is up; handoff: pass the phone; turn: take turn
type Phase = "pick" | "handoff" | "turn";

export const Play: React.FC<PlayProps> = ({
  addNewGameResult,
  setTitle,
  selectedPlayers,
  stockpileSize,
}) => {
  const nav = useNavigate();

  const [startTimestamp] = useState(() => new Date().toISOString());
  const [phase, setPhase] = useState<Phase>("pick");
  // Turn order, built up during the first round
  const [order, setOrder] = useState<string[]>([]);
  const [pendingPlayer, setPendingPlayer] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      selectedPlayers.map((player) => [player, stockpileSize]),
    ),
  );
  const [turnsTaken, setTurnsTaken] = useState(0);
  const [played, setPlayed] = useState(0);
  const [choosingWinner, setChoosingWinner] = useState(false);
  const recorded = useRef(false);

  useEffect(() => {
    setTitle("Play");
  }, [setTitle]);

  const handleGameOver = (
    winner: string,
    finalRemaining: Record<string, number>,
    completedTurns: number,
  ) => {
    if (recorded.current) return;
    recorded.current = true;

    const newGame: GameResult = {
      winner: winner,
      players: selectedPlayers,
      start: startTimestamp,
      end: new Date().toISOString(),
      stockpileRemaining: finalRemaining,
      rounds: Math.max(1, Math.ceil(completedTurns / selectedPlayers.length)),
    };

    addNewGameResult(newGame);
    nav("/Winner", { replace: true });
  };

  if (selectedPlayers.length === 0) {
    return <p>No players selected. Go back to Setup to choose players.</p>;
  }

  const playerCount = selectedPlayers.length;
  const firstRound = order.length < playerCount;
  const currentPlayer = firstRound
    ? pendingPlayer
    : order[turnsTaken % playerCount];
  const round = Math.floor(turnsTaken / playerCount) + 1;
  const currentRemaining = currentPlayer
    ? (remaining[currentPlayer] ?? stockpileSize)
    : 0;
  const wins = played === currentRemaining;

  const endTurn = () => {
    if (!currentPlayer) return;

    const nextRemaining = {
      ...remaining,
      [currentPlayer]: currentRemaining - played,
    };

    if (wins) {
      handleGameOver(currentPlayer, nextRemaining, turnsTaken + 1);
      return;
    }

    const nextOrder = firstRound ? [...order, currentPlayer] : order;

    setRemaining(nextRemaining);
    setOrder(nextOrder);
    setPendingPlayer(null);
    setTurnsTaken((count) => count + 1);
    setPlayed(0);
    setPhase(nextOrder.length < playerCount ? "pick" : "handoff");
  };

  return (
    <div className="flex flex-col gap-6 pb-6">
      <div className="card bg-base-200 shadow-lg skipbo-card">
        <div className="card-body items-center text-center gap-5">
          <p className="text-sm uppercase tracking-wide opacity-70">
            Round {round}
          </p>

          {phase === "pick" && (
            <>
              <h2 className="text-2xl font-bold">
                {turnsTaken === 0 ? "Who's first?" : "Who's up next?"}
              </h2>
              <div className="flex flex-col gap-3 w-full max-w-xs">
                {selectedPlayers
                  .filter((player) => !order.includes(player))
                  .map((player) => (
                    <button
                      key={player}
                      className="btn btn-lg btn-primary break-words"
                      onClick={() => {
                        setPendingPlayer(player);
                        setPhase("turn");
                      }}
                    >
                      I'm {player}
                    </button>
                  ))}
              </div>
            </>
          )}

          {phase === "handoff" && currentPlayer && (
            <>
              <p className="text-sm uppercase tracking-wide opacity-70">
                Pass the phone to
              </p>
              <h2 className="text-4xl font-bold break-words max-w-full">
                {currentPlayer}
              </h2>
              <button
                className="btn btn-lg skipbo-setup-btn mt-2"
                onClick={() => setPhase("turn")}
              >
                I'm ready
              </button>
            </>
          )}

          {phase === "turn" && currentPlayer && (
            <>
              <h2 className="text-4xl font-bold break-words max-w-full">
                {currentPlayer}
              </h2>
              <p>
                Your stockpile:{" "}
                <span className="font-bold">{currentRemaining}</span> cards left
              </p>

              <Stepper
                label="Stockpile cards played this turn"
                value={played}
                min={0}
                max={currentRemaining}
                onChange={setPlayed}
              />

              <button
                className="btn btn-lg skipbo-setup-btn mt-2"
                onClick={endTurn}
              >
                {wins ? "Finish stockpile & win!" : "End turn"}
              </button>

              {firstRound && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setPendingPlayer(null);
                    setPlayed(0);
                    setPhase("pick");
                  }}
                >
                  Not me? Change player
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {choosingWinner ? (
        <div className="card bg-base-200 shadow-lg">
          <div className="card-body">
            <h3 className="card-title">Who won?</h3>
            <div className="flex flex-col gap-3">
              {selectedPlayers.map((player) => (
                <button
                  key={player}
                  className="btn btn-primary"
                  onClick={() =>
                    handleGameOver(
                      player,
                      { ...remaining, [player]: 0 },
                      turnsTaken,
                    )
                  }
                >
                  {player} Won!
                </button>
              ))}
              <button
                className="btn btn-ghost"
                onClick={() => setChoosingWinner(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          className="btn btn-outline"
          onClick={() => setChoosingWinner(true)}
        >
          Finish game
        </button>
      )}
    </div>
  );
};
