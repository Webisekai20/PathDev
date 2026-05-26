import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Alert,
  Keyboard,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import * as ImagePicker from "expo-image-picker";
import { Feather as Icons } from "@expo/vector-icons";
import { createGroup, PatchGroupRequest } from "./lib/group";
import { useState, useEffect } from "react";
import { useAuth } from "@clerk/clerk-expo";
import { uploadImage } from "./util/storage";

export default function CreateGroup() {
  const user = useSelector((state: any) => state.user.user);
  const [draftName, setDraftName] = useState("");
  const [draftDescription, setDraftDescription] = useState<string>("");
  const [draftImage, setDraftImage] = useState<string>("");
  const [draftBanner, setDraftBanner] = useState<string>("");
  const [error, setError] = useState<string>();

  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const { getToken } = useAuth();

  const createGroupHandler = async () => {
    if (!user) return;
    if (!draftName || !draftDescription || !draftImage || !draftBanner) {
      console.log(setError("Missing Fields"));
      return;
    }
    const token = await getToken();

    const uploadedImage = await uploadImage({
      imageUri: draftImage,
      bucket: "pancit-canton-sns",
      path: `user/${draftName}/groupImage.jpg`,
    });

    const uploadedBanner = await uploadImage({
      imageUri: draftBanner,
      bucket: "pancit-canton-sns",
      path: `user/${draftName}/banner.jpg`,
    });

    if (!uploadedImage || !uploadedBanner) {
      setError("Image upload failed");
      return;
    }

    await createGroup(
      {
        groupName: draftName,
        description: draftDescription,
        groupImg: uploadedImage,
        bannerImg: uploadedBanner,
      },
      token,
    );

    router.back();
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
    setDraftBanner(image.uri);
  };

  const pickImage = async () => {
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
    setDraftImage(image.uri);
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
    <ScrollView style={keyboardVisible ? { marginBottom: 295 } : null}>
      <View style={styles.container}>
        <View style={styles.coverWrap}>
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Icons name="x" size={30} color={"black"}></Icons>
          </Pressable>
          <Image
            style={styles.cover}
            source={
              draftBanner
                ? { uri: draftBanner }
                : require("../assets/img/banner.png")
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
        <View style={styles.groupRowEntries}>
          <View style={styles.groupNameInput}>
            <Text style={styles.entryLabel}>Group Name</Text>
            <TextInput
              placeholder="Name of your Group"
              placeholderTextColor={"white"}
              style={styles.textInput}
              onChangeText={(text) => setDraftName(text)}
            />
          </View>
          <View style={styles.groupImg}>
            <Text style={styles.entryLabel}>Group Image</Text>
            <Pressable style={styles.avatarRing} onPress={pickImage}>
              <Image
                style={styles.avatar}
                source={
                  draftImage
                    ? { uri: draftImage }
                    : require("../assets/img/image.jpg")
                }
                contentFit="cover"
                transition={250}
              />
            </Pressable>
          </View>
        </View>
        <View style={styles.descriptionEntry}>
          <Text style={styles.entryLabel}>Group Description</Text>
          <TextInput
            multiline={true}
            placeholder="What's your group about?"
            placeholderTextColor={"white"}
            style={styles.descriptionInput}
            onChangeText={(text) => setDraftDescription(text)}
          />
        </View>
        <View style={styles.groupCreation}>
          <View>
            {error ? (
              <Text style={{ color: "#f00" }}>Missing fields!</Text>
            ) : null}
          </View>
          <Pressable style={styles.createGroupBtn} onPress={createGroupHandler}>
            <Text style={{ color: "#fff" }}>Create Now</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#191919",
    height: 850,
  },
  groupRowEntries: {
    flexDirection: "row",
    gap: 24,
    padding: 15,
    borderWidth: 1,
  },
  groupNameInput: {
    // borderWidth: 1,
    flex: 1,
  },
  groupImg: {
    // borderWidth: 1,
  },
  entryLabel: {
    fontSize: 22,
    marginBottom: 8,
    color: "#fff",
  },
  textInput: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    paddingRight: 32,
    borderRadius: 15,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#ffffff67",
    backgroundColor: "#000000",
    shadowColor: "#ffffff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  descriptionEntry: {
    flex: 1,
    padding: 24,
  },
  descriptionInput: {
    flex: 1,
    fontSize: 16,
    color: "#ffffff",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#ffffff67",
    backgroundColor: "#000000",
    shadowColor: "#ffffff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    padding: 67,
  },
  divider: {
    height: 1,
    backgroundColor: "#f0f2f7",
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
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  coverEditText: {
    color: "#111827",
    fontWeight: "600",
    fontSize: 12,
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
  groupCreation: {
    padding: 24,
    justifyContent: "space-between",
    flexDirection: "row",
  },
  createGroupBtn: {
    padding: 12,
    alignSelf: "flex-end",
    backgroundColor: "#5c5c5c",
    borderRadius: 24,
  },
  back: {
    // flex: 1,
    position: "absolute",
    zIndex: 10,
    marginLeft: 350,
    marginTop: 20,
  },
});
