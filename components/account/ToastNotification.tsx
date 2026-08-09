import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, Animated, View } from 'react-native';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing, Shadow } from '../../constants/theme';

interface ToastProps {
  message: string | null;
  type?: 'success' | 'info' | 'warning';
  onHide: () => void;
}

export default function ToastNotification({ message, type = 'success', onHide }: ToastProps) {
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (message) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 20,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(slideAnim, {
            toValue: -100,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          }),
        ]).start(() => {
          onHide();
        });
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [message]);

  if (!message) return null;

  const getIcon = () => {
    switch (type) {
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '✅';
    }
  };

  const getBg = () => {
    switch (type) {
      case 'warning': return Colors.warningContainer;
      case 'info': return Colors.secondaryContainer;
      default: return Colors.primaryContainer;
    }
  };

  const getTextColor = () => {
    switch (type) {
      case 'warning': return Colors.warning;
      case 'info': return Colors.onSecondaryContainer;
      default: return Colors.onPrimary;
    }
  };

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        { backgroundColor: getBg() },
        { transform: [{ translateY: slideAnim }], opacity: opacityAnim },
      ]}
    >
      <Text style={styles.toastIcon}>{getIcon()}</Text>
      <Text style={[styles.toastText, { color: getTextColor() }]}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 40,
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    ...Shadow.md,
  },
  toastIcon: {
    fontSize: 18,
    marginRight: Spacing.sm,
  },
  toastText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.bodyMd,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
});
