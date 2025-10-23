import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useEffect } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#fff' },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="user/login" />
      <Stack.Screen name="user/register" />
      <Stack.Screen name="user/enter-code" />
      <Stack.Screen name="user/tracking" />
      <Stack.Screen name="user/status" />
      <Stack.Screen name="partner/login" />
      <Stack.Screen name="partner/register" />
      <Stack.Screen name="partner/orders" />
      <Stack.Screen name="partner/order-details" />
    </Stack>
  );
}

export default function RootLayout() {
  const onLayoutRootView = useCallback(async () => {
    await SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView 
        style={{ flex: 1 }} 
        onLayout={onLayoutRootView}
      >
        <RootLayoutNav />
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
