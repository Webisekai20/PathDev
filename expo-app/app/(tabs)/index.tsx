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
      <View style={{ flexDirection: "row", gap: 12 }}>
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
            router.push("/CreatePost");
          }}
          style={postFormStyles.actionPost}
        >
          <Text>What's on your mind?</Text>
        </Pressable>
      </View>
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

    if (diff > 2) {
      Animated.timing(translateY, {
        toValue: -150,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }

    if (diff < -2) {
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
          contentContainerStyle={{ gap: 24 }}
          ListHeaderComponentStyle={{ paddingTop: 128 }}
          renderItem={({ item }) => <PostCard post={item} />}
          keyExtractor={(item) => item.id.toString()}
          ListHeaderComponent={
            <>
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
    backgroundColor: "#e7e7e7",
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
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
    padding: 14,
    backgroundColor: "#ffffff",
  },
  actionPost: {
    padding: 12,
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
