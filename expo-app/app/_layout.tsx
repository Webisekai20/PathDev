import { Stack } from "expo-router";
import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { SafeAreaView } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { store } from "./store/store";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error("Add your Clerk Publishable Key to the .env file");
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <Provider store={store}>
        <SafeAreaView style={{ flex: 1 }}>
          <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="PostDetails" options={{ headerShown: false }} />
            <Stack.Screen
              name="CreatePost"
              options={{ title: "Create Post" }}
            />
            <Stack.Screen name="Settings" options={{ title: "Settings" }} />
            <Stack.Screen
              name="CreateGroup"
              options={{ title: "Create Group" }}
            />
          </Stack>
        </SafeAreaView>
      </Provider>
    </ClerkProvider>
  );
}
