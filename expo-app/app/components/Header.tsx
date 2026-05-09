import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Pressable,
  Button,
} from "react-native";
import { Image } from "expo-image";
import { useState } from "react";
import { router } from "expo-router";
import { useClerk } from "@clerk/clerk-expo";
import Icons from "@expo/vector-icons/Feather";
import UserAvatar from "./UserAvatar";

interface HeaderProps {
  pageName: string;
}
export default function Header(header: HeaderProps) {
  const { isSignedIn, signOut } = useClerk();
  const active = header.pageName;
  const [focused, setFocused] = useState<string | null>(null);

  return (
    <View style={styles.container}>
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>PathDev</Text>
        {isSignedIn ? (
          <View style={styles.userSignOut}>
            <TouchableOpacity
              style={[styles.linkButton, { backgroundColor: "#00000031" }]}
              onPress={() => signOut()}
            >
              <Text style={styles.linkButtonText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Button
              title="Sign In"
              onPress={() => router.replace("/sign-in")}
            />
          </View>
        )}
      </View>
      <View style={styles.nav}>
        <Pressable
          onPress={() => {
            setFocused("Home");
            router.push("/home");
          }}
          style={[
            styles.tabBtn,
            active === "Home" ? styles.active : null,
            focused === "Home" ? styles.focused : null,
          ]}
        >
          <Icons name="home" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {
            setFocused("Explore");
          }}
          style={[
            styles.tabBtn,
            active === "Explore" ? styles.active : null,
            focused === "Explore" ? styles.focused : null,
          ]}
        >
          <Icons name="search" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {
            setFocused("Friends");
          }}
          style={[
            styles.tabBtn,
            active === "Friends" ? styles.active : null,
            focused === "Friends" ? styles.focused : null,
          ]}
        >
          <Icons name="users" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {
            setFocused("Notification");
          }}
          style={[
            styles.tabBtn,
            active === "Notification" ? styles.active : null,
            focused === "Notification" ? styles.focused : null,
          ]}
        >
          <Icons name="bell" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {
            setFocused("User");
            router.push("/profile");
          }}
          style={[
            styles.tabBtn,
            active === "User" ? styles.active : null,
            focused === "User" ? styles.focused : null,
          ]}
        >
          <UserAvatar borderColor="#ffffff47" borderWidth={2} />
        </Pressable>
        <Pressable
          onPress={() => {
            setFocused("Settings");
          }}
          style={[
            styles.tabBtn,
            active === "Settings" ? styles.active : null,
            focused === "Settings" ? styles.focused : null,
          ]}
        >
          <Icons name="settings" size={24} color="#fff" />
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
    backgroundColor: "#007AFF",
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: "center",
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
    boxShadow: "inset 0px -55px 12px -50px #478dcf",
  },
  active: {
    backgroundColor: "#0000004f",
  },
});
