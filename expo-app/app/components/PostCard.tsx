import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
} from "react-native";
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from "react-native-popup-menu";
import { Image } from "expo-image";
import Post from "../types/post";
import React, { useState, useEffect } from "react";
import Icons from "@expo/vector-icons/Feather";
import IconsAlt from "@expo/vector-icons/FontAwesome";
import IconsAlt2 from "@expo/vector-icons/Entypo";
import { router } from "expo-router";
import { deletePost, patchPost } from "../lib/post";
import { likePost } from "../lib/post";
import { useSelector } from "react-redux";
import { useAuth } from "@clerk/clerk-expo";

export default function PostCard({
  post,
  onDelete,
}: {
  post: Post;
  onDelete: (id: string) => void;
}) {
  const { getToken } = useAuth();
  const [liked, setLiked] = useState<boolean>(false);
  const [likeCount, setLikeCount] = useState<number>(0);
  const [content, setContent] = useState<string>(post.content);
  const [isEditing, setIsEditing] = useState<boolean>(false);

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

  const handleLike = async () => {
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
  };
  const handleEdit = async () => {
    if (!content) {
      setIsEditing(false);
      setContent(post.content);
      return;
    }
    const token = await getToken();
    await patchPost(
      { content: content, authorId: post.authorId },
      post?.id,
      token,
    );
    setIsEditing(false);
  };
  const handleDelete = async () => {
    const token = await getToken();
    onDelete(post.id.toString());
    await deletePost(post?.id, token);
  };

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
        {user?.id !== post?.authorId ? null : (
          <Menu>
            <MenuTrigger
              style={{
                padding: 12,
                backgroundColor: "#1a1a1a",
                borderRadius: 24,
              }}
            >
              <IconsAlt2 name="dots-three-vertical" color={"#fff"} size={16} />
            </MenuTrigger>

            <MenuOptions optionsContainerStyle={styles.menuContainer}>
              <MenuOption
                style={styles.menuOption}
                onSelect={() => setIsEditing(true)}
              >
                <Text style={{ color: "#fff" }}>Edit</Text>
              </MenuOption>
              <View style={styles.divider}></View>
              <MenuOption
                style={styles.menuOption}
                onSelect={() => {
                  handleDelete();
                  alert("Deleted Post");
                }}
              >
                <Text style={{ color: "#fff" }}>Delete</Text>
              </MenuOption>
            </MenuOptions>
          </Menu>
        )}
      </Pressable>

      {/* Body */}
      <Pressable
        onPress={() => goToPostDetails(post.id)}
        style={({ pressed: p }) => [p && styles.bodyPressed, styles.postBody]}
      >
        <View style={styles.bodyText}>
          {isEditing ? (
            <View>
              <TextInput
                multiline={true}
                style={[styles.content, { color: "#fff" }]}
                onChangeText={(text) => setContent(text)}
              > {content}</TextInput>
              <Pressable
                style={{
                  alignSelf: "flex-end",
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  backgroundColor: "#0f1731",
                  borderRadius: 24,
                }}
                onPress={handleEdit}
              >
                <Text style={{ color: "#fff" }}>Confirm</Text>
              </Pressable>
            </View>
          ) : (
            <Text
              style={[
                styles.content,
                content.length > 80 && styles.contentSmall,
              ]}
            >
              {content}
            </Text>
          )}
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
    backgroundColor: "#111",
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
    backgroundColor: "#000000",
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
  postBody: { paddingTop: 24 },
  bodyText: {
    paddingHorizontal: 16,
    paddingBottom: 16,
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
    color: "#ffffff",
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: "#4b4b4b",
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
    backgroundColor: "#3a3a3aa0",
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#ffffff48",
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
  menuContainer: {
    borderRadius: 15,
    backgroundColor: "#202020",
    borderColor: "#474747",
    borderWidth: 1,
  },
  menuOption: {
    padding: 12,
    color: "#fff",
  },
});
