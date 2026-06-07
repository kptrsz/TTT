import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { colors, radius, spacing } from '../theme/theme';
import { Board as BoardType } from '../game/types';
import Cell from './Cell';

interface Props {
  board: BoardType;
  size: number;
  winningCells: number[];
  disabled: boolean;
  onCellPress: (index: number) => void;
}

const MIN_CELL = 30;
const MAX_CELL = 92;
const BOARD_PADDING = spacing.sm;

export default function Board({ board, size, winningCells, disabled, onCellPress }: Props) {
  const { width } = useWindowDimensions();
  const available = Math.min(width, 520) - spacing.lg * 2 - BOARD_PADDING * 2;

  // Fit the board to the screen, but never below MIN_CELL — past that we scroll.
  const cellSize = Math.max(MIN_CELL, Math.min(MAX_CELL, Math.floor(available / size) - 6));

  const winningSet = useMemo(() => new Set(winningCells), [winningCells]);

  const rows = useMemo(() => {
    const result: number[][] = [];
    for (let r = 0; r < size; r++) {
      result.push(Array.from({ length: size }, (_, c) => r * size + c));
    }
    return result;
  }, [size]);

  const grid = (
    <View style={styles.board}>
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((index) => (
            <Cell
              key={index}
              index={index}
              value={board[index]}
              size={cellSize}
              isWinning={winningSet.has(index)}
              disabled={disabled}
              onPress={onCellPress}
            />
          ))}
        </View>
      ))}
    </View>
  );

  const boardPixelWidth = size * (cellSize + 6) + BOARD_PADDING * 2;
  const needsScroll = boardPixelWidth > available;

  if (!needsScroll) {
    return <View style={styles.center}>{grid}</View>;
  }

  // Larger boards (e.g. premium >10x10) scroll in both directions.
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      maximumZoomScale={1}
      showsVerticalScrollIndicator={false}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {grid}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 0,
  },
  scrollContent: {
    alignItems: 'center',
  },
  board: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: radius.lg,
    padding: BOARD_PADDING,
  },
  row: {
    flexDirection: 'row',
  },
});
