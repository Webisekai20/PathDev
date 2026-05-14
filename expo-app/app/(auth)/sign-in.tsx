import { View, TextInput, Button, Text, TouchableOpacity } from "react-native";
import { useSignIn, useAuth } from "@clerk/clerk-expo";
import { useEffect, useState } from "react";
import { Redirect, useRouter } from "expo-router";

const loginFailCounter = 6;

export default function SignInScreen() {
  const signInCtx = useSignIn();
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const signIn = signInCtx?.signIn;
  const setActive = signInCtx?.setActive;
  const isLoaded = signInCtx?.isLoaded;

  const [step, setStep] = useState("idle");
  const [status, setStatus] = useState<any>();
  const router = useRouter();
  const { isSignedIn } = useAuth();

  const onSignIn = async () => {
    if (!isLoaded || !signIn || loading) return;

    setLoading(true);
    setError("");

    try {
      const res = await signIn.create({
        identifier: email,
        password: password,
      });

      if (res.status === "needs_second_factor") {
        const emailFactor = res.supportedSecondFactors?.find(
          (f) => f.strategy === "email_code",
        );

        if (!emailFactor) return;

        await signIn.prepareSecondFactor({
          strategy: "email_code",
          emailAddressId: emailFactor.emailAddressId,
        });
        setStep("2fa");
        setStatus(res.supportedSecondFactors);
        return;
      }

      if (res.status === "complete") {
        if (setActive) {
          await setActive({ session: res.createdSessionId });
        }
        setStep("complete");
        return;
      }

      setError("Unexpected status: " + res.status);
    } catch (err: any) {
      setError(
        err?.errors?.[0]?.message ||
          `fucking Login fail counter: ${loginFailCounter}`,
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (step === "2fa") {
      console.log(status);
      router.push("/verify-2fa");
    }

    if (step === "complete") {
      router.replace("/(tabs)");
    }
  }, [step]);

  if (isLoaded && isSignedIn) {
    return <Redirect href="/(tabs)" />;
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
      <View>
        <TextInput placeholder="Email" onChangeText={setEmail} />
        <TextInput
          placeholder="Password"
          secureTextEntry
          onChangeText={setPassword}
        />
        {error ? <Text>{error}</Text> : null}
        <Button title="Sign In" onPress={onSignIn} />
      </View>
      <View style={{ display: "flex", flexDirection: "row", gap: 4 }}>
        <Text>No account?</Text>
        <TouchableOpacity onPress={() => router.push("/sign-up")}>
          <Text>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
