import { useSignUp } from "@clerk/clerk-expo";
import { useState } from "react";
import { router } from "expo-router";
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  Button,
  TouchableOpacity,
} from "react-native";

export default function SignUp() {
  const { signUp, setActive, isLoaded } = useSignUp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (!isLoaded) return null;

  const onSignUp = async () => {
    try {
      const result = await signUp.create({
        emailAddress: email,
        password,
      });

      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

      console.log("Verification sent");
    } catch (err) {
      console.log(err);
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
        <Text>Sign Up</Text>

        <TextInput placeholder="Email" value={email} onChangeText={setEmail} />

        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Button title="Sign Up" onPress={onSignUp} />
      </View>
      <View>
        <Button title="Continue with Google" onPress={signInWithGoogle} />
        <Button title="Continue with Github" onPress={signInWithGithub} />
      </View>
      <View>
        <Text>Already have an account?</Text>
        <TouchableOpacity onPress={() => router.push("/sign-in")}>
          <Text>Sign In</Text>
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
