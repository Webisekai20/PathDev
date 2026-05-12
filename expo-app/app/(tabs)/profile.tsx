import { Image } from "expo-image";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@clerk/clerk-expo";
import { getUser, PatchUserRequest } from "../lib/user";
import Header from "../components/Header";
import { useRef, useState, useEffect } from "react";
import Icons from "@expo/vector-icons/Feather";
import PostCard from "../components/PostCard";
import { patchUser } from "../lib/user";
import { uploadImage } from "../util/storage";

export default function UserProfile() {
  const { userId } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draftFirstName, setDraftFirstName] = useState("");
  const [draftLastName, setDraftLastName] = useState("");
  const [draftBio, setDraftBio] = useState("");
  const [showMenu, setShowMenu] = useState<boolean>(false);

  const lastOffset = useRef(0);
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;
      setLoadingProfile(true);
      setProfileError(null);

      try {
        const user = await getUser(userId);
        setUserProfile(user);

        setDraftFirstName(user?.fName ?? "");
        setDraftLastName(user?.lName ?? "");
      } catch (e) {
        setProfileError(
          e instanceof Error ? e.message : "Failed to load user.",
        );
      } finally {
        setLoadingProfile(false);
      }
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

  const saveProfile = async () => {
    if (!userId || !userProfile) return;

    const patch: PatchUserRequest = {};

    if (draftFirstName !== userProfile.fName) {
      patch.fName = draftFirstName;
    }

    if (draftLastName !== userProfile.lName) {
      patch.lName = draftLastName;
    }

    if (Object.keys(patch).length === 0) return;

    let updated = await patchUser(patch, userId);
    setUserProfile(updated);
  };

  const updateBanner = async (bannerUri: string) => {
    if (!userId) return;

    const uploaded = await uploadImage({
      imageUri: bannerUri,
      bucket: "pancit-canton-sns",
      path: `user/${userId}/banner-${Date.now()}.jpg`,
    });

    const bannerUrl = uploaded ?? undefined;

    if (!bannerUrl) return;

    let updated = await patchUser({ bannerImg: bannerUrl }, userId);
    setUserProfile(updated);
  };

  const updateProfilePicture = async (profilePictureUri: string) => {
    if (!userId) return;

    const uploaded = await uploadImage({
      imageUri: profilePictureUri,
      bucket: "pancit-canton-sns",
      path: `user/${userId}/profilepicture-${Date.now()}.jpg`,
    });

    const profilePictureUrl = uploaded ?? undefined;

    if (!profilePictureUrl) return;

    let updated = await patchUser({ profileImg: profilePictureUrl }, userId);
    setUserProfile(updated);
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
      aspect: [4, 3],
      quality: 1,
    });

    if (result.canceled) return;
    const image = result.assets[0];
    await updateProfilePicture(image.uri);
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
        <Header />
      </Animated.View>
      <Animated.ScrollView
        style={{ paddingTop: 64 }}
        onScroll={handleScroll}
        scrollEventThrottle={200}
      >
        <View style={styles.screen}>
          <View style={styles.coverWrap}>
            <Image
              style={styles.cover}
              source={
                userProfile?.bannerImg
                  ? { uri: userProfile.bannerImg }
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
              <Icons name="camera" size={16} color="#111827" />
              <Text style={styles.coverEditText}>Edit cover</Text>
            </Pressable>
          </View>

          <View style={styles.profileTop}>
            <View style={styles.avatarRow}>
              <Pressable style={styles.avatarRing} onPress={pickProfileImage}>
                <Image
                  style={styles.avatar}
                  source={
                    userProfile?.profileImg
                      ? { uri: userProfile.profileImg }
                      : require("../../assets/img/image.png")
                  }
                  contentFit="cover"
                  transition={250}
                />
              </Pressable>
              <Pressable style={styles.avatarCamBtn} accessibilityRole="button">
                <Icons name="camera" size={16} color="#111827" />
              </Pressable>
            </View>

            <View style={styles.nameBlock}>
              <Text style={styles.name}>
                {(draftFirstName || draftLastName
                  ? `${draftFirstName} ${draftLastName}`.trim()
                  : (userProfile?.userName ?? "Your Name")) || "Your Name"}
              </Text>
              <Text style={styles.username}>
                {userProfile?.userName
                  ? `@${userProfile.userName}`
                  : "@username"}
              </Text>

              <Text style={styles.email}>
                {userProfile?.email.toLowerCase() ?? ""}
              </Text>

              {loadingProfile ? (
                <Text style={styles.subtle}>Loading profile…</Text>
              ) : null}
              {profileError ? (
                <Text style={styles.error}>{profileError}</Text>
              ) : null}

              {!loadingProfile && !profileError ? (
                <>
                  {isEditing ? (
                    <View style={styles.editBlock}>
                      <TextInput
                        value={draftBio}
                        onChangeText={setDraftBio}
                        placeholder="Add a bio (e.g. Student · Mobile Development)"
                        placeholderTextColor="#9ca3af"
                        style={styles.input}
                      />
                      <View style={styles.nameInputsRow}>
                        <TextInput
                          value={draftFirstName}
                          onChangeText={setDraftFirstName}
                          placeholder="First name"
                          placeholderTextColor="#9ca3af"
                          style={[styles.input, styles.halfInput]}
                        />
                        <TextInput
                          value={draftLastName}
                          onChangeText={setDraftLastName}
                          placeholder="Last name"
                          placeholderTextColor="#9ca3af"
                          style={[styles.input, styles.halfInput]}
                        />
                      </View>
                      <View style={styles.editActions}>
                        <Pressable
                          style={[styles.smallBtn, styles.secondaryBtn]}
                          onPress={() => {
                            setIsEditing(false);
                            saveProfile;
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
                </>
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
                <Icons name="more-horizontal" size={18} color="#111827" />
              </Pressable>
            </View>
          </View>

          <View style={[styles.card, { marginHorizontal: 12 }]}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>Posts</Text>
            </View>

            <View style={styles.postComposer}>
              <View style={styles.smallAvatarRing}>
                <Image
                  style={styles.smallAvatar}
                  source={require("../../assets/img/image.png")}
                  contentFit="cover"
                />
              </View>
              <Pressable style={styles.composerInput}>
                <Text style={styles.composerText}>Write something…</Text>
              </Pressable>
            </View>
          </View>

          <View style={{ gap: 12, paddingHorizontal: 12, paddingBottom: 24 }}>
            {Array.from({ length: 3 }, (_, i) => (
              <PostCard
                key={i}
                post={{
                  id: i + 1,
                  userId: userId ?? "0",
                  title: "Profile post",
                  subject: "General",
                  author: userProfile?.userName ?? "John Doe",
                  timestamp: new Date(),
                  content: i === 0 ? "Welcome" : "Testing",
                  tags: ["profile"],
                  status: "published",
                }}
              />
            ))}
          </View>
        </View>
      </Animated.ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#eef0f3",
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
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  coverEditText: {
    color: "#111827",
    fontWeight: "600",
    fontSize: 12,
  },
  profileTop: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingBottom: 12,
    marginBottom: 12,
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
  avatarCamBtn: {
    position: "absolute",
    left: 86,
    top: 82,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(17,24,39,0.12)",
  },
  nameBlock: {
    marginTop: 8,
    gap: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  username: {
    color: "#6b7280",
    fontWeight: "600",
  },
  email: {
    color: "#6b7280",
    fontWeight: "600",
  },
  bio: {
    color: "#111827",
    fontWeight: "600",
  },
  subtle: {
    color: "#6b7280",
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
    color: "#111827",
  },
  card: {
    backgroundColor: "#fff",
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
});
