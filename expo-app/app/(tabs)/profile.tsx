import { Image } from "expo-image";
import { Animated, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "@clerk/clerk-expo";
import { getUser } from "../lib/user";
import Header from "../components/Header";
import { useRef, useState, useEffect } from "react";

export default function UserProfile() {
  const { userId } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [showMenu, setShowMenu] = useState<boolean>(false);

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
    console.log("Show Menu");
    setShowMenu(true);
    console.log(showMenu);
  };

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
        <Header toggleMenu={toggleMenu} />
      </Animated.View>
      <Animated.ScrollView
        style={{ paddingTop: 64 }}
        onScroll={handleScroll}
        scrollEventThrottle={200}
      >
        <View style={styles.container}>
          <Text style={styles.heading}>User Profile</Text>
          <View>
            <Text>{userProfile?.userName}</Text>
          </View>
          <View>
            <Text>
              {userProfile?.fName ? userProfile?.fName : "First Name"}{" "}
              {userProfile?.lName ? userProfile?.lName : "Last Name"}
            </Text>
          </View>
        </View>
      </Animated.ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "scroll",
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 20,
  },
});
