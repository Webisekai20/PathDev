import { Stack } from "expo-router";
import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { SafeAreaView } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { MenuProvider } from "react-native-popup-menu";
import { store } from "./store/store";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error("Add your Clerk Publishable Key to the .env file");
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <MenuProvider>
        <Provider store={store}>
          <SafeAreaView style={{ flex: 1 }}>
            <Stack>
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="PostDetails"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="CreatePost"
                options={{ headerShown: false }}
              />
              <Stack.Screen name="Settings" options={{ headerShown: false }} />
              <Stack.Screen
                name="CreateGroup"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="UserDetails"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="GroupDetails"
                options={{ headerShown: false }}
              />
               <Stack.Screen
                name="CourseInfo"
                options={{ headerShown: false }}
              />
            </Stack>
          </SafeAreaView>
        </Provider>
      </MenuProvider>
    </ClerkProvider>
  );
}
