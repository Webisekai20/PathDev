import { View, TextInput, Button, Text, TouchableOpacity } from "react-native";
import { useSignIn } from "@clerk/clerk-expo";
import { useState } from "react";
import { useRouter } from "expo-router";

export default function Verify2FA() {
  const { signIn, setActive } = useSignIn();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const onVerify = async () => {
    if (!signIn) return;
    try {
      const res = await signIn.attemptSecondFactor({
        strategy: "email_code",
        code,
      });

      if (res.status === "complete") {
        await setActive({ session: res.createdSessionId });
        router.replace("/(tabs)");
      }
    } catch (e) {
      setError("Invalid code");
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", gap: 24, padding: 16 }}>
      <Text>Enter the 6 digit code sent to your email.</Text>

      <TextInput
        placeholder="ex. 123456"
        onChangeText={setCode}
        keyboardType="number-pad"
      />

      {error ? <Text>{error}</Text> : null}
      <TouchableOpacity onPress={onVerify}>
        <Text style={{ color: "blue" }}>Resend code</Text>
      </TouchableOpacity>
      <Button title="Verify" onPress={onVerify} />
    </View>
  );
}
