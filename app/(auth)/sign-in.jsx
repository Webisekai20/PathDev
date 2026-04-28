import { useSignIn } from "@clerk/clerk-expo";
import { useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  Button,
  TouchableOpacity,
} from "react-native";
import { router } from "expo-router";

export default function SignIn() {
  const { signIn, setActive, isLoaded } = useSignIn();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (!isLoaded) return null;

  const handleSignIn = async () => {
    const result = await signIn.create({
      identifier: email,
      password,
    });

    if (result.status === "complete") {
      await setActive({ session: result.createdSessionId });
    }
  };

  const signInWithGoogle = async () => {
    try {
      const result = await signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "pathdev://oauth-callback",
        redirectUrlComplete: "pathdev://oauth-complete",
      });

      if (result.createdSessionId) {
        await setActive({ session: result.createdSessionId });
      }
    } catch (err) {
      console.log(err);
    }
  };
  const signInWithGithub = async () => {
    try {
      const result = await signIn.authenticateWithRedirect({
        strategy: "oauth_github",
        redirectUrl: "pathdev://oauth-callback",
        redirectUrlComplete: "pathdev://oauth-complete",
      });

      if (result.createdSessionId) {
        await setActive({ session: result.createdSessionId });
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <View style={styles.container}>
      <View>
        <Text>Sign In</Text>

        <TextInput placeholder="Email" value={email} onChangeText={setEmail} />

        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Button title="Sign In" onPress={handleSignIn} />
      </View>
      <View>
        <Button title="Google" onPress={signInWithGoogle} />
        <Button title="Github" onPress={signInWithGithub} />
      </View>
      <View>
        <Text>No account?</Text>
        <TouchableOpacity onPress={() => router.push("/sign-up")}>
          <Text>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
