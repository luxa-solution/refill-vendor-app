import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

interface SectionHeaderProps {
  title: string;
  showChevron?: boolean;
  rightElement?: React.ReactNode;
}

export const SectionHeader = ({ title, showChevron, rightElement }: SectionHeaderProps) => {
  return (
    <View style={styles.rowBetween}>
      <Text style={styles.title}>{title}</Text>
      {rightElement ? rightElement : (showChevron && <Ionicons name="chevron-forward" size={20} color={colors.textGray} />)}
    </View>
  );
};

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textDark,
  },
});
