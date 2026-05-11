import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Pressable,
  Button,
} from "react-native";
import { router, usePathname } from "expo-router";
import { useClerk } from "@clerk/clerk-expo";
import Icons from "@expo/vector-icons/Feather";
import UserAvatar from "./UserAvatar";

interface HeaderProps {
  toggleMenu: () => void;
}

export default function Header(props: HeaderProps) {
  const { isSignedIn } = useClerk();
  const pathName = usePathname();

  if (!isSignedIn) {
    router.replace("/(auth)");
  }

  return (
    <View style={styles.container}>
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>PathDev</Text>
        <View style={styles.userSignOut}>
          <TouchableOpacity
            style={[styles.linkButton]}
            onPress={props.toggleMenu}
          >
            <Icons name="menu" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.nav}>
        <Pressable
          onPress={() => {
            router.replace("/");
          }}
          style={[styles.tabBtn, pathName === "/" ? styles.focused : null]}
        >
          <Icons name="home" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {}}
          style={[
            styles.tabBtn,
            pathName === "/explore" ? styles.focused : null,
          ]}
        >
          <Icons name="search" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {}}
          style={[
            styles.tabBtn,
            pathName === "/friends" ? styles.focused : null,
          ]}
        >
          <Icons name="users" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {}}
          style={[
            styles.tabBtn,
            pathName === "/notifications" ? styles.focused : null,
          ]}
        >
          <Icons name="bell" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {
            router.push("/profile");
          }}
          style={[
            styles.tabBtn,
            pathName === "/profile" ? styles.focused : null,
          ]}
        >
          <UserAvatar borderColor="#ffffff47" borderWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    position: "absolute",
    backgroundColor: "#284387",
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 12,
  },
  nav: {
    display: "flex",
    flexDirection: "row",
  },
  tabBtn: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  headingContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
  },
  heading: {
    fontFamily: "monospace, sans-serif",
    color: "#fff",
    fontSize: 24,
  },
  linkButton: {
    backgroundColor: "#007AFF00",
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  linkButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  userSignOut: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 12,
  },
  focused: {
    backgroundColor: "#0000004f",
    boxShadow: "inset 0px -55px 12px -50px #478dcf",
  },
});
