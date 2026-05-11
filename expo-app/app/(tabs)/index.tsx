import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Pressable,
  Animated,
} from "react-native";
import { Image } from "expo-image";
import PostCard from "../components/PostCard";
import { router, Redirect } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@clerk/clerk-expo";
import Header from "../components/Header";
import { getUser } from "../lib/user";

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
  const { userId } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);
  const { isSignedIn, isLoaded } = useAuth({ treatPendingAsSignedOut: false });

  const lastOffset = useRef(0);
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;

      const user = await getUser(userId);
      setUserProfile(user);
    };

    fetchUser();
  }, [userId]);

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
  const toggleMenu = () => {
    setShowMenu(true);
  };

  if (!isLoaded) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!isSignedIn) {
    return <Redirect href="/sign-in" />;
  }

  return (
    <>
      <Animated.View
        style={{
          transform: [{ translateY }],
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
        }}
      >
        <Header />
      </Animated.View>
      <View style={styles.container}>
        <Animated.ScrollView
          style={{ paddingTop: 64 }}
          onScroll={handleScroll}
          scrollEventThrottle={200}
        >
          {showMenu ? (
            <View
              style={{
                flex: 1,
                backgroundColor: "#284387",
                zIndex: 2,
              }}
            >
              <Text>Menu</Text>
            </View>
          ) : (
            <>
              <View style={bannerStyles.mainBannerContainer}>
                <Image
                  style={bannerStyles.mainBanner}
                  source={
                    userProfile?.bannerImg
                      ? { uri: userProfile?.bannerImg }
                      : "../../assets/img/banner.png"
                  }
                  placeholder={"banner"}
                  contentFit="cover"
                  transition={1000}
                ></Image>
              </View>
              <View style={styles.mainSection}>
                <PostForm profileImg={userProfile?.profileImg} />
                <View style={styles.feedContainer}>
                  {Array.from({ length: 10 }, (_, i) => (
                    <PostCard
                      key={i}
                      post={{
                        id: 1,
                        userId: "1",
                        title: "Hello World",
                        subject: "General",
                        author: "John Doe",
                        timestamp: new Date(),
                        content:
                          "Fsdadskk ajwadsaj gawasda aodaojjajsjg adad ariaaadass dads",
                        tags: ["general"],
                        status: "published",
                      }}
                    />
                  ))}
                </View>
              </View>
            </>
          )}
        </Animated.ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "scroll",
    backgroundColor: "#fff",
  },
  mainSection: {
    flex: 1,
    backgroundColor: "#ebebeb",
    borderTopWidth: 24,
    borderColor: "#4a7ad9",
  },
  page: {
    justifyContent: "center",
    alignItems: "center",
  },
  feedContainer: {
    flex: 1,
    backgroundColor: "#ebebeb",
    flexDirection: "column",
    paddingVertical: 14,
    gap: 12,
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
