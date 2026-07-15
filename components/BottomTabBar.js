import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../constants/theme';

const TABS = [
  { key: 'home', label: 'Home', iconOutline: 'home-outline', iconFilled: 'home' },
  { key: 'book', label: 'Book', iconOutline: 'search-outline', iconFilled: 'search' },
  { key: 'bookings', label: 'Bookings', iconOutline: 'calendar-outline', iconFilled: 'calendar' },
  { key: 'profile', label: 'Profile', iconOutline: 'person-outline', iconFilled: 'person' },
];

export default function BottomTabBar({ activeTab, onTabPress }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={({ pressed }) => [
                styles.tab,
                pressed && styles.tabPressed,
              ]}
              onPress={() => onTabPress(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              {/* Active pill highlight behind icon */}
              <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
                <Ionicons
                  name={isActive ? tab.iconFilled : tab.iconOutline}
                  size={20}
                  color={isActive ? colors.primary : colors.textTertiary}
                />
              </View>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.md + 4, // ~20px from edges
    paddingBottom: Platform.OS === 'ios' ? spacing.lg : spacing.md, // extra iOS safe area
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 24,
    paddingVertical: 6,
    paddingHorizontal: spacing.xs,
    // Shadow/elevation
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    // Subtle border
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabPressed: {
    opacity: 0.7,
  },
  iconWrap: {
    width: 36,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  iconWrapActive: {
    backgroundColor: colors.primaryMuted,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.textTertiary,
  },
  tabLabelActive: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
  },
});
