import { View, StyleSheet, Text, Pressable } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useState, useEffect, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Image } from "expo-image";
import { getPost } from "./lib/post";
import { getPostComments } from "./lib/comment";
import { getUser } from "./lib/user";
import { useAuth } from "@clerk/clerk-expo";
import Icons from "@expo/vector-icons/Feather";
import IconsAlt from "@expo/vector-icons/FontAwesome";
import Comment from "./types/comment";

export default function PostDetails() {
  const [post, setPost] = useState<any>();
  const [user, setUser] = useState<any>();
  const [comments, setComments] = useState<Array<Comment>>();

  const { getToken } = useAuth();
  const [pressed, setPressed] = useState<string | null>(null);
  const [liked, setLiked] = useState<boolean>(false);

  const { data } = useLocalSearchParams();

  useEffect(() => {
    const fetchPost = async () => {
      if (typeof data === "string") {
        const token = await getToken();
        const post = await getPost(data, token);
        setPost(post);
      }
    };
    fetchPost();
  }, [data]);

  useEffect(() => {
    const fetchUser = async () => {
      if (!post?.authorId) return;
      const user = await getUser(post.authorId);
      setUser(user);
    };
    fetchUser();
  }, [post?.authorId]);

  useFocusEffect(
    useCallback(() => {
      const fetchPosts = async () => {
        const token = await getToken();
        const comments = await getPostComments(post?.id, token);
        setComments(comments);
      };

      fetchPosts();
    }, [comments]),
  );

  return (
    <View style={styles.container}>
      <View style={styles.post}>
        <View style={styles.authorHeader}>
          <View style={styles.avatarRow}>
            <View style={styles.avatarRing}>
              <Image
                style={styles.avatar}
                source={
                  user?.profileImg
                    ? { uri: user?.profileImg }
                    : require("../assets/img/user-default.jpg")
                }
                contentFit="cover"
                transition={250}
              />
            </View>
          </View>
          <View style={styles.userBlock}>
            <Text style={styles.username}>
              {user?.userName ? `${user?.userName}` : "@username"}
            </Text>
            <Pressable style={styles.followBtn}>
              <Text style={styles.actionFollow}>Follow</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.contentContainer}>
          <Text
            style={[
              styles.postContent,
              post?.content.length > 24
                ? post?.images?.length > 0
                  ? { fontSize: 12 }
                  : { fontSize: 16 }
                : null,
            ]}
          >
            {post?.content}
          </Text>
        </View>
        <View style={postAction.actionsNav}>
          <Pressable
            onTouchStart={() => {
              setPressed("like");
            }}
            onTouchEnd={() => {
              setPressed(null);
              setLiked(!liked);
            }}
            style={[
              postAction.actionBtn,
              pressed === "like" ? postAction.press : null,
            ]}
          >
            <IconsAlt
              name="thumbs-up"
              size={20}
              color={liked ? "#549cfa" : "#4a4a4a"}
            />
            <Text
              style={[
                postAction.actionText,
                liked ? { color: "#549cfa" } : null,
              ]}
            >
              Like
            </Text>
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
            <Icons name="message-circle" size={20} color="#4a4a4a" />
            <Text style={postAction.actionText}>Comment</Text>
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
            <Icons name="share" size={20} color="#4a4a4a" />
            <Text style={postAction.actionText}>Share</Text>
          </Pressable>
        </View>
      </View>
      <View></View>
      <View style={commentStyles.commentSection}>
        <Text>Comments</Text>
        {comments?.map((comment, i) => {
          return (
            <View key={i} style={commentStyles.commentCard}>
              <Text>{comment.commenter.userName}</Text>
              <Text style={commentStyles.commentContent}>
                {comment.content}
              </Text>
            </View>
          );
        })}
        <View style={commentStyles.commentCard}></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f8",
    // paddingTop: 64,
  },
  post: {
    backgroundColor: "#fff",
  },
  authorHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 16,
    gap: 12,
  },
  avatarRow: {
    alignItems: "flex-start",
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 60,
    padding: 4,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
    backgroundColor: "#111827",
  },
  userBlock: {
    marginTop: 8,
    gap: 4,
    backgroundColor: "#0ff",
    display: "flex", 
    flexDirection: "row",
    alignItems: "center",
  },
  username: {
    color: "#000",
    fontWeight: "600",
    fontSize: 24,
  },
  followBtn: {
    marginLeft: 12,
  },
  actionFollow: {
    fontSize: 16,
    color: "rgb(97, 97, 255)",
  },
  contentContainer: {
    marginHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: "#d8d8d8",
  },
  postContent: {
    fontSize: 18,
  },
});

const commentStyles = StyleSheet.create({
  commentSection: {
    flex: 1,
    gap: 12,
    marginVertical: 12,
    padding: 24,
  },
  commentCard: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 4,
  },
  commentContent: {},
});

const postAction = StyleSheet.create({
  actionsNav: {
    display: "flex",
    justifyContent: "space-evenly",
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderColor: "#b6b6b6",
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
    gap: 10,
  },
  actionText: {
    color: "#4a4a4a",
  },
  press: {
    backgroundColor: "#dddddd",
  },
});
