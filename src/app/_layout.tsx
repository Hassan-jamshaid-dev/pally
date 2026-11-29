import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/constants/theme';
import { PallyProvider } from '@/presentation/pally-context';

export default function RootLayout() {
  return (
    <PallyProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.cream },
          animation: 'fade',
          animationDuration: 260,
          gestureEnabled: true,
        }}>
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="home" options={{ animation: 'fade' }} />
        <Stack.Screen name="history" options={{ animation: 'fade' }} />
        <Stack.Screen name="settings" options={{ animation: 'fade' }} />
        <Stack.Screen name="guide" options={{ gestureEnabled: false, animation: 'slide_from_right', animationDuration: 300 }} />
        <Stack.Screen name="ask" options={{ animation: 'fade', animationDuration: 240 }} />
        <Stack.Screen name="menu" options={{ animation: 'fade', animationDuration: 220 }} />
        <Stack.Screen name="about" options={{ animation: 'fade' }} />
        <Stack.Screen name="safety" options={{ animation: 'fade' }} />
        <Stack.Screen name="trusted" options={{ animation: 'fade' }} />
      </Stack>
    </PallyProvider>
  );
}
