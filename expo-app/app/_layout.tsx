import { Stack } from "expo-router";
import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { SafeAreaView } from "react-native-safe-area-context";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error("Add your Clerk Publishable Key to the .env file");
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <SafeAreaView style={{ flex: 1 }}>
        <Stack
          // screenOptions={{
          //   headerStyle: { backgroundColor: "#10082ce0"},
          //   // headerTintColor: "#fff",
          //   contentStyle: {backgroundColor: "#10082ce0"},
          // }}
        >
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="createPost" options={{ title: "Create Post" }} />
          <Stack.Screen name="settings" options={{ title: "Settings" }} />
          <Stack.Screen name="createGroup" options={{ title: "Create Group" }} />
        </Stack>
      </SafeAreaView>
    </ClerkProvider>
  );
}
