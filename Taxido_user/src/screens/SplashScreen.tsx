import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import FastImage from 'react-native-fast-image';
import { appColors, appFonts } from '@src/themes';

const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
  const fadeAnim = new Animated.Value(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }).start(() => onFinish());
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <FastImage
        source={require('@src/assets/images/preloader.gif')}
        style={styles.logo}
        resizeMode={FastImage.resizeMode.contain}
      />
      <Text style={styles.text}>Hillpods</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.whiteColor,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 200,
    height: 200,
  },
  text: {
    fontSize: 32,
    fontFamily: appFonts.bold,
    color: appColors.primary,
    marginTop: 20,
  },
});

export default SplashScreen;
