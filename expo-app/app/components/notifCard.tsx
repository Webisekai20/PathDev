import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { Image } from "expo-image";
import User from "../types/user";
import React, { useState, useEffect } from "react";
import { Feather as Icons } from "@expo/vector-icons";
import { router } from "expo-router";

export default function NotifCard({ user }: { user: User }) {
  const [userData, setUserData] = useState<User | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setUserData(userData);
  }, [user]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.profilePictureContainer}>
          <Image
            style={styles.profilePicture}
            source={require("../../assets/img/image.jpg")}
            placeholder={"banner"}
            contentFit="cover"
            transition={1000}
          />
        </View>
        <View>
          <Text style={styles.author}>{user.userName}</Text>
        </View>
      </View>
      <View>
        <Text style={styles.white}>Content</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#000000",
    padding: 16,
  },
  author: {
    fontWeight: "bold",
    color: "#fff",
  },
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  content: {
    // marginBottom: 1,
  },
  profilePicture: {
    width: 48,
    height: 48,
    borderRadius: 50,
    backgroundColor: "#000",
  },
  profilePictureContainer: {
    borderColor: "#9cb6fe",
    borderWidth: 2,
    borderRadius: 50,
  },
  btn: {
    // backgroundColor: "#9cb6fe",
    marginLeft: 210,
  },
  white: {
    color: "#fff",
  },
});

const postAction = StyleSheet.create({
  nav: {
    display: "flex",
    flexDirection: "row",
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#e2e2e26a",
    padding: 8,
    marginHorizontal: 4,
    borderRadius: 8,
  },
  press: {
    backgroundColor: "#e2e2e2",
  },
});
