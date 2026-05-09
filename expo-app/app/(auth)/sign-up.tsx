import { View, TextInput, Button, Text, TouchableOpacity } from "react-native";
import { useSignUp } from "@clerk/clerk-expo";
import { useState } from "react";
import { useRouter } from "expo-router";
import { postUser } from "../lib/user";

export default function SignUpScreen() {
  const signUpCtx = useSignUp();
  const router = useRouter();

  const signUp = signUpCtx?.signUp;
  const setActive = signUpCtx?.setActive;
  const isLoaded = signUpCtx?.isLoaded;

  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [error, setError] = useState("");

  const [isVerifying, setIsVerifying] = useState(false);

  const onSignUp = async () => {
    if (!signUp || !isLoaded) return;

    setError("");

    try {
      const res = await signUp.create({
        emailAddress: email,
        password,
      });

      if (res.status === "missing_requirements") {
        await signUp.prepareEmailAddressVerification({
          strategy: "email_code",
        });

        setPendingVerification(true);
      }
    } catch (err: any) {
      setError(err?.errors?.[0]?.message || "Sign up failed");
    }
  };

  const onVerify = async () => {
    if (!isLoaded || !signUp || isVerifying) return;

    setIsVerifying(true);

    try {
      const res = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (res.status === "complete") {
        if (setActive) {
          await setActive({ session: res.createdSessionId });
        }
        const userId = res.createdUserId || "";
        console.log("User ID:", userId);
        await postUser({
          id: userId,
          email: email.toLowerCase(),
          userName: userName,
        });

        setPendingVerification(false);
        router.replace("/(tabs)");
      } else {
        setError("Verification not complete");
      }
    } catch (err: any) {
      console.log(err);
      setError(err?.errors?.[0]?.message || "Invalid code");
    } finally {
      setIsVerifying(false);
    }
  };

  if (!isLoaded || !signUp) {
    return (
      <View>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        gap: 24,
        padding: 32,
        justifyContent: "center",
      }}
    >
      {!pendingVerification ? (
        <>
          <View>
            <TextInput placeholder="Username" onChangeText={setUserName} />
            <TextInput placeholder="Email" onChangeText={setEmail} />
            <TextInput
              placeholder="Password"
              secureTextEntry
              onChangeText={setPassword}
            />
            {error ? <Text>{error}</Text> : null}
            <Button title="Sign Up" onPress={onSignUp} />
          </View>
          <View style={{ display: "flex", flexDirection: "row", gap: 4 }}>
            <Text>Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push("/sign-in")}>
              <Text>Sign In</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View>
          <Text>Enter the 6-digit code sent to your email</Text>
          <TextInput
            placeholder="123456"
            keyboardType="number-pad"
            onChangeText={setCode}
          />
          {error ? <Text style={{ color: "red" }}>{error}</Text> : null}
          <Button title="Verify Email" onPress={onVerify} />
        </View>
      )}
    </View>
  );
}
