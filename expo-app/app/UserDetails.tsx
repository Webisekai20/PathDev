import { Image } from "expo-image";
import { useFocusEffect } from "@react-navigation/native";
import { StyleSheet, Text, View, FlatList, Pressable } from "react-native";
import { useState, useEffect, useCallback } from "react";
import PostCard from "./components/PostCard";
import { router, useLocalSearchParams } from "expo-router";
import { getUser } from "./lib/user";
import { getPostsByAuthor } from "./lib/post";
import { useAuth } from "@clerk/clerk-expo";
import Post from "./types/post";
import { getFriend, sendFriendRequest } from "./lib/friend";
import { Feather as Icons } from "@expo/vector-icons";
import Friends from "./(tabs)/friends";
import Friend from "./types/friend"

export default function UserDetails() {
  const { getToken } = useAuth();
  const [feed, setFeed] = useState<Array<any>>();
  const [member, setMember] = useState<any>();
  const { data } = useLocalSearchParams();
  const [friendship, setFriendShip] = useState<any>();

  useEffect(() => {
    const fetchMember = async () => {
      if (typeof data === "string") {
        const member = await getUser(data);
        setMember(member);
      }
    };

    fetchMember();
  }, [data]);

  useEffect(() => {
    const fetchFriendShip = async () => {
      if (!member?.id) return;

      const token = await getToken();
      const friend = await getFriend(member.id, token);
      setFriendShip(friend);
    };
    // console.log(friendship? friendship: "no friend");
    fetchFriendShip();
  }, [friendship,member]);

  
  useFocusEffect(
    useCallback(() => {
      const fetchPosts = async () => {
        const token = await getToken();
        const memberFeed = await getPostsByAuthor(member?.id, token);
        // sort newest first
        const sortedFeed = memberFeed.sort(
          (a: Post, b: Post) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );

        setFeed(sortedFeed);
      };
      fetchPosts();
    }, [member]),
  );

  const handleSendFriendRequest = async () => {
    if (!member) return;
    const token = await getToken();
    await sendFriendRequest(
      { receiverId: member.id, status: "PENDING" },
      token,
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        scrollEventThrottle={200}
        data={feed}
        renderItem={({ item }) => <PostCard post={item} onDelete={item} />} // just placed items to remove error but idl wai
        contentContainerStyle={{ gap: 20 }}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={
          <View style={styles.profileHeader}>
            <View style={styles.coverWrap}>
              <Pressable onPress={() => router.back()} style={styles.back}>
                <Icons name="x" size={30} color={"white"}></Icons>
              </Pressable>
              <Image
                style={styles.cover}
                source={
                  member?.bannerImg
                    ? { uri: member?.bannerImg }
                    : require("../assets/img/user-default.jpg")
                }
                contentFit="cover"
                transition={250}
              />
            </View>

            <View style={styles.profileTop}>
              <View style={styles.avatarRow}>
                <View style={styles.avatarRing}>
                  <Image
                    style={styles.avatar}
                    source={
                      member?.profileImg
                        ? { uri: member?.profileImg }
                        : require("../assets/img/user-default.jpg")
                    }
                    contentFit="cover"
                    transition={250}
                  />
                </View>
              </View>
              <View style={styles.nameBlock}>
                <Text style={styles.name}>
                  {(member?.fName || member?.lName
                    ? `${member?.fName} ${member?.lName}`.trim()
                    : (member?.memberName ?? "Your Name")) || "Your Name"}
                </Text>
                <Text style={styles.username}>
                  {member?.memberName ? `@${member?.userName}` : "@username"}
                </Text>
                <Text style={styles.email}>
                  {member?.email?.toLowerCase() ?? ""}
                </Text>
                <View style={styles.bioBlock}>
                  <Text style={styles.bio}>
                    {member?.bio ? member?.bio : "Im just me."}
                  </Text>
                </View>
              </View>
              <View style={{ padding: 24 }}>
                {friendship == null ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.primaryBtn,
                      pressed && { backgroundColor: "#1c2a69" },
                    ]}
                    onPress={() => {
                      handleSendFriendRequest();
                    }}
                  >
                    <Text style={[styles.actionText, styles.primaryText]}>
                      Add Friend
                    </Text>
                  </Pressable>
                ) : null}
                {friendship?.status === "PENDING" ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.primaryBtn,
                      pressed && { backgroundColor: "#1c2a69" },
                    ]}
                    onPress={() => {
                      handleSendFriendRequest();
                    }}
                  >
                    <Text style={[styles.actionText, styles.primaryText]}>
                      Cancel Friend Request
                    </Text>
                  </Pressable>
                ) : null}
                {friendship?.status === "ACCEPTED" ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.primaryBtn,
                      pressed && { backgroundColor: "#1c2a69" },
                    ]}
                    onPress={() => {
                      handleSendFriendRequest();
                    }}
                  >
                    <Text style={[styles.actionText, styles.primaryText]}>
                      Unfriend
                    </Text>
                  </Pressable>
                ) : null 
                // friendship == null ? (
                //   <Pressable
                //     style={({ pressed }) => [
                //       styles.actionBtn,
                //       styles.primaryBtn,
                //       pressed && { backgroundColor: "#1c2a69" },
                //     ]}
                //     onPress={() => {
                //       handleSendFriendRequest();
                //     }}
                //   >
                //     <Text style={[styles.actionText, styles.primaryText]}>
                //       Add Friend
                //     </Text>
                //   </Pressable>
                // ) : null
                }
              </View>
            </View>
          </View>
        }
        ListFooterComponent={<View style={styles.footerDivider}></View>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#191919",
    height: 850,
  },
  profileHeader: {
    // marginBottom: 24,
  },
  coverWrap: {
    backgroundColor: "#111827",
  },
  cover: {
    width: "100%",
    aspectRatio: 16 / 9,
    opacity: 0.98,
  },
  coverEditBtn: {
    position: "absolute",
    right: 12,
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  coverEditText: {
    color: "#111827",
    fontWeight: "600",
    fontSize: 12,
  },
  profileTop: {
    backgroundColor: "#000000",
    paddingHorizontal: 12,
    paddingBottom: 12,
    // marginBottom: 12,
  },
  avatarRow: {
    marginTop: -44,
    alignItems: "flex-start",
  },
  avatarRing: {
    width: 120,
    height: 120,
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
  nameBlock: {
    marginTop: 8,
    gap: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: "#ffffff",
  },
  bioBlock: {
    marginTop: 8,
    gap: 4,
  },
  bio: {
    color: "#ffffff",
    fontWeight: "600",
  },
  username: {
    color: "#aeaeae",
    fontWeight: "600",
  },
  email: {
    color: "#aeaeae",
    fontWeight: "600",
  },
  subtle: {
    color: "#aeaeae",
  },
  error: {
    color: "#b91c1c",
    fontWeight: "600",
  },
  actionRow: {
    // marginTop: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
  },
  iconBtn: {
    width: 44,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtn: {
    backgroundColor: "#1877f2",
  },
  secondaryBtn: {
    backgroundColor: "#e5e7eb",
  },
  actionText: {
    fontWeight: "700",
    fontSize: 13,
  },
  primaryText: {
    color: "#fff",
  },
  secondaryText: {
    color: "#ffffff",
  },
  card: {
    backgroundColor: "#000000",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  editBlock: {
    marginTop: 8,
    gap: 10,
  },
  nameInputsRow: {
    flexDirection: "row",
    gap: 10,
  },
  input: {
    backgroundColor: "#f3f4f6",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#111827",
    fontWeight: "600",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  halfInput: {
    flex: 1,
  },
  editActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  smallBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  smallBtnText: {
    fontWeight: "800",
  },
  postComposer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  smallAvatarRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    padding: 2,
    backgroundColor: "#dbeafe",
  },
  smallAvatar: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
  },
  composerInput: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  composerText: {
    color: "#6b7280",
    fontWeight: "600",
  },
  userFeedTitle: {
    marginStart: 24,
    fontSize: 28,
  },
  back: {
    flex: 4,
    position: "absolute",
    zIndex: 10,
    marginLeft: 350,
    marginTop: 20,
    backgroundColor: "rgba(17, 34, 51, 0.73)",
    borderRadius: 12,
  },
  footerDivider: {
    height: 1,
    backgroundColor: "#505050",
    marginHorizontal: 16,
    margin: 24,
  },
});
