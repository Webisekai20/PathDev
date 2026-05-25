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

export function PeopleCard({ user }: { user: User }) {
  const [userData, setUserData] = useState<User | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setUserData(userData);
  }, [user]);

  return (
    <Pressable
      // onPress={()=> }
      style={({ pressed: p }) => [styles.card, p && styles.pressed]}
    >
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
      <View style={postAction.nav}>
        <Pressable
          onTouchStart={() => {
            setPressed("like");
          }}
          onTouchEnd={() => {
            setPressed(null);
          }}
          style={[
            postAction.actionBtn,
            pressed === "like" ? styles.pressed : null,
          ]}
        >
          <Text style={styles.white}>Add Friend</Text>
        </Pressable>
        <Pressable
          onTouchStart={() => {
            setPressed("comment");
          }}
          onTouchEnd={() => {
            setPressed(null);
          }}
          style={[
            postAction.actionBtn,
            pressed === "comment" ? styles.pressed : null,
          ]}
        >
          <Text style={styles.white}>Remove</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}
export default function FriendCard({ user }: { user: User }) {
  const [userData, setUserData] = useState<User | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setUserData(userData);
  }, [user]);

  return (
    <Pressable
      // onPress={()=> }
      style={({ pressed: p }) => [styles.card, p && styles.pressed]}
    >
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
        <View style={styles.btn}>
          <TouchableOpacity>
            <Icons name="more-vertical" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#050505",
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
    marginBottom: 8,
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
  pressed: {
    backgroundColor: "#201938",
    // backgroundColor: "#cbd3ca82",
  },
  white: {
    color: "#fff",
  },
});

const postAction = StyleSheet.create({
  // card:{
  //   flex: 1,
  //   backgroundColor: "#ff",
  // },
  // header:{
  //   flex: 1,
  //   backgroundColor: "#111"
  // },
  nav: {
    display: "flex",
    flexDirection: "row",
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#ac8fbb6a",
    shadowColor: "#ffffff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    padding: 8,
    marginHorizontal: 4,
    borderRadius: 8,
  },
});
