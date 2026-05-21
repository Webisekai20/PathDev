import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from "react-native";
import { Image } from "expo-image";
import Post from "../types/post";
import React, { useState, useEffect } from "react";
import Icons from "@expo/vector-icons/Feather";
import IconsAlt from "@expo/vector-icons/FontAwesome";
import { router } from "expo-router";
import { getUser } from "../lib/user";
import { likePost } from "../lib/post";
import { useSelector } from "react-redux";
import { useAuth } from "@clerk/clerk-expo";

export default function PostCard({ post }: { post: Post }) {
  const { getToken } = useAuth();
  const [liked, setLiked] = useState<boolean>(false);
  const [likeCount, setLikeCount] = useState<number>(0);

  const user = useSelector((state: any) => state.user.user);

  useEffect(() => {
    if (!post) return;
    setLiked(post.isLiked);
    setLikeCount(post.likesCount);
  }, [post, user?.id]);

  function goToUserDetails(id: string) {
    if (id === user.id) {
      router.push(`/profile`);
    } else {
      router.push(`/UserDetails?data=${id}`);
    }
  }

  function goToPostDetails(id: number) {
    router.push(`/PostDetails?data=${id}`);
  }

  async function handleLike() {
    const nextLiked = !liked;

    setLiked(nextLiked);
    setLikeCount((c) => (nextLiked ? c + 1 : c - 1));

    try {
      const token = await getToken();

      await likePost({ type: "like" }, token, post.id);
    } catch (err) {
      setLiked(!nextLiked);
      setLikeCount((c) => (nextLiked ? c - 1 : c + 1));

      console.log("LIKE ERROR:", err);
    }
  }

  return (
    <View style={styles.card}>
      {/* Header */}
      <Pressable
        style={({ pressed: p }) => [styles.header, p && styles.headerPressed]}
        onPress={() => post.author && goToUserDetails(post.authorId)}
      >
        <View style={styles.avatarWrapper}>
          <Image
            style={styles.avatar}
            source={
              post.author?.profileImg
                ? { uri: post.author?.profileImg }
                : require("../../assets/img/user-default.jpg")
            }
            contentFit="cover"
            transition={400}
          />

          <View style={styles.onlineDot} />
        </View>

        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>
            {post.author?.userName ?? "Loading..."}
          </Text>
          <Text style={styles.timestamp}>
            {post?.createdAt
              ? new Date(post.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : ""}
          </Text>
        </View>

        {user?.id === post?.authorId ? null : (
          <TouchableOpacity style={styles.followBtn} activeOpacity={0.75}>
            <Text style={styles.followBtnText}>Follow</Text>
          </TouchableOpacity>
        )}
      </Pressable>

      {/* Body */}
      <Pressable
        onPress={() => goToPostDetails(post.id)}
        style={({ pressed: p }) => p && styles.bodyPressed}
      >
        <View style={styles.bodyText}>
          <Text
            style={[
              styles.content,
              post.content.length > 80 && styles.contentSmall,
            ]}
          >
            {post.content}
          </Text>
        </View>
        {post.images?.length > 0 ? (
          <View style={styles.imageContainer}>
            {post.images.map((image, i) => (
              <Image
                key={i}
                source={{ uri: image }}
                style={styles.image}
                contentFit="contain"
              />
            ))}
          </View>
        ) : null}
      </Pressable>

      <ScrollView horizontal={true} style={{ flexGrow: 0 }}>
        <View style={styles.tagsContainer}>
          {post?.tags?.map((tag) => {
            return (
              <View key={tag} style={styles.tagPills}>
                <Text style={{ fontSize: 10, color: "#888" }}>#{tag}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable
          onPress={handleLike}
          style={({ pressed: p }) => [
            styles.actionBtn,
            p && styles.actionBtnPressed,
          ]}
        >
          <IconsAlt
            name={liked ? "thumbs-up" : "thumbs-o-up"}
            size={18}
            color={liked ? "#4f8ef7" : "#8a8f9e"}
          />
          <Text style={[styles.actionLabel, liked && styles.actionLabelActive]}>
            {likeCount}
          </Text>
        </Pressable>

        <View style={styles.actionDivider} />

        <Pressable
          onPress={() => goToPostDetails(post.id)}
          style={({ pressed: p }) => [
            styles.actionBtn,
            p && styles.actionBtnPressed,
          ]}
        >
          <Icons name="message-circle" size={18} color="#8a8f9e" />
          <Text style={styles.actionLabel}>Comment</Text>
        </Pressable>

        <View style={styles.actionDivider} />

        <Pressable
          style={({ pressed: p }) => [
            styles.actionBtn,
            p && styles.actionBtnPressed,
          ]}
        >
          <Icons name="share-2" size={18} color="#8a8f9e" />
          <Text style={styles.actionLabel}>Share</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#000000",
    borderRadius: 16,
    marginHorizontal: 12,
    shadowColor: "#ffffff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },

  // Header
  header: {
    backgroundColor: "#101010",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 10,
  },
  headerPressed: {
    backgroundColor: "#201938",
  },
  avatarWrapper: {
    position: "relative",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#e0e4ef",
  },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#34d399",
    borderWidth: 2,
    borderColor: "#fff",
  },
  authorInfo: {
    flex: 1,
    gap: 2,
  },
  authorName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#cfd9f8",
    letterSpacing: 0.1,
  },
  timestamp: {
    fontSize: 12,
    color: "#9ba3b8",
  },
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#2d5aec",
    borderWidth: 1,
    borderColor: "#c7d2fe",
  },
  followBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: 0.2,
  },

  // Body
  bodyText: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#9191910c",
  },
  bodyPressed: {
    backgroundColor: "#201938",
  },
  content: {
    fontSize: 22,
    fontWeight: "600",
    color: "#ffffff",
    lineHeight: 30,
    letterSpacing: -0.2,
  },
  contentSmall: {
    fontSize: 15,
    fontWeight: "400",
    lineHeight: 22,
    color: "#3a3f52",
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: "#f0f2f7",
    marginHorizontal: 16,
  },

  // Actions
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
  },
  actionBtnPressed: {
    backgroundColor: "#201938",
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#8a8f9e",
  },
  actionLabelActive: {
    color: "#4f8ef7",
    fontWeight: "700",
  },
  actionDivider: {
    width: 1,
    height: 18,
    backgroundColor: "#eef0f5",
  },
  // Tags
  tagsContainer: {
    flex: 1,
    flexDirection: "row",
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  tagPills: {
    backgroundColor: "#ffffffa0",
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#00000048",
  },
  // Images
  imageContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  image: {
    width: "100%",
    minHeight: 320,
  },
});
