import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Board from '../components/Board';
import TurnIndicator from '../components/TurnIndicator';
import WinnerModal from '../components/WinnerModal';
import { getAIMove } from '../game/ai';
import { applyMove, createBoard, getOutcome, nextPlayer } from '../game/logic';
import { Board as BoardType, GameOutcome, Player } from '../game/types';
import { colors, spacing, typography } from '../theme/theme';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

const HUMAN: Player = 0;
const AI: Player = 1;

export default function GameScreen({ route, navigation }: Props) {
  const { config } = route.params;
  const { size, winLength, playerCount, mode, difficulty } = config;

  const playerLabels = mode === 'single' ? ['You', 'Computer'] : ['Player X', 'Player O'];

  const [board, setBoard] = useState<BoardType>(() => createBoard(size));
  const [current, setCurrent] = useState<Player>(HUMAN);
  const [outcome, setOutcome] = useState<GameOutcome>({ status: 'playing' });
  const [winningCells, setWinningCells] = useState<number[]>([]);
  const [thinking, setThinking] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const modalTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const commit = useCallback(
    (index: number, player: Player, fromBoard: BoardType) => {
      const nextBoard = applyMove(fromBoard, index, player);
      const out = getOutcome(nextBoard, size, winLength, index, player);
      setBoard(nextBoard);

      if (out.status === 'won') {
        setOutcome(out);
        setWinningCells(out.winningCells);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        // Let the winning line pulse before the modal appears.
        modalTimer.current = setTimeout(() => setShowModal(true), 750);
      } else if (out.status === 'draw') {
        setOutcome(out);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        modalTimer.current = setTimeout(() => setShowModal(true), 400);
      } else {
        setCurrent(nextPlayer(player, playerCount));
      }
    },
    [size, winLength, playerCount]
  );

  // Drive the AI's turn in single-player mode.
  useEffect(() => {
    if (mode !== 'single' || outcome.status !== 'playing' || current !== AI) return;
    setThinking(true);
    const t = setTimeout(() => {
      const move = getAIMove(board, size, winLength, difficulty, AI, HUMAN);
      setThinking(false);
      if (move >= 0) commit(move, AI, board);
    }, 480);
    return () => clearTimeout(t);
  }, [current, outcome.status, board, mode, size, winLength, difficulty, commit]);

  useEffect(() => () => {
    if (modalTimer.current) clearTimeout(modalTimer.current);
  }, []);

  const handlePress = useCallback(
    (index: number) => {
      if (outcome.status !== 'playing' || thinking) return;
      if (board[index] !== null) return;
      if (mode === 'single' && current !== HUMAN) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      commit(index, current, board);
    },
    [outcome.status, thinking, board, mode, current, commit]
  );

  const reset = useCallback(() => {
    if (modalTimer.current) clearTimeout(modalTimer.current);
    setBoard(createBoard(size));
    setCurrent(HUMAN);
    setOutcome({ status: 'playing' });
    setWinningCells([]);
    setThinking(false);
    setShowModal(false);
  }, [size]);

  const handleHome = useCallback(() => {
    if (modalTimer.current) clearTimeout(modalTimer.current);
    setShowModal(false);
    navigation.navigate('Home');
  }, [navigation]);

  const boardDisabled =
    outcome.status !== 'playing' || thinking || (mode === 'single' && current === AI);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.headerButton}>
          <Ionicons name="chevron-back" size={26} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {size} × {size}
          </Text>
          <Text style={styles.headerSub}>
            {winLength} in a row{mode === 'single' ? ` · ${difficulty}` : ''}
          </Text>
        </View>
        <Pressable onPress={reset} hitSlop={12} style={styles.headerButton}>
          <Ionicons name="refresh" size={24} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.turnArea}>
        <TurnIndicator
          player={current}
          thinking={thinking}
          label={playerLabels[current]}
        />
      </View>

      <View style={styles.boardArea}>
        <Board
          board={board}
          size={size}
          winningCells={winningCells}
          disabled={boardDisabled}
          onCellPress={handlePress}
        />
      </View>

      <WinnerModal
        outcome={outcome}
        visible={showModal}
        playerLabels={playerLabels}
        onPlayAgain={reset}
        onHome={handleHome}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  headerSub: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'capitalize',
  },
  turnArea: {
    paddingVertical: spacing.md,
  },
  boardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
});
