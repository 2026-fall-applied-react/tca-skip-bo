import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { Stepper } from "./Stepper";
import { getDefaultStockpileSize } from "./gameResults";

type SetupProps = {
  setTitle: (title: string) => void;
  previousPlayers: string[];
  selectedPlayers: string[];
  setSelectedPlayers: React.Dispatch<React.SetStateAction<string[]>>;
  stockpileSize: number | null;
  setStockpileSize: (size: number | null) => void;
  renamePlayer: (oldName: string, newName: string) => void;
  deletePlayer: (name: string) => void;
};

export const Setup: React.FC<SetupProps> = ({
  setTitle,
  previousPlayers,
  selectedPlayers,
  setSelectedPlayers,
  stockpileSize,
  setStockpileSize,
  renamePlayer,
  deletePlayer,
}) => {
  const nav = useNavigate();
  const [managing, setManaging] = useState(false);
  const [renaming, setRenaming] = useState<{
    player: string;
    draft: string;
  } | null>(null);
  const [renameError, setRenameError] = useState("");
  const [deleting, setDeleting] = useState<{
    player: string;
    step: 1 | 2;
    typed: string;
  } | null>(null);
  const [newPlayerName, setNewPlayerName] = useState("");
  const addPlayer = () => {
    const name = newPlayerName.trim();
    if (!name) return;

    const existingPlayer = previousPlayers.find(
      (player) => player.toLowerCase() === name.toLowerCase(),
    );

    const playerToAdd = existingPlayer || name;

    setSelectedPlayers((current) =>
      current.some(
        (player) => player.toLowerCase() === playerToAdd.toLowerCase(),
      )
        ? current
        : [...current, playerToAdd],
    );

    setNewPlayerName("");
  };
  const togglePlayer = (player: string) => {
    setSelectedPlayers((current) =>
      current.includes(player)
        ? current.filter((name) => name !== player)
        : [...current, player],
    );
  };
  const saveRename = () => {
    if (!renaming) return;
    const name = renaming.draft.trim();
    if (!name) {
      setRenameError("Name can't be blank.");
      return;
    }
    const duplicate = previousPlayers.some(
      (player) =>
        player !== renaming.player &&
        player.toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) {
      setRenameError("That name is already taken.");
      return;
    }
    if (name !== renaming.player) renamePlayer(renaming.player, name);
    setRenaming(null);
    setRenameError("");
  };
  useEffect(() => {
    setTitle("Setup");
  }, [setTitle]);

  return (
    <div>
      <button
        className="btn btn-lg mt-3 skipbo-setup-btn"
        disabled={selectedPlayers.length < 2}
        onClick={() => nav("/Play")}
      >
        {selectedPlayers.length === 0
          ? "Select players for Skip-Bo"
          : selectedPlayers.length === 1
            ? "Select at least 2 players"
            : `Start Skip-Bo with ${selectedPlayers.length} players`}
      </button>

      <div className="card bg-base-200 shadow-lg mt-6 skipbo-card">
        <div className="card-body">
          <h2 className="text-xl font-bold mb-1 skipbo-heading">
            Stockpile Size
          </h2>
          <p className="mb-3 opacity-80">
            Cards in each player's stockpile. Official rules: 30 for 2-4
            players, 20 for 5-6.
          </p>
          <Stepper
            label="Stockpile cards"
            value={
              stockpileSize ?? getDefaultStockpileSize(selectedPlayers.length)
            }
            min={1}
            max={50}
            onChange={setStockpileSize}
          />
        </div>
      </div>

      <div className="card bg-base-200 shadow-lg mt-6 skipbo-card">
        <div className="card-body">
          <h2 className="text-xl font-bold mb-3 skipbo-heading">
            Add New Player
          </h2>

          <div className="join">
            <input
              type="text"
              className="input input-bordered join-item"
              placeholder="Enter player name"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary join-item"
              onClick={addPlayer}
            >
              Add Player
            </button>
          </div>
        </div>
      </div>

      <div className="card bg-base-200 shadow-lg mt-6 skipbo-card">
        <div className="card-body">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold skipbo-heading">
              Previous Players
            </h2>
            {previousPlayers.length > 0 && (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  setManaging((current) => !current);
                  setRenaming(null);
                  setDeleting(null);
                  setRenameError("");
                }}
              >
                {managing ? "Done" : "Manage"}
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-3">
            {previousPlayers.map((player) => {
              if (!managing) {
                return (
                  <label key={player} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-primary"
                      checked={selectedPlayers.includes(player)}
                      onChange={() => togglePlayer(player)}
                    />
                    <span>{player}</span>
                  </label>
                );
              }

              if (renaming?.player === player) {
                return (
                  <div key={player} className="flex flex-col gap-2">
                    <div className="join">
                      <input
                        type="text"
                        className="input input-bordered join-item w-full min-w-0"
                        aria-label={`New name for ${player}`}
                        value={renaming.draft}
                        autoFocus
                        onChange={(e) => {
                          setRenaming({ player, draft: e.target.value });
                          setRenameError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveRename();
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-primary join-item"
                        onClick={saveRename}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn join-item"
                        onClick={() => {
                          setRenaming(null);
                          setRenameError("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                    {renameError && (
                      <p role="alert" className="text-error text-sm">
                        {renameError}
                      </p>
                    )}
                  </div>
                );
              }

              if (deleting?.player === player) {
                return (
                  <div
                    key={player}
                    role="alert"
                    className="rounded-box bg-warning text-warning-content p-4 flex flex-col items-start gap-3"
                  >
                    {deleting.step === 1 ? (
                      <>
                        <p>
                          Delete <strong>{player}</strong>? Their personal
                          statistics (wins, losses and win %) will be
                          permanently deleted. Other players' results from
                          shared games are kept.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-error btn-sm"
                            onClick={() =>
                              setDeleting({ player, step: 2, typed: "" })
                            }
                          >
                            Continue
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => setDeleting(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <label className="flex flex-col gap-2 w-full">
                          <span>
                            Type <strong>{player}</strong> to confirm deletion.
                          </span>
                          <input
                            type="text"
                            className="input input-bordered w-full min-w-0"
                            value={deleting.typed}
                            autoFocus
                            onChange={(e) =>
                              setDeleting({
                                player,
                                step: 2,
                                typed: e.target.value,
                              })
                            }
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-error btn-sm"
                            disabled={deleting.typed.trim() !== player}
                            onClick={() => {
                              deletePlayer(player);
                              setDeleting(null);
                            }}
                          >
                            Delete permanently
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => setDeleting(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              }

              return (
                <div
                  key={player}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="break-words min-w-0">{player}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost btn-square btn-sm"
                      aria-label={`Rename ${player}`}
                      onClick={() => {
                        setDeleting(null);
                        setRenameError("");
                        setRenaming({ player, draft: player });
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-5 w-5 fill-current"
                        aria-hidden="true"
                      >
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25ZM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-square btn-sm text-error"
                      aria-label={`Delete ${player}`}
                      onClick={() => {
                        setRenaming(null);
                        setRenameError("");
                        setDeleting({ player, step: 1, typed: "" });
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-5 w-5 fill-current"
                        aria-hidden="true"
                      >
                        <path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12ZM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4">
            Selected players: {selectedPlayers.join(", ") || "None"}
          </p>
        </div>
      </div>
    </div>
  );
};
