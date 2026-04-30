import {
  StyleSheet,
  View,
} from "react-native";
import { SignIn } from '@clerk/clerk-expo/web'

export default function SignInPage() {
  return ( 
    <View style={styles.container}>
      <SignIn />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});