import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { Image } from "expo-image";
import Post from "../types/post";
import React, { useState, useEffect } from "react";
import Icons from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { getUser } from "../lib/user";

export default function PostCard({ post }: { post: Post }) {
  const [pressed, setPressed] = useState<string | null>(null);
  const [author, setAuthor] = useState<any>();
  useEffect(() => {
    const fetchAuthor = async () => {
      const author = await getUser(post.authorId);
      setAuthor(author);
    };

    fetchAuthor();
  }, [author]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.profilePictureContainer}>
          <Image
            style={styles.profilePicture}
            source={
              author?.profileImg
                ? { uri: author?.profileImg }
                : require("../../assets/img/user-default.jpg")
            }
            placeholder={"banner"}
            contentFit="cover"
            transition={1000}
          />
        </View>
        <View>
          <Text style={styles.author}>
            {author?.userName ? author?.userName : "Loading..."}
          </Text>
          <Text>
            -{" "}
            {post?.createdAt
              ? new Date(post.createdAt).toLocaleDateString()
              : ""}
          </Text>
        </View>
        <View>
          <TouchableOpacity style={{ marginLeft: 12, marginBottom: 16 }}>
            <Text style={{ color: "#2a6aff", fontWeight: "bold" }}>Follow</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View>
        <Text style={styles.content}>{post.content}</Text>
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
            pressed === "like" ? postAction.press : null,
          ]}
        >
          {/* <Icons name="like" size={24} color="#fff" /> */}
          <Text>Like</Text>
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
            pressed === "comment" ? postAction.press : null,
          ]}
        >
          {/* <Icons name="like" size={24} color="#fff" /> */}
          <Text>Comment</Text>
        </Pressable>
        <Pressable
          onTouchStart={() => {
            setPressed("share");
          }}
          onTouchEnd={() => {
            setPressed(null);
          }}
          style={[
            postAction.actionBtn,
            pressed === "share" ? postAction.press : null,
          ]}
        >
          <Icons name="share" size={24} color="#fff" />
          <Text>Share</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    padding: 16,
  },
  author: {
    fontWeight: "bold",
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
