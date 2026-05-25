import {
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  FlatList,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import Icons from "@expo/vector-icons/Feather";
import { useState, useEffect, useCallback } from "react";
import Header from "../components/Header";
import { useAuth } from "@clerk/clerk-expo";
import { useSelector } from "react-redux";
import {
  acceptFriendRequest,
  getUserFriendRequests,
  getUsersFriends,
  deleteFriend,
} from "../lib/friend";
import Friend from "../types/friend";

export default function Friends() {
  const { getToken } = useAuth();
  const [friendFeed, setFriendFeed] = useState<Array<any>>([]);
  const [requestFeed, setRequestFeed] = useState<Array<any>>([]);
  const [option, setOption] = useState<string>("friend");

  const user = useSelector((state: any) => state.user.user);

  const fetchUsersFriends = async () => {
    const token = await getToken();
    const usersFriends = await getUsersFriends(token);
    setFriendFeed(usersFriends);
  };
  const fetchUserRequest = async () => {
    const token = await getToken();
    const userRequest = await getUserFriendRequests(token);
    setRequestFeed(userRequest);
  };

  const displayedFeed =
    option === "friend"
      ? friendFeed
      : option === "request"
        ? requestFeed
        : null;

  useEffect(() => {
    const load = async () => {
      if (option === "friend" && friendFeed.length === 0) {
        await fetchUsersFriends();
      }

      if (option === "request" && requestFeed.length === 0) {
        await fetchUserRequest();
      }
    };

    load();
  }, [option]);

  useEffect(() => {
    fetchUsersFriends();
  }, []);

  useEffect(() => {
    console.log("feed: ", displayedFeed);
  }, [displayedFeed]);

  const handleAcceptRequest = async (id: number, receiverId: string) => {
    const token = await getToken();
    await acceptFriendRequest({ receiverId, status: "ACCEPTED" }, id, token);
    fetchUserRequest();
  };

  const handleUnfriend = async (id: number) => {
    const token = await getToken();
    await deleteFriend(id, token);
    setFriendFeed((prev) => prev.filter((friend) => friend.id !== id));
  };

  const renderItem = useCallback(({ item }: { item: Friend }) => {
    return (
      <Pressable
        style={styles.card}
        onPress={() => {
          if (item) router.push(`/UserDetails?data=${item.otherUser.id}`);
        }}
      >
        <View style={styles.header}>
          <View style={styles.friendDetails}>
            <View style={styles.groupPictureContainer}>
              <Image
                style={styles.groupPicture}
                source={item?.otherUser?.profileImg}
                placeholder={"image"}
                contentFit="cover"
                transition={1000}
              />
            </View>
            <View style={{ gap: 12 }}>
              <Text style={styles.groupName}>{item?.otherUser?.userName}</Text>
            </View>
          </View>
          {item.status === "ACCEPTED" ? (
            <Pressable
              style={({ pressed: p }) => [styles.btn, p && styles.active]}
              onPress={() => {
                handleUnfriend(item.id);
              }}
            >
              <Text style={{ color: "#fff" }}>
                {item.status === "ACCEPTED" ? "Unfriend" : "Friend"}
              </Text>
            </Pressable>
          ) : null}
          {item.status === "PENDING" ? (
            <Pressable
              style={({ pressed: p }) => [styles.btn, p && styles.active]}
              onPress={() => {
                handleAcceptRequest(item.id, item.otherUser.id);
              }}
            >
              <Text style={{ color: "#fff" }}>
                {item.status === "PENDING" ? "Accept" : null}
              </Text>
            </Pressable>
          ) : null}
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
          <Text style={styles.headingText}>Friends</Text>
          <View style={styles.nav}>
            <Pressable
              onPress={() => {
                setOption("friend");
              }}
              style={option === "friend" ? styles.active : styles.btn}
            >
              <Text style={styles.white}>Friends</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setOption("request");
              }}
              style={option === "request" ? styles.active : styles.btn}
            >
              <Text style={styles.white}>Friend Request</Text>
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
  friendDetails: { flexDirection: "row", alignItems: "center", gap: 12 },
  feedContent: {
    paddingVertical: 20,
    gap: 0,
  },
  followerCount: {
    fontSize: 12,
    color: "#9ba3b8",
  },
});
