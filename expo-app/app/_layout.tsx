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
      <Provider store={store}>
        <MenuProvider>
          <SafeAreaView style={{ flex: 1 }}>
            <Stack>
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="PostDetails" options={{ title: "Post" }} />
              <Stack.Screen
                name="CreatePost"
                options={{ title: "Create Post" }}
              />
              <Stack.Screen name="settings" options={{ title: "Settings" }} />
              <Stack.Screen
                name="CreateGroup"
                options={{
                  title: "Create Group",
                  headerTintColor: "#fff",
                  headerStyle: { backgroundColor: "#202020" },
                }}
              />
              <Stack.Screen
                name="User Details"
                options={{
                  title: "User Details",
                  headerTintColor: "#fff",
                  headerStyle: { backgroundColor: "#202020" },
                }}
              />
              <Stack.Screen
                name="GroupDetails"
                options={{
                  title: "Group Details",
                  headerTintColor: "#fff",
                  headerStyle: { backgroundColor: "#202020" },
                }}
              />
              <Stack.Screen
                name="PostDetail"
                options={{
                  title: "Post Details",
                  headerTintColor: "#fff",
                  headerStyle: { backgroundColor: "#202020" },
                }}
              />
            </Stack>
          </SafeAreaView>
        </MenuProvider>
      </Provider>
    </ClerkProvider>
  );
}
