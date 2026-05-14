import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Pressable,
  Animated,
  FlatList,
} from "react-native";
import { Image } from "expo-image";
import Header from "../components/Header";
import PostCard from "../components/PostCard";
import { router, Redirect } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@clerk/clerk-expo";
import { getUser, getUsers } from "../lib/user";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../store/user";
import { getPosts } from "../lib/post";

const PostForm = ({ profileImg }: { profileImg?: string }) => {
  return (
    <View style={postFormStyles.postForm}>
      <Image
        style={postFormStyles.profilePicture}
        source={
          profileImg
            ? { uri: profileImg }
            : require("../../assets/img/user-default.jpg")
        }
        placeholder={"banner"}
        contentFit="cover"
        transition={1000}
      ></Image>
      <Pressable
        onPress={() => {
          router.push("/createPost");
        }}
        style={postFormStyles.actionPost}
      >
        <Text>What's on your mind?</Text>
      </Pressable>
      <Pressable onPress={() => {}} style={postFormStyles.actionStory}>
        <Text>+</Text>
      </Pressable>
    </View>
  );
};

export default function Home() {
  const { userId, isSignedIn, isLoaded } = useAuth({
    treatPendingAsSignedOut: false,
  });
  const [feed, setFeed] = useState<Array<any>>();

  const lastOffset = useRef(0);
  const translateY = useRef(new Animated.Value(0)).current;

  const dispatch = useDispatch();

  useEffect(() => {
    const loadUser = async () => {
      if (!userId) return;

      const user = await getUser(userId);
      dispatch(setUser(user));
    };

    if (userId) loadUser();
  }, [userId]);

  const user = useSelector((state: any) => state.user.user);

  useEffect(() => {
    const fetchPosts = async () => {
      const userFeed = await getPosts();
      setFeed(userFeed);
    };

    fetchPosts();
  }, []);

  const handleScroll = (event: {
    nativeEvent: { contentOffset: { y: number } };
  }) => {
    const currentOffset = event.nativeEvent.contentOffset.y;

    const diff = currentOffset - lastOffset.current;

    if (diff > 5) {
      Animated.timing(translateY, {
        toValue: -120,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }

    if (diff < -5) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }

    lastOffset.current = currentOffset;
  };

  if (!isLoaded) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (!isSignedIn) {
    router.replace("/(auth)");
  }

  return (
    <>
      <View style={styles.container}>
        <Animated.View
          style={{
            transform: [{ translateY }],
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1,
          }}
        >
          <Header />
        </Animated.View>
        <Animated.FlatList
          onScroll={handleScroll}
          scrollEventThrottle={200}
          data={feed}
          renderItem={({ item }) => <PostCard post={item} />}
          keyExtractor={(item) => item.id.toString()}
          ListHeaderComponent={
            <>
              <View style={bannerStyles.mainBannerContainer}>
                <Image
                  style={bannerStyles.mainBanner}
                  source={
                    user?.bannerImg
                      ? { uri: user?.bannerImg }
                      : "../../assets/img/banner.png"
                  }
                  placeholder={"banner"}
                  contentFit="cover"
                  transition={1000}
                ></Image>
              </View>
              <PostForm profileImg={user?.profileImg} />
            </>
          }
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "scroll",
    backgroundColor: "#fff",
  },
  focused: {
    backgroundColor: "#0000001a",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 40,
  },
});
const postFormStyles = StyleSheet.create({
  postForm: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: "#ffffff",
  },
  actionPost: {
    flex: 4,
    justifyContent: "center",
    padding: 12,
    height: "100%",
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 50,
  },
  actionStory: {
    display: "flex",
    height: 32,
    width: 32,
    justifyContent: "center",
    alignItems: "center",
    padding: 5,
    borderWidth: 1,
    borderColor: "#000",
  },
  profilePicture: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#000",
  },
});

const bannerStyles = StyleSheet.create({
  mainBannerContainer: {
    backgroundColor: "#0000004d",
  },
  mainBanner: {
    width: "100%",
    aspectRatio: "4/3",
  },
});
