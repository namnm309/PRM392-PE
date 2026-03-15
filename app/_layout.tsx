import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { MovieProvider } from '@/contexts/MovieContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <MovieProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(movies)" />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </MovieProvider>
  );
}
