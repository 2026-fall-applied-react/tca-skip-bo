import { durationFormatter } from "human-readable";

export const formatDuration = durationFormatter<string>({
  allowMultiples: ["d", "h", "m", "s"],
});

const formatLongAgo = durationFormatter<string>({
  allowMultiples: ["y", "mo", "d"],
});

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Coarse for old games ("2mo 6d"), precise for games from the last day
const formatLastPlayed = (ms: number): string =>
  ms < ONE_DAY_MS ? formatDuration(ms) : formatLongAgo(ms);
// Type definitions

export type GameResult = {
  winner: string;
  players: string[];
  start: string;
  end: string;
  stockpileRemaining?: Record<string, number>;
  rounds?: number;
};

export type LeaderboardEntry = {
  wins: number;
  losses: number;
  avg: number;
  player: string;
};
export type GeneralFacts = {
  lastPlayed: string;
  totalGames: number;
  shortestGame: string;
  longestGame: string;
  averageDurations: string[];
};

// Official rules: 30 stockpile cards for 2-4 players, 20 for 5-6
export const getDefaultStockpileSize = (playerCount: number): number =>
  playerCount >= 5 ? 20 : 30;

// Rename a player everywhere they appear, keeping their stats
export const renamePlayerInGames = (
  games: GameResult[],
  oldName: string,
  newName: string,
): GameResult[] =>
  games.map((game) => ({
    ...game,
    winner: game.winner === oldName ? newName : game.winner,
    players: game.players.map((p) => (p === oldName ? newName : p)),
    stockpileRemaining: game.stockpileRemaining
      ? Object.fromEntries(
          Object.entries(game.stockpileRemaining).map(([p, count]) => [
            p === oldName ? newName : p,
            count,
          ]),
        )
      : undefined,
  }));

// Remove a player from every game. Other players keep their results; a game
// the deleted player won is left with no winner, and games left with no
// players are dropped.
export const removePlayerFromGames = (
  games: GameResult[],
  name: string,
): GameResult[] =>
  games
    .map((game) => ({
      ...game,
      winner: game.winner === name ? "" : game.winner,
      players: game.players.filter((p) => p !== name),
      stockpileRemaining: game.stockpileRemaining
        ? Object.fromEntries(
            Object.entries(game.stockpileRemaining).filter(([p]) => p !== name),
          )
        : undefined,
    }))
    .filter((game) => game.players.length > 0);

// Helper functions

const getLeaderboardEntry = (
  games: GameResult[],
  player: string,
): LeaderboardEntry => {
  const gamesPlayed = games.filter((game) =>
    game.players.includes(player),
  ).length;

  const wins = games.filter((game) => game.winner === player).length;

  const losses = gamesPlayed - wins;
  const avg = gamesPlayed === 0 ? 0 : (wins / gamesPlayed) * 100;

  return { wins, losses, avg, player };
};

export const getPreviousPlayers = (games: GameResult[]): string[] => {
  return games
    .flatMap((game) => game.players)
    .filter((player, index, all) => all.indexOf(player) === index)
    .sort((a, b) => a.localeCompare(b));
};

export const getLeaderboard = (games: GameResult[]): LeaderboardEntry[] => {
  return getPreviousPlayers(games)
    .map((player) => getLeaderboardEntry(games, player))
    .sort((a, b) => b.avg - a.avg);
};
const getAverageDurations = (games: GameResult[]): string[] => {
  const playerCounts = [...new Set(games.map((game) => game.players.length))];

  return playerCounts
    .sort((a, b) => a - b)
    .map((count) => {
      const matchingGames = games.filter(
        (game) => game.players.length === count,
      );

      const totalDuration = matchingGames.reduce(
        (total, game) =>
          total + (Date.parse(game.end) - Date.parse(game.start)),
        0,
      );

      const average = totalDuration / matchingGames.length;

      return `${count} players: ${formatDuration(average)}`;
    });
};
export const getGeneralFacts = (games: GameResult[]): GeneralFacts => {
  if (games.length === 0) {
    return {
      lastPlayed: "Never",
      totalGames: 0,
      shortestGame: "N/A",
      longestGame: "N/A",
      averageDurations: [],
    };
  }
  const durations = games.map(
    (game) => Date.parse(game.end) - Date.parse(game.start),
  );

  return {
    lastPlayed: formatLastPlayed(
      Date.now() - Math.max(...games.map((game) => Date.parse(game.end))),
    ),
    totalGames: games.length,
    shortestGame: formatDuration(Math.min(...durations)),
    longestGame: formatDuration(Math.max(...durations)),
    averageDurations: getAverageDurations(games),
  };
};
