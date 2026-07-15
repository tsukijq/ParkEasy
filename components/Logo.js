import { View, Text, StyleSheet } from 'react-native';
import { shadows } from '../constants/theme';

/**
 * ParkEasy Logo — Location pin on a road perspective background.
 * Dark navy rounded square with a trapezoid road vanishing into perspective,
 * dashed white centerline, white map pin with orange "P" parking badge.
 *
 * Props:
 *   size: 'sm' (36px) | 'md' (48px) | 'lg' (80px)
 */
const SIZES = {
  sm: {
    outer: 36, radius: 9,
    pinW: 16, pinH: 20, pinRadius: 8, pinPointH: 5, pinPointW: 5,
    iconSize: 8, iconRadius: 2, iconFont: 6,
    roadH: 24, roadTopW: 6, roadBotW: 20,
    dashW: 1.5, dashH: 3, dashGap: 2,
    centerStripW: 3,
  },
  md: {
    outer: 48, radius: 12,
    pinW: 22, pinH: 28, pinRadius: 11, pinPointH: 7, pinPointW: 7,
    iconSize: 11, iconRadius: 3, iconFont: 8,
    roadH: 32, roadTopW: 8, roadBotW: 28,
    dashW: 2, dashH: 4, dashGap: 3,
    centerStripW: 4,
  },
  lg: {
    outer: 80, radius: 18,
    pinW: 36, pinH: 46, pinRadius: 18, pinPointH: 12, pinPointW: 12,
    iconSize: 18, iconRadius: 4, iconFont: 12,
    roadH: 54, roadTopW: 14, roadBotW: 48,
    dashW: 3, dashH: 6, dashGap: 4,
    centerStripW: 6,
  },
};

export default function Logo({ size = 'md' }) {
  const s = SIZES[size] || SIZES.md;

  return (
    <View style={[styles.outer, { width: s.outer, height: s.outer, borderRadius: s.radius }]}>

      {/* Road perspective trapezoid — built with two angled side panels + center */}
      <View style={[styles.roadBase, { height: s.roadH }]}>
        {/* Left road edge (angled) */}
        <View style={[styles.roadSide, styles.roadLeft, {
          borderBottomWidth: s.roadH,
          borderRightWidth: (s.roadBotW - s.roadTopW) / 2,
        }]} />
        {/* Center road surface */}
        <View style={[styles.roadCenter, { width: s.roadTopW, height: s.roadH }]}>
          {/* Lighter center strip for asphalt feel */}
          <View style={[styles.centerStrip, { width: s.centerStripW }]} />
          {/* Dashed white centerline */}
          <View style={styles.dashContainer}>
            {[0, 1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[styles.dash, {
                  width: s.dashW,
                  height: s.dashH,
                  marginBottom: s.dashGap,
                  borderRadius: s.dashW / 2,
                }]}
              />
            ))}
          </View>
        </View>
        {/* Right road edge (angled) */}
        <View style={[styles.roadSide, styles.roadRight, {
          borderBottomWidth: s.roadH,
          borderLeftWidth: (s.roadBotW - s.roadTopW) / 2,
        }]} />
      </View>

      {/* Map Pin with shadow */}
      <View style={styles.pinContainer}>
        {/* Pin drop shadow (subtle) */}
        <View style={[styles.pinShadow, {
          width: s.pinW * 0.7,
          height: s.pinPointH * 0.6,
          borderRadius: s.pinW * 0.35,
          bottom: -(s.pinPointH * 0.3),
        }]} />
        {/* Pin body */}
        <View style={[styles.pinBody, {
          width: s.pinW,
          height: s.pinH,
          borderTopLeftRadius: s.pinRadius,
          borderTopRightRadius: s.pinRadius,
          borderBottomLeftRadius: s.pinRadius * 0.3,
          borderBottomRightRadius: s.pinRadius * 0.3,
        }]}>
          {/* Left highlight for 3D depth */}
          <View style={[styles.pinHighlight, {
            width: s.pinW * 0.45,
            borderTopLeftRadius: s.pinRadius,
            borderBottomLeftRadius: s.pinRadius * 0.3,
          }]} />
          {/* Orange "P" badge */}
          <View style={[styles.parkBadge, {
            width: s.iconSize,
            height: s.iconSize,
            borderRadius: s.iconRadius,
          }]}>
            <Text style={[styles.parkLetter, { fontSize: s.iconFont }]}>P</Text>
          </View>
        </View>
        {/* Pin point */}
        <View style={[styles.pinPoint, {
          borderLeftWidth: s.pinPointW,
          borderRightWidth: s.pinPointW,
          borderTopWidth: s.pinPointH,
        }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: '#0C2240',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
    ...shadows.subtle,
  },

  // Road perspective
  roadBase: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  roadSide: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
  },
  roadLeft: {
    borderBottomColor: '#1A4A78',
    borderRightColor: 'transparent',
  },
  roadRight: {
    borderBottomColor: '#164068',
    borderLeftColor: 'transparent',
  },
  roadCenter: {
    backgroundColor: '#1A4A78',
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  centerStrip: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  dashContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  dash: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },

  // Pin
  pinContainer: {
    alignItems: 'center',
    zIndex: 2,
  },
  pinShadow: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  pinBody: {
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  pinHighlight: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(200, 225, 250, 0.35)',
  },
  pinPoint: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
    borderStyle: 'solid',
    marginTop: -1,
  },

  // Orange parking badge
  parkBadge: {
    backgroundColor: '#E86830',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  parkLetter: {
    color: '#FFFFFF',
    fontWeight: '800',
    marginTop: -0.5,
  },
});
