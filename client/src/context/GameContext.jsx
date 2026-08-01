import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { socket } from '../lib/socket';

const GameContext = createContext(null);

const STORAGE_KEY = 'typebeat_session';

function loadSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { playerId: null, roomCode: null, playerName: '' };
  } catch {
    return { playerId: null, roomCode: null, playerName: '' };
  }
}

function saveSession(data) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function GameProvider({ children }) {
  const [session, setSession] = useState(loadSession);
  const [room, setRoom] = useState(null);
  const [activeWords, setActiveWords] = useState({});
  const [gameConfig, setGameConfig] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [lastResolved, setLastResolved] = useState(null);
  const [laneFlash, setLaneFlash] = useState({});
  const [gameResult, setGameResult] = useState(null);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(socket.connected);

  const updateSession = useCallback((patch) => {
    setSession((prev) => {
      const next = { ...prev, ...patch };
      saveSession(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onConnect = () => {
      setConnected(true);
      if (session.playerId && session.playerId !== socket.id) {
        updateSession({ playerId: socket.id });
      }
    };

    const onConnected = ({ id }) => {
      updateSession({ playerId: id });
    };

    const onRoomUpdated = ({ room: updatedRoom }) => {
      setRoom(updatedRoom);
      updateSession({ roomCode: updatedRoom.code });
    };

    const onCountdown = ({ seconds }) => setCountdown(seconds);

    const onGameStarted = ({ config }) => {
      setGameConfig(config);
      setActiveWords({});
      setGameResult(null);
      setCountdown(null);
      setLastResolved(null);
    };

    const onWordSpawn = ({ playerId, word }) => {
      setActiveWords((prev) => ({ ...prev, [playerId]: word }));
    };

    const onWordResolved = (payload) => {
      setLastResolved(payload);
      setLaneFlash((prev) => ({
        ...prev,
        [payload.playerId]: payload.result === 'miss' ? 'miss' : 'perfect',
      }));
      setTimeout(() => {
        setLaneFlash((prev) => ({ ...prev, [payload.playerId]: null }));
      }, 400);
      setActiveWords((prev) => {
        const next = { ...prev };
        if (next[payload.playerId]?.id === payload.wordId) {
          next[payload.playerId] = null;
        }
        return next;
      });
    };

    const onScoreUpdate = ({ playerId, score, combo }) => {
      setRoom((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          players: prev.players.map((p) =>
            p.id === playerId ? { ...p, score, combo } : p,
          ),
        };
      });
    };

    const onGameFinished = (result) => {
      setGameResult(result);
      setCountdown(null);
    };

    const onError = ({ message }) => setError(message);

    socket.on('connect', onConnect);
    socket.on('connected', onConnected);
    socket.on('room:updated', onRoomUpdated);
    socket.on('game:countdown', onCountdown);
    socket.on('game:started', onGameStarted);
    socket.on('game:wordSpawn', onWordSpawn);
    socket.on('game:wordResolved', onWordResolved);
    socket.on('game:scoreUpdate', onScoreUpdate);
    socket.on('game:finished', onGameFinished);
    socket.on('error', onError);

    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('connected', onConnected);
      socket.off('room:updated', onRoomUpdated);
      socket.off('game:countdown', onCountdown);
      socket.off('game:started', onGameStarted);
      socket.off('game:wordSpawn', onWordSpawn);
      socket.off('game:wordResolved', onWordResolved);
      socket.off('game:scoreUpdate', onScoreUpdate);
      socket.off('game:finished', onGameFinished);
      socket.off('error', onError);
    };
  }, [session.playerId, updateSession]);

  const clearError = () => setError(null);

  const createRoom = (playerName) => {
    updateSession({ playerName });
    socket.emit('room:create', { playerName });
  };

  const joinRoom = (code, playerName) => {
    updateSession({ playerName, roomCode: code.toUpperCase() });
    socket.emit('room:join', { code: code.toUpperCase(), playerName });
  };

  const setDifficulty = (difficulty) => {
    socket.emit('room:setDifficulty', { difficulty });
  };

  const setReady = (ready) => {
    socket.emit('room:ready', { ready });
  };

  const startGame = () => {
    socket.emit('room:start', {});
  };

  const submitWord = (wordId, typed) => {
    socket.emit('game:submit', { wordId, typed });
  };

  const rematch = () => {
    setGameResult(null);
    setActiveWords({});
    socket.emit('room:rematch', {});
  };

  const leaveRoom = () => {
    socket.emit('room:leave', {});
    setRoom(null);
    setGameResult(null);
    setActiveWords({});
    updateSession({ roomCode: null });
  };

  const localPlayer = room?.players?.find((p) => p.id === session.playerId) ?? null;
  const isHost = room?.hostId === session.playerId;

  return (
    <GameContext.Provider
      value={{
        session,
        room,
        localPlayer,
        isHost,
        activeWords,
        gameConfig,
        countdown,
        lastResolved,
        laneFlash,
        gameResult,
        error,
        connected,
        clearError,
        createRoom,
        joinRoom,
        setDifficulty,
        setReady,
        startGame,
        submitWord,
        rematch,
        leaveRoom,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
