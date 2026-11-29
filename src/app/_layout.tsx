import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { colors } from '@/constants/theme';
import { PallyProvider } from '@/presentation/pally-context';

/**
 * Soft stack transitions (fade / gentle slide). Avoid stacking Reanimated
 * layout thrash on top of native screen transitions — screens opt in lightly.
 */
const SOFT = { animation: 'fade' as const, animationDuration: 240 };
const SLIDE = { animation: 'slide_from_right' as const, animationDuration: 300 };

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.cream }}>
      <PallyProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.cream },
            animation: 'fade',
            animationDuration: 240,
            gestureEnabled: true,
            freezeOnBlur: true,
          }}>
          <Stack.Screen name="index" options={SOFT} />
          <Stack.Screen name="home" options={SOFT} />
          <Stack.Screen name="history" options={SOFT} />
          <Stack.Screen name="safety" options={SOFT} />
          <Stack.Screen name="settings" options={SOFT} />
          <Stack.Screen name="guide" options={{ ...SLIDE, gestureEnabled: false }} />
          <Stack.Screen name="ask" options={SOFT} />
          <Stack.Screen name="menu" options={SOFT} />
          <Stack.Screen name="about" options={SOFT} />
          <Stack.Screen name="trusted" options={SOFT} />
        </Stack>
      </PallyProvider>
    </GestureHandlerRootView>
  );
}
