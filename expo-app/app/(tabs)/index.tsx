import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Pressable,
  Animated,
  useAnimatedValue,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import Header from "../components/Header";
import PostCard from "../components/PostCard";
import { useRootNavigationState, router, useFocusEffect } from "expo-router";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@clerk/clerk-expo";
import { getUser } from "../lib/user";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../store/user";
import { getPosts } from "../lib/post";
import { Feather as Icons } from "@expo/vector-icons";
import Post from "../types/post";

const PostForm = ({ profileImg }: { profileImg?: string }) => {
  return (
    <View style={postFormStyles.card}>
      <View style={postFormStyles.row}>
        <View style={postFormStyles.avatarWrapper}>
          <Image
            style={postFormStyles.avatar}
            source={
              profileImg
                ? { uri: profileImg }
                : require("../../assets/img/user-default.jpg")
            }
            contentFit="cover"
            transition={400}
          />
        </View>

        <Pressable
          onPress={() => router.push("/CreatePost")}
          style={({ pressed }) => [
            postFormStyles.input,
            pressed && postFormStyles.inputPressed,
          ]}
        >
          <Text style={postFormStyles.inputText}>What's on your mind?</Text>
        </Pressable>
      </View>

      <View style={postFormStyles.divider} />

      <View style={postFormStyles.quickActions}>
        <Pressable
          style={({ pressed }) => [
            postFormStyles.quickBtn,
            pressed && postFormStyles.quickBtnPressed,
          ]}
          onPress={() => router.push("/CreatePost?addPhotos=true")}
        >
          <Icons name="image" size={16} color="#34d399" />
          <Text style={postFormStyles.quickBtnText}>Photo</Text>
        </Pressable>

        <View style={postFormStyles.quickDivider} />

        <Pressable
          style={({ pressed }) => [
            postFormStyles.quickBtn,
            pressed && postFormStyles.quickBtnPressed,
          ]}
          onPress={() => router.push("/CreatePost?addTags=true")}
        >
          <Icons name="smile" size={16} color="#a78bfa" />
          <Text style={postFormStyles.quickBtnText}>Topic</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default function Home() {
  const [feed, setFeed] = useState<Array<any>>([]);
  const [showHeader, setShowHeader] = useState<boolean>(true);

  const lastOffset = useRef(0);
  const fadeAnim = useAnimatedValue(-150);

  const dispatch = useDispatch();

  const user = useSelector((state: any) => state.user.user);

  const { userId, isSignedIn, isLoaded, getToken } = useAuth({
    treatPendingAsSignedOut: false,
  });
  const rootState = useRootNavigationState();

  useEffect(() => {
    if (!rootState?.key) return;
    if (!isLoaded) return;

    if (!isSignedIn) {
      requestAnimationFrame(() => {
        router.replace("/sign-in");
      });
    }
  }, [rootState?.key, isLoaded, isSignedIn]);

  useEffect(() => {
    const loadUser = async () => {
      if (!userId) return;
      const user = await getUser(userId);
      dispatch(setUser(user));
    };
    if (userId) loadUser();
  }, [userId]);

  const fetchPosts = async () => {
    const token = await getToken();
    const userFeed = await getPosts(token);
    // sort newest first
    const sortedFeed = userFeed.sort(
      (a: Post, b: Post) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    setFeed(sortedFeed);
  };

  useFocusEffect(
    useCallback(() => {
      fetchPosts();
    }, [user]),
  );

  useEffect(() => {
    const fadeIn = () => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    };
    const fadeOut = () => {
      Animated.timing(fadeAnim, {
        toValue: -150,
        duration: 300,
        useNativeDriver: true,
      }).start();
    };

    if (showHeader) {
      fadeIn();
    } else {
      fadeOut();
    }
  }, [showHeader]);

  const handleDeletePost = (postId: string) => {
    console.log("handle delete ", postId);
    setFeed((prev) => prev.filter((post) => post.id.toString() !== postId));
    feed.forEach((feed) => console.log(feed.id));
  };

  const renderItem = useCallback(
    ({ item }: { item: Post }) => {
      return <PostCard post={item} onDelete={handleDeletePost} />;
    },
    [handleDeletePost],
  );

  const Separator = () => <View style={{ height: 12 }} />;

  const handleScroll = (event: {
    nativeEvent: { contentOffset: { y: number } };
  }) => {
    const currentOffset = event.nativeEvent.contentOffset.y;
    const diff = currentOffset - lastOffset.current;
    lastOffset.current = currentOffset;
    setShowHeader(diff < 0 || currentOffset < 10);
  };

  if (!isLoaded) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4f6ef7" />
        <Text style={styles.loadingText}>Loading your feed…</Text>
      </View>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Show/Hide Header */}
      <Animated.View
        style={{
          transform: [{ translateY: fadeAnim }],
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1,
        }}
      >
        <Header />
      </Animated.View>

      {/* Feet */}
      <Animated.FlatList
        onScroll={handleScroll}
        scrollEventThrottle={0}
        data={feed}
        contentContainerStyle={styles.feedContent}
        ListHeaderComponentStyle={styles.feedHeader}
        renderItem={renderItem} // get posts
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={Separator}
        // Header(Everything above the feed)
        ListHeaderComponent={<PostForm profileImg={user?.profileImg} />} // create post
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icons name="inbox" size={40} color="#c7cad6" />
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptySubtitle}>
              Follow people to see their posts
            </Text>
          </View>
        } // as stated empy state
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    // backgroundColor: "#191919",
    width: "100%",
    height: "100%",
    backgroundColor: "rgb(28, 21, 59)",
    // paddingTop: Platform.OS === "ios" ? 56 : 0,

    gap: 4,
  },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  feedContent: {
    paddingBottom: 32,
    gap: 0,
  },
  feedHeader: {
    marginTop: 20,
    paddingTop: 120,
    paddingBottom: 12,
    paddingHorizontal: 12,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f2f8",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: "#9ba3b8",
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#3a3f52",
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#9ba3b8",
  },
});

const postFormStyles = StyleSheet.create({
  card: {
    backgroundColor: "#040404",
    borderRadius: 16,
    shadowColor: "#ffffff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  avatarWrapper: {
    shadowColor: "#4f6ef7",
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
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: "#303030",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#e8eaf2",
  },
  inputPressed: {
    backgroundColor: "#201938",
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
    backgroundColor: "#201938",
  },
  quickBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6b7280",
  },
  quickDivider: {
    width: 1,
    height: 16,
    backgroundColor: "#272c36",
  },
});
