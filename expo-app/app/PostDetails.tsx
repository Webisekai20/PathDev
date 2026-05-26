import {
  View,
  StyleSheet,
  Text,
  Pressable,
  TextInput,
  ScrollView,
} from "react-native";
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from "react-native-popup-menu";
import { useLocalSearchParams, router } from "expo-router";
import { useState, useEffect, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Image } from "expo-image";
import { getPost, likePost } from "./lib/post";
import { getUser } from "./lib/user";
import { getPostComments, postComment, deleteComment } from "./lib/comment";
import {
  Feather as Icons,
  FontAwesome as IconsAlt,
  Entypo as IconsAlt2,
} from "@expo/vector-icons";
import { getFriend, sendFriendRequest, deleteFriend } from "./lib/friend";
import { useAuth } from "@clerk/clerk-expo";
import Comment from "./types/comment";
import { useSelector } from "react-redux";

export default function PostDetails() {
  const [post, setPost] = useState<any>();
  const [author, setAuthor] = useState<any>();
  const [friendship, setFriendShip] = useState<any>(null);
  const [comments, setComments] = useState<Array<Comment>>([]);
  const [comment, setComment] = useState<string>("");
  const [likeCount, setLikeCount] = useState<number>(0);

  const { getToken } = useAuth();
  const [pressed, setPressed] = useState<string | null>(null);
  const [liked, setLiked] = useState<boolean>(false);

  const user = useSelector((state: any) => state.user.user);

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
    if (!post) return;
    setLiked(post.isLiked);
    setLikeCount(post.likesCount);
  }, [post, user?.id]);

  useEffect(() => {
    const fetchAuthor = async () => {
      if (!post?.authorId) return;
      const author = await getUser(post.authorId);
      setAuthor(author);
    };
    fetchAuthor();
  }, [post?.authorId]);

  useEffect(() => {
    const fetchFriendShip = async () => {
      if (!author?.id) return;

      try {
        const token = await getToken();
        const friend = await getFriend(author.id, token);
        setFriendShip(friend);
      } catch (err: any) {
        setFriendShip(null);
      }
    };

    fetchFriendShip();
  }, [author, getToken]);

  const handleFriendAction = async () => {
    if (!author?.id) return;

    const token = await getToken();

    if (friendship == null) {
      const nextFriend = await sendFriendRequest(
        { receiverId: author.id, status: "PENDING" },
        token,
      );
      setFriendShip(nextFriend);
      return;
    }

    if (friendship?.id) {
      await deleteFriend(friendship.id, token);
      setFriendShip(null);
    }
  };

  const fetchComments = async () => {
    const token = await getToken();
    const comments = await getPostComments(post?.id, token);
    // sort newest first
    const sortedComments = comments.sort(
      (a: Comment, b: Comment) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    setComments(sortedComments);
  };

  useFocusEffect(
    useCallback(() => {
      fetchComments();
    }, [comments, post?.id]),
  );

  const submitComment = async () => {
    try {
      if (!comment.trim()) return;
      const token = await getToken();

      await postComment(
        {
          content: comment,
          commenterId: user.id,
          postId: post.id,
        },
        token,
      );

      setComment("");
    } catch (err: any) {
      console.log(err);
    }
  };

  const deleteCommentHandler = async (id: number) => {
    const token = getToken();
    await deleteComment(id, token);
    fetchComments();
  };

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

  useEffect(() => {
    if (!post) return;
    setLiked(post.isLiked);
    setLikeCount(post.likesCount);
  }, [post, user?.id]);

  function goToUserDetails(id: string) {
    console.log("to user");
    if (id === user.id) {
      router.push(`/profile`);
    } else {
      router.push(`/UserDetails?data=${id}`);
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View>
        <View style={styles.post}>
          <Pressable
            style={({ pressed: p }) => [
              styles.authorHeader,
              p && styles.headerPressed,
            ]}
            onPress={() => goToUserDetails(post?.authorId)}
          >
            <View style={styles.avatarRow}>
              <View style={styles.avatarRing}>
                <Image
                  style={styles.avatar}
                  source={
                    author?.profileImg
                      ? { uri: author?.profileImg }
                      : require("../assets/img/user-default.jpg")
                  }
                  contentFit="cover"
                  transition={250}
                />
              </View>
            </View>
            <View style={styles.authorBlock}>
              <View style={styles.authorInfo}>
                <Text style={styles.authorname}>
                  {author?.userName ? `${author?.userName}` : "Loading..."}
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
              <Pressable style={styles.followBtn} onPress={handleFriendAction}>
                <Text style={styles.actionFollow}>
                  {friendship == null
                    ? "Add Friend"
                    : friendship?.status === "PENDING"
                      ? "Cancel Friend Request"
                      : friendship?.status === "ACCEPTED"
                        ? "Unfriend"
                        : "Add Friend"}
                </Text>
              </Pressable>
            </View>
            <Pressable
              style={{ marginLeft: "auto" }}
              onPress={() => router.back()}
            >
              <Icons name="x" size={24} color={"white"}></Icons>
            </Pressable>
          </Pressable>
          <View style={styles.contentContainer}>
            <View style={styles.postTextContentWrapper}>
              <Text
                style={[
                  styles.postContent,
                  post?.content?.length > 24
                    ? post?.images?.length > 0
                      ? { fontSize: 12 }
                      : { fontSize: 16 }
                    : null,
                ]}
              >
                {post?.content}
              </Text>
            </View>
            {post?.images?.length > 0 ? (
              <View style={styles.imageContainer}>
                {post?.images?.map((image: any, i: number) => (
                  <Image
                    key={i}
                    source={{ uri: image }}
                    style={styles.image}
                    contentFit="contain"
                  />
                ))}
              </View>
            ) : null}
          </View>
          <View style={postAction.actionsNav}>
            <Pressable
              onPress={handleLike}
              style={({ pressed: p }) => [
                styles.actionBtn,
                p && styles.actionBtnPressed,
              ]}
            >
              <IconsAlt
                name={liked ? "thumbs-up" : "thumbs-o-up"}
                size={20}
                color={liked ? "#6254fa" : "#ffffff"}
              />
              <Text
                style={[
                  postAction.actionText,
                  liked ? { color: "#549cfa" } : null,
                ]}
              >
                {likeCount}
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
              <Icons name="message-circle" size={20} color="#ffffff" />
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
              <Icons name="share" size={20} color="#ffffff" />
              <Text style={postAction.actionText}>Share</Text>
            </Pressable>
          </View>
        </View>
        <View style={commentStyles.commentSection}>
          <View style={commentFormStyles.card}>
            <View style={commentFormStyles.row}>
              <View style={commentFormStyles.avatarWrapper}>
                <Image
                  style={commentFormStyles.avatar}
                  source={
                    user?.profileImg
                      ? { uri: user?.profileImg }
                      : require("../assets/img/user-default.jpg")
                  }
                  contentFit="cover"
                  transition={400}
                />
              </View>
              <View style={commentFormStyles.commentEntry}>
                <TextInput
                  multiline={true}
                  style={commentFormStyles.input}
                  placeholder="What's on your mind?"
                  placeholderTextColor={"white"}
                  value={comment}
                  onChangeText={setComment}
                ></TextInput>
              </View>
            </View>
            <View>
              <Pressable
                style={({ pressed: p }) => [
                  commentFormStyles.commentBtn,
                  p && styles.pressed,
                ]}
                onPress={submitComment}
              >
                <Text style={{ color: "#fff", fontSize: 12 }}>Comment</Text>
              </Pressable>
            </View>
          </View>
          {comments?.map((comment, i) => {
            return (
              <View key={i} style={commentStyles.commentCard}>
                <View style={commentStyles.commentHeader}>
                  <Image
                    style={commentFormStyles.avatar}
                    source={
                      comment?.commenter?.profileImg
                        ? { uri: comment?.commenter?.profileImg }
                        : require("../assets/img/user-default.jpg")
                    }
                    contentFit="cover"
                    transition={400}
                  />
                  <Text style={commentStyles.commentName}>
                    {comment.commenter.userName}
                  </Text>
                  <Text style={commentStyles.commentTime}>
                    {!(
                      new Date(comment.createdAt).toLocaleDateString() ===
                      new Date().toLocaleDateString()
                    )
                      ? new Date(comment.createdAt).toLocaleDateString()
                      : new Date(comment.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                  </Text>
                  {user?.id !== post?.authorId ? null : (
                    <Menu style={{ marginHorizontal: 15 }}>
                      <MenuTrigger
                        style={
                          post.groupId
                            ? {
                                flex: 4,
                                zIndex: 50,
                                position: "absolute",
                                bottom: -15,
                                right: -10,
                                padding: 3,
                                paddingVertical: 5,
                                backgroundColor: "#1a1a1a",
                                borderRadius: 24,
                              }
                            : {
                                flex: 4,
                                zIndex: 50,
                                position: "absolute",
                                bottom: -15,
                                left: 130,
                                padding: 3,
                                paddingVertical: 5,
                                backgroundColor: "#1a1a1a",
                                borderRadius: 24,
                              }
                        }
                        disabled={true}
                      >
                        <IconsAlt2
                          name="dots-three-vertical"
                          color={"#fff"}
                          size={16}
                        />
                      </MenuTrigger>

                      <MenuOptions optionsContainerStyle={styles.menuContainer}>
                        <MenuOption
                          style={styles.menuOption}
                          // onSelect={() => setIsEditing(true)}
                        >
                          <Text style={{ color: "#fff" }}>Edit</Text>
                        </MenuOption>
                        <View style={styles.divider}></View>
                        <MenuOption
                          style={styles.menuOption}
                          onSelect={() => {
                            // handleDelete();
                            // alert("Deleted Post");
                          }}
                        >
                          <Text style={{ color: "#fff" }}>Delete</Text>
                        </MenuOption>
                      </MenuOptions>
                    </Menu>
                  )}
                </View>

                <Text style={commentStyles.commentContent}>
                  {comment.content}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: "#3879b9",
    backgroundColor: "#191919",
    // paddingTop: 64,
  },
  post: {
    backgroundColor: "#000000",
  },
  // Actions
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
  },
  actionBtnPressed: {
    backgroundColor: "#f5f7ff",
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
  authorHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#101010",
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
  authorBlock: {
    marginTop: 8,
    gap: 4,
    flexDirection: "row",
  },
  timestamp: {
    fontSize: 12,
    color: "#9ba3b8",
  },
  authorInfo: {
    gap: 2,
  },
  authorname: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 24,
  },
  followBtn: {
    marginLeft: 7,
    justifyContent: "center",
    // backgroundColor: "rgb(97, 97, 255)",
    // borderRadius: 18,
    // paddingHorizontal: 10,
  },
  actionFollow: {
    fontSize: 14,
    color: "rgb(97, 97, 255)",
  },
  contentContainer: {
    marginHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: "#d8d8d8",
  },
  postTextContentWrapper: {
    paddingBottom: 24,
  },
  postContent: {
    fontSize: 18,
    color: "#fff",
  },
  pressed: {
    backgroundColor: "#00000033",
  },
  // Images
  imageContainer: {
    backgroundColor: "#000",
  },
  image: {
    width: "100%",
    minHeight: 320,
  },
  // Divider
  divider: {
    height: 1,
    backgroundColor: "#4b4b4b",
    marginHorizontal: 16,
  },
  menuContainer: {
    borderRadius: 15,
    backgroundColor: "#202020",
    borderColor: "#474747",
    borderWidth: 1,
    marginHorizontal: 15,
  },
  menuOption: {
    padding: 12,
    color: "#fff",
  },
  headerPressed: {
    backgroundColor: "#201938",
  },
});

const commentStyles = StyleSheet.create({
  commentSection: {
    flex: 1,
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  commentCard: {
    backgroundColor: "#000000",
    padding: 24,
    borderRadius: 15,
    shadowColor: "#ffffff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingBottom: 12,
  },
  commentName: {
    color: "#fff",
    marginBottom: 4,
    fontWeight: 700,
  },
  commentContent: {
    color: "#fff",
    paddingLeft: 10,
  },
  commentTime: {
    color: "#fff",
    marginLeft: "auto",
  },
});

const postAction = StyleSheet.create({
  actionsNav: {
    display: "flex",
    justifyContent: "space-evenly",
    flexDirection: "row",
    // backgroundColor: "#ffffff",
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
    color: "#ffffff",
  },
  press: {
    backgroundColor: "#dddddd",
  },
});

const commentFormStyles = StyleSheet.create({
  card: {
    backgroundColor: "#000000",
    borderRadius: 16,
    shadowColor: "#ffffff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
    padding: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarWrapper: {
    shadowColor: "#6254fa",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#e0e4ef",
  },
  commentEntry: {
    flex: 1,
    backgroundColor: "#000000",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#e8eaf2",
    paddingHorizontal: 16,
  },
  input: {
    fontSize: 16,
    color: "#ffffff",
  },
  inputPressed: {
    backgroundColor: "#eceffe",
    borderColor: "#c7d2fe",
  },
  inputText: {
    fontSize: 14,
    color: "#9ba3b8",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#f0f2f7",
  },
  quickActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  quickBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    gap: 6,
  },
  quickBtnPressed: {
    backgroundColor: "#f5f7ff",
  },
  quickBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6b7280",
  },
  quickDivider: {
    width: 1,
    height: 16,
    backgroundColor: "#eef0f5",
  },
  commentBtn: {
    padding: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    alignSelf: "flex-end",
    backgroundColor: "#6254fa",
    borderRadius: 10,
  },
});
