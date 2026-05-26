import { Image } from "expo-image";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
  useAnimatedValue,
  Keyboard,
} from "react-native";
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from "react-native-popup-menu";
import { useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState, useEffect, useCallback } from "react";
import { Feather as Icons } from "@expo/vector-icons";
import PostCard from "./components/PostCard";
import { useAuth } from "@clerk/clerk-expo";
import { router } from "expo-router";
import {
  deleteGroup,
  getGroup,
  getGroupPosts,
  patchGroup,
  PatchGroupRequest,
} from "./lib/group";
import Post from "./types/post";
import Group from "./types/group";
import { uploadImage } from "./util/storage";
import { followGroup } from "./lib/group";
import { useSelector } from "react-redux";

export default function GroupDetails() {
  const [group, setGroup] = useState<Group>();
  const [followed, setFollowed] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [memberCount, setMemberCount] = useState<number>(0);
  const [isEditing, setIsEditing] = useState(false);
  const { getToken } = useAuth();
  const [feed, setFeed] = useState<Array<any>>([]);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [draftGroupName, setDraftGroupName] = useState<any>();
  const [draftDescription, setDraftDescription] = useState<any>();

  const user = useSelector((state: any) => state.user.user);

  const { data } = useLocalSearchParams();

  useEffect(() => {
    if (!group) return;
    setIsAdmin(group?.isAdmin);
    setFollowed(group?.isFollowed);
    setMemberCount(group.populationCount);
  }, [group, user?.id]);

  useEffect(() => {
    const fetchGroup = async () => {
      if (typeof data === "string") {
        const token = await getToken();
        const group = await getGroup(data, token);
        setGroup(group);
      }
    };
    fetchGroup();
  }, [data]);

  useEffect(() => {
    const fetchPosts = async () => {
      if (!group) return;
      const token = await getToken();
      const groupFeed = await getGroupPosts(group.id.toString(), token);
      // sort newest first
      const sortedFeed = groupFeed.sort(
        (a: Post, b: Post) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      setFeed(sortedFeed);
    };
    fetchPosts();
  }, [group, feed]);

  const saveDetails = async () => {
    if (!group?.id) return;

    const token = await getToken();

    const patch: PatchGroupRequest = {};

    if (draftGroupName !== user.fName) {
      patch.groupName = draftGroupName;
      setDraftGroupName(null);
    }

    if (draftDescription !== user.lName) {
      patch.description = draftDescription;
      setDraftDescription(null);
    }

    if (!patch.groupName && !patch.description) return;

    await patchGroup(patch, group?.id, token);
  };

  const updateBanner = async (bannerUri: string) => {
    if (!group?.id) return;
    const token = await getToken();
    const uploaded = await uploadImage({
      imageUri: bannerUri,
      bucket: "pancit-canton-sns",
      path: `group/${group.groupName}/banner.jpg`,
    });

    const bannerUrl = uploaded ?? undefined;

    if (!bannerUrl) return;

    await patchGroup({ bannerImg: bannerUrl }, group.id, token);
  };

  const updateGroupImage = async (groupImageUri: string) => {
    if (!group?.id) return;
    const token = await getToken();
    const uploaded = await uploadImage({
      imageUri: groupImageUri,
      bucket: "pancit-canton-sns",
      path: `group/${group?.groupName}/groupImage.jpg`,
    });

    const groupImgURL = uploaded ?? undefined;

    if (!groupImgURL) return;

    await patchGroup({ groupImg: groupImgURL }, group?.id, token);
  };

  const pickBannerImage = async () => {
    // No permissions request is necessary for launching the image library.
    // Manually request permissions for videos on iOS when `allowsEditing` is set to `false`
    // and `videoExportPreset` is `'Passthrough'` (the default), ideally before launching the picker
    // so the app users aren't surprised by a system dialog after picking a video.
    // See "Invoke permissions for videos" sub section for more details.
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission required",
        "Permission to access the media library is required.",
      );
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (result.canceled) return;
    const image = result.assets[0];
    await updateBanner(image.uri);
  };

  const pickGroupImage = async () => {
    // No permissions request is necessary for launching the image library.
    // Manually request permissions for videos on iOS when `allowsEditing` is set to `false`
    // and `videoExportPreset` is `'Passthrough'` (the default), ideally before launching the picker
    // so the app users aren't surprised by a system dialog after picking a video.
    // See "Invoke permissions for videos" sub section for more details.
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission required",
        "Permission to access the media library is required.",
      );
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (result.canceled) return;
    const image = result.assets[0];
    await updateGroupImage(image.uri);
  };

  const handleDeletePost = (postId: string) => {
    setFeed((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleFollow = async () => {
    const nextFollowed = !followed;

    setFollowed(nextFollowed);
    setMemberCount((c) => (nextFollowed ? c + 1 : c - 1));

    try {
      if (!group) {
        throw Error("No group found");
      }
      const token = await getToken();

      await followGroup({ role: "member" }, token, group.id);
    } catch (err) {
      setFollowed(!nextFollowed);
      setMemberCount((c) => (nextFollowed ? c - 1 : c + 1));

      console.log("LIKE ERROR:", err);
    }
  };

  const handleDelete = async () => {
    if (!group) return;
    const token = await getToken();
    await deleteGroup(group.id, token);
    router.back();
  };

  useEffect(() => {
    const hideSub = Keyboard.addListener("keyboardDidShow", () => [
      setKeyboardVisible(true),
      console.log("true"),
    ]);
    const showSub = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Animated.FlatList
        scrollEventThrottle={0}
        data={feed}
        renderItem={({ item }) => (
          <PostCard key={item.id} post={item} onDelete={handleDeletePost} />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ gap: 20 }}
        ListHeaderComponent={
          <View style={styles.profileHeader}>
            <View style={styles.coverWrap}>
              <Pressable onPress={() => router.back()} style={styles.back}>
                <Icons name="x" size={30} color={"white"}></Icons>
              </Pressable>
              <Image
                style={styles.cover}
                source={
                  group?.bannerImg
                    ? { uri: group.bannerImg }
                    : require("./../assets/img/banner.png")
                }
                contentFit="cover"
                transition={250}
              />
              {isEditing ? (
                <Pressable
                  style={styles.coverEditBtn}
                  accessibilityRole="button"
                  onPress={pickBannerImage}
                >
                  <Icons name="camera" size={16} color="#ffffff" />
                  <Text style={styles.coverEditText}>Edit cover</Text>
                </Pressable>
              ) : null}
            </View>
            <View style={[styles.profileTop]}>
              <View style={styles.avatarRow}>
                <View style={styles.avatarRing}>
                  <Image
                    style={styles.avatar}
                    source={
                      group?.groupImg
                        ? { uri: group.groupImg }
                        : require("./../assets/img/image.jpg")
                    }
                    contentFit="cover"
                    transition={250}
                  />
                </View>
                {isEditing ? (
                  <Pressable
                    style={styles.avatarCamBtn}
                    accessibilityRole="button"
                    onPress={pickGroupImage}
                  >
                    <Icons name="camera" size={16} color="#111827" />
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.detailBlock}>
                <View style={styles.nameBlock}>
                  <Text style={styles.groupName}>
                    {group?.groupName ? `${group.groupName}` : "@groupname"}
                  </Text>
                  <Text style={styles.memberCount}>{memberCount} Joined</Text>
                </View>
                <View style={styles.descriptionBlock}>
                  <Text style={styles.description}>
                    {group?.description ? group?.description : "A group."}
                  </Text>
                </View>
              </View>
              {isEditing ? (
                <View style={[styles.editBlock]}>
                  <View style={styles.nameInputsRow}>
                    <TextInput
                      value={draftGroupName}
                      onChangeText={(text) => setDraftGroupName(text)}
                      placeholder="Group name"
                      placeholderTextColor="#9ca3af"
                      style={[styles.input, styles.halfInput]}
                    />
                  </View>
                  <TextInput
                    value={draftDescription}
                    onChangeText={(text) => setDraftDescription(text)}
                    placeholder="Add a description"
                    placeholderTextColor="#9ca3af"
                    style={styles.input}
                  />
                  <View style={styles.editActions}>
                    <Pressable
                      style={[styles.smallBtn, styles.secondaryBtn]}
                      onPress={() => {
                        setIsEditing(false);
                        saveDetails();
                      }}
                    >
                      <Text style={[styles.smallBtnText, styles.secondaryText]}>
                        Done
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : draftDescription ? (
                <Text style={styles.description}>{draftDescription}</Text>
              ) : null}
              <View style={styles.actionRow}>
                {isAdmin ? (
                  <>
                    <Pressable
                      style={[styles.actionBtn, styles.primaryBtn]}
                      onPress={() => setIsEditing(true)}
                    >
                      <Icons name="edit-2" size={16} color="#fff" />
                      <Text style={[styles.actionText, styles.primaryText]}>
                        Edit group
                      </Text>
                    </Pressable>
                    <Menu>
                      <MenuTrigger
                        style={[styles.iconBtn, styles.secondaryBtn]}
                      >
                        <Icons
                          name="more-horizontal"
                          size={18}
                          color="#000000"
                        />
                      </MenuTrigger>

                      <MenuOptions optionsContainerStyle={styles.menuContainer}>
                        <View style={styles.divider}></View>
                        <MenuOption
                          style={styles.menuOption}
                          onSelect={() => {
                            alert("Disbanded Group");
                            handleDelete();
                          }}
                        >
                          <Text style={{ color: "#fff" }}>Disband Group</Text>
                        </MenuOption>
                      </MenuOptions>
                    </Menu>
                  </>
                ) : (
                  <Pressable
                    style={[styles.actionBtn, styles.primaryBtn]}
                    onPress={handleFollow}
                  >
                    <Text style={[styles.actionText, styles.primaryText]}>
                      {followed ? "Unfollow" : "Follow"}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>

            <View style={[styles.card, { margin: 12 }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Posts</Text>
              </View>
              <View style={styles.postComposer}>
                <Pressable
                  style={styles.composerInput}
                  onPress={() => router.push(`CreatePost?groupId=${group?.id}`)}
                >
                  <Text style={styles.composerText}>Write something…</Text>
                </Pressable>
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
    aspectRatio: "4/3",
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
    backgroundColor: "rgba(66, 52, 75, 0.55)",
  },
  coverEditText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 12,
  },
  profileTop: {
    backgroundColor: "#0e0e15",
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
    backgroundColor: "#2c2c2c",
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
  avatarCamBtn: {
    position: "absolute",
    left: 86,
    top: 82,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(180, 172, 204, 0.95)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#3f2f4e1f",
  },
  detailBlock: {},
  nameBlock: {
    marginVertical: 8,
    gap: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: "#ffffff",
  },
  descriptionBlock: {
    margin: 8,
    marginBottom: 16,
    gap: 4,
  },
  description: {
    color: "#ffffff",
    fontWeight: "600",
  },
  groupName: {
    fontSize: 22,
    color: "#fff",
  },
  memberCount: {
    color: "#969fb1",
    fontWeight: "600",
  },
  email: {
    color: "#9ca5b8",
    fontWeight: "600",
  },
  subtle: {
    color: "#9da8bf",
  },
  error: {
    color: "#b91c1c",
    fontWeight: "600",
  },
  actionRow: {
    marginTop: 12,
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
    backgroundColor: "#380cbd",
  },
  primaryBtn: {
    backgroundColor: "#380cbd",
  },
  secondaryBtn: {
    backgroundColor: "#9384c2",
  },
  actionText: {
    fontWeight: "700",
    fontSize: 13,
  },
  primaryText: {
    color: "#fff",
  },
  secondaryText: {
    color: "#111827",
  },
  card: {
    backgroundColor: "#000000",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#ffffff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    // shadowRadius: 8,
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
    color: "#ffffff",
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
    backgroundColor: "#303030",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#ffffff",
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
    backgroundColor: "#303030",
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  composerText: {
    color: "#cdcdcd",
    fontWeight: "600",
  },
  footerDivider: {
    height: 1,
    backgroundColor: "#505050",
    marginHorizontal: 16,
    margin: 24,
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
  menuContainer: {
    borderRadius: 15,
    backgroundColor: "#202020",
    borderColor: "#474747",
    borderWidth: 1,
  },
  menuOption: {
    padding: 12,
    color: "#fff",
  },
  divider: {
    height: 1,
    backgroundColor: "#4b4b4b",
    marginHorizontal: 16,
  },
});
