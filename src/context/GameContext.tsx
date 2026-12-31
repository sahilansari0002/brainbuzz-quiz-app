import PasswordReset from '../components/PasswordReset';
import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
} from 'react';
import { AgeGroup, GameState, UserProgress } from '../types';
import { levels } from '../data/levels';
import { supabase } from '../lib/supabase';

interface GameContextType {
  gameState: GameState;
  userProgress: UserProgress;
  isAuthenticated: boolean;
  loading: boolean;
  setUserInfo: (name: string, age: number) => void;
  setAgeGroup: (ageGroup: AgeGroup) => void;
  startGame: (levelId: number) => void;
  answerQuestion: (answerIndex: number, isCorrect: boolean) => void;
  nextQuestion: () => void;
  endGame: () => void;
  resetLevel: () => void;
  signOut: () => Promise<void>;
}

const initialGameState: GameState = {
  isPlaying: false,
  currentLevel: null,
  currentQuestionIndex: 0,
  score: 0,
  timeRemaining: 0,
  selectedAnswer: null,
  showExplanation: false,
  gameOver: false,
  levelComplete: false,
};

const initialUserProgress: UserProgress = {
  currentLevel: 1,
  highestLevel: 1,
  achievements: [],
  totalScore: 0,
  ageGroup: 'teens',
  name: '',
  age: 0,
};

type GameAction =
  | { type: 'SET_USER_INFO'; payload: { name: string; age: number } }
  | { type: 'SET_AGE_GROUP'; payload: AgeGroup }
  | { type: 'SET_USER_PROGRESS'; payload: UserProgress }
  | { type: 'START_GAME'; payload: number }
  | {
      type: 'ANSWER_QUESTION';
      payload: { answerIndex: number; isCorrect: boolean };
    }
  | { type: 'NEXT_QUESTION' }
  | { type: 'UPDATE_TIMER'; payload: number }
  | { type: 'END_GAME' }
  | { type: 'COMPLETE_LEVEL' }
  | { type: 'RESET_LEVEL' }
  | { type: 'RESET_USER_PROGRESS' };

const GameContext = createContext<GameContextType | undefined>(undefined);

const gameReducer = (
  state: { gameState: GameState; userProgress: UserProgress },
  action: GameAction,
) => {
  switch (action.type) {
    case 'SET_USER_INFO':
      return {
        ...state,
        userProgress: {
          ...state.userProgress,
          name: action.payload.name,
          age: action.payload.age,
        },
      };

    case 'SET_AGE_GROUP':
      return {
        ...state,
        userProgress: {
          ...state.userProgress,
          ageGroup: action.payload,
        },
      };

    case 'SET_USER_PROGRESS':
      return {
        ...state,
        userProgress: action.payload,
      };

    case 'RESET_USER_PROGRESS':
      return {
        ...state,
        userProgress: initialUserProgress,
        gameState: initialGameState,
      };

    case 'START_GAME':
      const level = levels.find((l) => l.id === action.payload);
      return {
        ...state,
        gameState: {
          ...initialGameState,
          isPlaying: true,
          currentLevel: action.payload,
          timeRemaining: level?.timeLimit || 240,
        },
      };

    case 'ANSWER_QUESTION':
      return {
        ...state,
        gameState: {
          ...state.gameState,
          selectedAnswer: action.payload.answerIndex,
          score: action.payload.isCorrect
            ? state.gameState.score + 1
            : state.gameState.score,
          showExplanation: true,
        },
      };

    case 'NEXT_QUESTION':
      if (state.gameState.currentQuestionIndex >= 9) {
        const levelId = state.gameState.currentLevel!;
        const level = levels.find((l) => l.id === levelId)!;
        const isLevelPassed =
          (state.gameState.score / 10) * 100 >= level.requiredScore;

        let newHighestLevel = state.userProgress.highestLevel;
        if (isLevelPassed && levelId === state.userProgress.highestLevel) {
          newHighestLevel = Math.min(225, levelId + 1);
        }

        return {
          ...state,
          gameState: {
            ...state.gameState,
            levelComplete: true,
            isPlaying: false,
          },
          userProgress: {
            ...state.userProgress,
            highestLevel: newHighestLevel,
            totalScore: state.userProgress.totalScore + state.gameState.score,
          },
        };
      }

      return {
        ...state,
        gameState: {
          ...state.gameState,
          currentQuestionIndex: state.gameState.currentQuestionIndex + 1,
          selectedAnswer: null,
          showExplanation: false,
        },
      };

    case 'UPDATE_TIMER':
      if (action.payload <= 0) {
        return {
          ...state,
          gameState: {
            ...state.gameState,
            timeRemaining: 0,
            gameOver: true,
            isPlaying: false,
          },
        };
      }

      return {
        ...state,
        gameState: {
          ...state.gameState,
          timeRemaining: action.payload,
        },
      };

    case 'END_GAME':
      return {
        ...state,
        gameState: {
          ...state.gameState,
          gameOver: true,
          isPlaying: false,
        },
      };

    case 'RESET_LEVEL':
      return {
        ...state,
        gameState: initialGameState,
      };

    default:
      return state;
  }
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(gameReducer, {
    gameState: initialGameState,
    userProgress: initialUserProgress,
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const [player, setPlayer] = useState<
    import('@supabase/supabase-js').User | null
  >(null);
  const [problem, setProblem] = useState('');
  const [attempt, retry] = useState(0);
  const [recovering, setRecovering] = useState(false);
  const lastSaved = React.useRef('');

  // Never start a second Supabase request while the auth callback owns the session lock.
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      if (!session) {
        setPlayer(null);
        setIsAuthenticated(false);
        setLoading(false);
        setProblem('');
        setRecovering(false);
        dispatch({ type: 'RESET_USER_PROGRESS' });
        return;
      }
      setPlayer((previous) =>
        previous?.id === session.user.id ? previous : session.user,
      );
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!player) return;
    const user = player;
    const ctrl = new AbortController();
    const abort = window.setTimeout(() => ctrl.abort(), 15000);
    setLoading(true);
    setProblem('');
    async function load() {
      const read = () =>
        supabase
          .from('user_progress')
          .select('*')
          .eq('user_id', user.id)
          .abortSignal(ctrl.signal)
          .maybeSingle();
      let { data, error } = await read();
      if (error) throw error;
      if (!data) {
        const age = Number(user.user_metadata.age);
        const name =
          String(user.user_metadata.name || 'Player')
            .trim()
            .slice(0, 80) || 'Player';
        if (!Number.isInteger(age) || age < 7 || age > 100)
          throw Error('Missing player age');
        const created = await supabase
          .from('user_progress')
          .insert({ user_id: user.id, name, age })
          .select()
          .abortSignal(ctrl.signal)
          .single();
        if (created.error?.code === '23505') data = (await read()).data;
        else if (created.error) throw created.error;
        else data = created.data;
      }
      if (!data) throw Error('Missing player');
      if (ctrl.signal.aborted) return;
      lastSaved.current = [user.id, data.highest_level, data.total_score].join(
        '/',
      );
      dispatch({
        type: 'SET_USER_PROGRESS',
        payload: {
          currentLevel: data.highest_level,
          highestLevel: data.highest_level,
          totalScore: data.total_score,
          achievements: [],
          ageGroup: data.age_group,
          name: data.name,
          age: data.age,
        },
      });
      setIsAuthenticated(true);
      setLoading(false);
    }
    let active = true;
    load()
      .catch(() => {
        if (active) {
          setProblem('Unable to load your quiz progress. Please try again.');
          setLoading(false);
        }
      })
      .finally(() => clearTimeout(abort));
    return () => {
      active = false;
      clearTimeout(abort);
      ctrl.abort();
    };
  }, [player, attempt]);

  useEffect(() => {
    if (!player || !isAuthenticated || loading) return;
    const { highestLevel, totalScore } = state.userProgress;
    const mark = [player.id, highestLevel, totalScore].join('/');
    if (lastSaved.current === mark) return;
    supabase
      .from('user_progress')
      .update({
        highest_level: highestLevel,
        total_score: totalScore,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', player.id)
      .select('user_id')
      .single()
      .then(({ error }) => {
        if (!error) lastSaved.current = mark;
        else
          setProblem(
            'Could not save your progress. Reload your last saved game to continue.',
          );
      });
  }, [
    player,
    isAuthenticated,
    loading,
    state.userProgress.highestLevel,
    state.userProgress.totalScore,
  ]);

  useEffect(() => {
    let timerId: number | undefined;

    if (state.gameState.isPlaying && state.gameState.timeRemaining > 0) {
      timerId = window.setInterval(() => {
        dispatch({
          type: 'UPDATE_TIMER',
          payload: state.gameState.timeRemaining - 1,
        });
      }, 1000);
    }

    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [state.gameState.isPlaying, state.gameState.timeRemaining]);

  const setUserInfo = (name: string, age: number) => {
    dispatch({ type: 'SET_USER_INFO', payload: { name, age } });
  };

  const setAgeGroup = (ageGroup: AgeGroup) => {
    dispatch({ type: 'SET_AGE_GROUP', payload: ageGroup });
  };

  const startGame = (levelId: number) => {
    dispatch({ type: 'START_GAME', payload: levelId });
  };

  const answerQuestion = (answerIndex: number, isCorrect: boolean) => {
    dispatch({
      type: 'ANSWER_QUESTION',
      payload: { answerIndex, isCorrect },
    });
  };

  const nextQuestion = () => {
    dispatch({ type: 'NEXT_QUESTION' });
  };

  const endGame = () => {
    dispatch({ type: 'END_GAME' });
  };

  const resetLevel = () => {
    dispatch({ type: 'RESET_LEVEL' });
  };

  const signOut = async (): Promise<void> => {
    try {
      setLoading(true);

      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Sign out error:', error);
        throw error;
      }

      // Reset state immediately
      setIsAuthenticated(false);
      dispatch({ type: 'RESET_USER_PROGRESS' });
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  if (recovering) return <PasswordReset done={() => setRecovering(false)} />;
  if (problem)
    return (
      <main className="buzz min-h-screen grid place-items-center p-4">
        <section className="quizbox">
          <p role="alert">{problem}</p>
          <button
            className="advance"
            onClick={() => {
              setProblem('');
              setLoading(true);
              retry((n) => n + 1);
            }}
          >
            Retry
          </button>
          <button
            className="underline"
            onClick={() => supabase.auth.signOut({ scope: 'local' })}
          >
            Sign out
          </button>
        </section>
      </main>
    );
  const value = {
    gameState: state.gameState,
    userProgress: state.userProgress,
    isAuthenticated,
    loading,
    setUserInfo,
    setAgeGroup,
    startGame,
    answerQuestion,
    nextQuestion,
    endGame,
    resetLevel,
    signOut,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
