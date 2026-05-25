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
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { PatchUserRequest } from "../lib/user";
import Header from "../components/Header";
import { useRef, useState, useEffect, useCallback } from "react";
import { Feather as Icons } from "@expo/vector-icons";
import PostCard from "../components/PostCard";
import { patchUser } from "../lib/user";
import { uploadImage } from "../util/storage";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "@clerk/clerk-expo";
import { router } from "expo-router";
import { getPostsByAuthor } from "../lib/post";
import UserAvatar from "../components/UserAvatar";
import Post from "../types/post";

export default function UserProfile() {
  const user = useSelector((state: any) => state.user.user);
  const dispatch = useDispatch();
  const { userId, getToken } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [draftFirstName, setDraftFirstName] = useState<any>();
  const [draftLastName, setDraftLastName] = useState<any>();
  const [draftBio, setDraftBio] = useState<any>();
  const [feed, setFeed] = useState<Array<any>>([]);
  const [showHeader, setShowHeader] = useState<boolean>(true);

  const lastOffset = useRef(0);
  const fadeAnim = useAnimatedValue(-150);

  (useEffect(() => {
    const fetchPosts = async () => {
      const token = await getToken();
      const userFeed = await getPostsByAuthor(user?.id, token);
      // sort newest first
      const sortedFeed = userFeed.sort(
        (a: Post, b: Post) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      setFeed(sortedFeed);
    };

    fetchPosts();
  }, [user, feed]),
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
    }, [showHeader]));

  const handleScroll = (event: {
    nativeEvent: { contentOffset: { y: number } };
  }) => {
    const currentOffset = event.nativeEvent.contentOffset.y;
    const diff = currentOffset - lastOffset.current;
    lastOffset.current = currentOffset;
    setShowHeader(diff < 0 || currentOffset < 10);
  };

  const saveProfile = async () => {
    if (!userId || !user) return;

    const patch: PatchUserRequest = {};

    if (draftFirstName !== user.fName) {
      patch.fName = draftFirstName;
      setDraftFirstName(null);
    }

    if (draftLastName !== user.lName) {
      patch.lName = draftLastName;
      setDraftLastName(null);
    }

    if (draftBio !== user.lName) {
      patch.bio = draftBio;
      setDraftBio(null);
    }

    if (!patch.fName && !patch.fName && !patch.bio) return;

    await patchUser(patch, userId, dispatch);
  };

  const updateBanner = async (bannerUri: string) => {
    if (!userId) return;

    const uploaded = await uploadImage({
      imageUri: bannerUri,
      bucket: "pancit-canton-sns",
      path: `user/${userId}/banner.jpg`,
    });

    const bannerUrl = uploaded ?? undefined;

    if (!bannerUrl) return;

    await patchUser({ bannerImg: bannerUrl }, userId, dispatch);
  };

  const updateProfilePicture = async (profilePictureUri: string) => {
    if (!userId) return;

    const uploaded = await uploadImage({
      imageUri: profilePictureUri,
      bucket: "pancit-canton-sns",
      path: `user/${userId}/profilepicture.jpg`,
    });

    const profilePictureUrl = uploaded ?? undefined;

    if (!profilePictureUrl) return;

    await patchUser({ profileImg: profilePictureUrl }, userId, dispatch);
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

  const pickProfileImage = async () => {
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
    await updateProfilePicture(image.uri);
  };

  const handleDeletePost = (postId: string) => {
    setFeed((prev) => prev.filter((p) => p.id !== postId));
  };

  return (
    <View style={styles.container}>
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
      <Animated.FlatList
        onScroll={handleScroll}
        scrollEventThrottle={0}
        data={feed}
        renderItem={({ item }) => (
          <PostCard key={item.id} post={item} onDelete={handleDeletePost} />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ gap: 20 }}
        ListHeaderComponentStyle={{ paddingTop: 128 }}
        ListHeaderComponent={
          <View style={styles.profileHeader}>
            <View style={styles.coverWrap}>
              <Image
                style={styles.cover}
                source={
                  user?.bannerImg
                    ? { uri: user.bannerImg }
                    : require("../../assets/img/banner.png")
                }
                contentFit="cover"
                transition={250}
              />
              <Pressable
                style={styles.coverEditBtn}
                accessibilityRole="button"
                onPress={pickBannerImage}
              >
                <Icons name="camera" size={16} color="#ffffff" />
                <Text style={styles.coverEditText}>Edit cover</Text>
              </Pressable>
            </View>

            <View style={styles.profileTop}>
              <View style={styles.avatarRow}>
                <Pressable style={styles.avatarRing} onPress={pickProfileImage}>
                  <Image
                    style={styles.avatar}
                    source={
                      user?.profileImg
                        ? { uri: user.profileImg }
                        : require("../../assets/img/user-default.jpg")
                    }
                    contentFit="cover"
                    transition={250}
                  />
                </Pressable>
                <Pressable
                  style={styles.avatarCamBtn}
                  accessibilityRole="button"
                >
                  <Icons name="camera" size={16} color="#111827" />
                </Pressable>
              </View>
              <View style={styles.nameBlock}>
                <Text style={styles.name}>
                  {(user.fName || user.lName
                    ? `${user.fName} ${user.lName}`.trim()
                    : (user?.userName ?? "Your Name")) || "Your Name"}
                </Text>
                <Text style={styles.username}>
                  {user?.userName ? `@${user.userName}` : "@username"}
                </Text>
                <Text style={styles.email}>
                  {user?.email?.toLowerCase() ?? ""}
                </Text>
                <View style={styles.bioBlock}>
                  <Text style={styles.bio}>
                    {user.bio ? user.bio : "Im just me."}
                  </Text>
                </View>
                {isEditing ? (
                  <View style={styles.editBlock}>
                    <View style={styles.nameInputsRow}>
                      <TextInput
                        value={draftFirstName}
                        onChangeText={setDraftFirstName}
                        placeholder="First name"
                        placeholderTextColor="#9ca3af"
                        style={[styles.input, styles.halfInput]}
                      > 
                       {(user.fName
                        ? `${user.fName}`.trim()
                        : (user?.userName ?? "Your Name")) || "Your Name"}
                      </TextInput>
                      <TextInput
                        value={draftLastName}
                        onChangeText={setDraftLastName}
                        placeholder="Last name"
                        placeholderTextColor="#9ca3af"
                        style={[styles.input, styles.halfInput]}
                      >
                        {( user.lName
                        ? `${user.lName}`.trim()
                        : (user?.userName ?? "Your Name")) || "Your Name"}
                      </TextInput>
                    </View>
                    <TextInput
                      value={draftBio}
                      onChangeText={setDraftBio}
                      placeholder="Add a bio (e.g. Student · Mobile Development)"
                      placeholderTextColor="#9ca3af"
                      style={styles.input}
                    >
                      {(user.bio? user.bio: null)}
                    </TextInput>
                    <View style={styles.editActions}>
                      <Pressable
                        style={[styles.smallBtn, styles.secondaryBtn]}
                        onPress={() => {
                          setIsEditing(false);
                          saveProfile();
                        }}
                      >
                        <Text
                          style={[styles.smallBtnText, styles.secondaryText]}
                        >
                          Done
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : draftBio ? (
                  <Text style={styles.bio}>{draftBio}</Text>
                ) : null}
              </View>
              <View style={styles.actionRow}>
                <Pressable
                  style={[styles.actionBtn, styles.primaryBtn]}
                  onPress={() => setIsEditing(true)}
                >
                  <Icons name="edit-2" size={16} color="#fff" />
                  <Text style={[styles.actionText, styles.primaryText]}>
                    Edit profile
                  </Text>
                </Pressable>
                <Pressable style={[styles.iconBtn, styles.secondaryBtn]}>
                  <Icons name="more-horizontal" size={18} color="#000000" />
                </Pressable>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Posts</Text>
              </View>

              <View style={styles.postComposer}>
                <UserAvatar width={32} height={32} />
                <Pressable
                  style={styles.composerInput}
                  onPress={() => router.push("/CreatePost")}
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
    // backgroundColor: "#eef0f3",
    backgroundColor: "#131313",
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
    backgroundColor: "#000000",
    paddingHorizontal: 12,
    paddingBottom: 12,
    marginBottom: 6,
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
    marginHorizontal: 12,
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
    backgroundColor: "#dadada",
    marginHorizontal: 16,
    margin: 24,
  },
});
