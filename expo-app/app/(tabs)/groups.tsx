import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Animated,
  TextInput,
  FlatList,
} from "react-native";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { Feather as Icons } from "@expo/vector-icons";
import { useState, useEffect, useCallback } from "react";
import Header from "../components/Header";
import { useAuth } from "@clerk/clerk-expo";
import { useSelector } from "react-redux";
import { getGroups } from "../lib/group";
import Group from "../types/group";
import { followGroup } from "../lib/group";

export default function Groups() {
  const { getToken } = useAuth();
  const [feed, setFeed] = useState<Array<any>>([]);
  const [showJoined, setShowJoined] = useState<boolean>(true);

  const user = useSelector((state: any) => state.user.user);

  const fetchGroups = async () => {
    const token = await getToken();
    const groupFeed = await getGroups(token);
    setFeed(groupFeed);
  };

  const displayedFeed = showJoined
    ? feed.filter((group) => group.isFollowed)
    : feed.filter((group) => !group.isFollowed);

  // useEffect(() => {
  //   fetchGroups();
  // }, []);

  useEffect(() => {
    fetchGroups();
  }, [user,feed]);

  const handleFollow = async (id: number) => {
    const token = await getToken();
    await followGroup({ role: "member" }, token, id);
    fetchGroups();
  };

  const renderItem = useCallback(({ item }: { item: Group }) => {
    return (
      <Pressable
        style={styles.card}
        onPress={() => router.push(`/GroupDetails?data=${item.id}`)}
      >
        <View style={styles.header}>
          <View style={styles.groupDetails}>
            <View style={styles.groupPictureContainer}>
              <Image
                style={styles.groupPicture}
                source={item.groupImg}
                placeholder={"banner"}
                contentFit="cover"
                transition={1000}
              />
            </View>
            <View style={{ gap: 12 }}>
              <Text style={styles.groupName}>{item.groupName}</Text>
              <Text style={styles.followerCount}>
                Members: {item.populationCount}
              </Text>
            </View>
          </View>
          {item.isAdmin ? null : (
            <Pressable
              style={({ pressed: p }) => [styles.btn, p && styles.active]}
              onPress={() => handleFollow(item.id)}
            >
              <Text style={{ color: "#fff" }}>
                {item.isFollowed ? "Unfollow" : "Follow"}
              </Text>
            </Pressable>
          )}
        </View>
      </Pressable>
    );
  }, []);

  const Separator = () => <View style={{ height: 12 }} />;

  return (
    <View style={styles.background}>
      <Header />
      <View style={styles.container}>
        <View style={styles.heading}>
          <Text style={styles.headingText}>Groups</Text>
          <View style={styles.nav}>
            <Pressable
              onPress={() => {
                setShowJoined(true);
              }}
              style={showJoined === true ? styles.active : styles.btn}
            >
              <Text style={styles.white}>Joined Groups</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setShowJoined(false);
              }}
              style={showJoined === false ? styles.active : styles.btn}
            >
              <Text style={styles.white}>Find Groups</Text>
            </Pressable>
          </View>
          <View
            style={styles.filter}
            // onChange={() => {}} use useEffect
          >
            <Icons
              name="search"
              size={20}
              color="#6d6d6d"
              style={styles.icon}
            />
            <TextInput
              placeholder="Search"
              placeholderTextColor={"white"}
              style={styles.textinput}
            ></TextInput>
            {/* <Pressable style={styles.btn}>
                        <Text>Search</Text>
                    </Pressable> */}
          </View>
        </View>
      </View>
      <View style={styles.mainSection}>
        <View style={styles.feedContainer}>
          <FlatList
            scrollEventThrottle={0}
            data={displayedFeed}
            renderItem={renderItem}
            contentContainerStyle={styles.feedContent}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={Separator}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: "#191919",
  },
  container: {
    backgroundColor: "#141414",
  },
  heading: {
    backgroundColor: "#101010",
    padding: 16,
  },
  headingText: {
    fontSize: 24,
    color: "#fff",
  },
  nav: {
    display: "flex",
    flexDirection: "row",
    marginTop: 8,

    // backgroundColor: "#ffffff",
  },
  btn: {
    backgroundColor: "#382d42",
    alignItems: "center",
    padding: 10,
    paddingHorizontal: 15,
    margin: 5,
    borderRadius: 15,
  },
  mainSection: {
    flex: 1,
    backgroundColor: "#ebebeb",
  },
  feedContainer: {
    flex: 1,
    backgroundColor: "#1b1b1b",
    flexDirection: "column",
    paddingVertical: 1,
    gap: 2,
  },

  textinput: {
    fontSize: 15,
    height: 40,
    width: "67%",
    color: "#ffffff",
    // backgroundColor: '#769264',
  },
  filter: {
    display: "flex",
    flexDirection: "row",
    marginTop: 13,
    width: "98%",
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#949494",
    borderRadius: 20,
    // backgroundColor: "#795959",
  },
  icon: {
    justifyContent: "center",
    alignSelf: "center",
    marginLeft: 8,
  },
  active: {
    backgroundColor: "#9582d2",
    // backgroundColor: "#cbd3ca82",
    alignItems: "center",
    padding: 10,
    paddingHorizontal: 15,
    margin: 5,
    borderRadius: 15,
  },
  white: {
    color: "#fff",
  },
  card: {
    backgroundColor: "#18161a",
    padding: 16,
  },
  groupName: {
    fontWeight: "bold",
    color: "#fff",
  },
  header: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  content: {
    marginBottom: 8,
  },
  groupPicture: {
    width: 48,
    height: 48,
    borderRadius: 50,
    backgroundColor: "#000",
  },
  groupPictureContainer: {
    borderColor: "#9cb6fe",
    borderWidth: 2,
    borderRadius: 50,
  },
  groupDetails: { flexDirection: "row", alignItems: "center", gap: 12 },
  feedContent: {
    paddingVertical: 20,
    gap: 0,
  },
  followerCount: {
    fontSize: 12,
    color: "#9ba3b8",
  },
});
