import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import * as ImagePicker from "expo-image-picker";
import Icons from "@expo/vector-icons/Feather";
import { createGroup, PatchGroupRequest } from "./lib/group";
import { useState } from "react";
import { useAuth } from "@clerk/clerk-expo";
import { uploadImage } from "./util/storage";

export default function CreateGroup() {
  const user = useSelector((state: any) => state.user.user);
  const [draftName, setDraftName] = useState("");
  const [draftDescription, setDraftDescription] = useState<string>("");
  const [draftImage, setDraftImage] = useState<string>("");
  const [draftBanner, setDraftBanner] = useState<string>("");
  const [error, setError] = useState<string>();
  const { getToken } = useAuth();

  const createGroupHandler = async () => {
    if (!user) return;
    if (!draftName || !draftDescription || !draftImage || !draftBanner) {
      console.log(setError("Missing Fields"));
      return;
    }
    const token = await getToken();
    await createGroup(
      {
        groupName: draftName,
        description: draftDescription,
        groupImg: draftImage,
        bannerImg: draftBanner,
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

  return (
    <ScrollView>
      <View style={styles.container}>
        <View style={styles.coverWrap}>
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
          <View style={{ flex: 1 }}>
            <Text style={styles.entryLabel}>Group Name</Text>
            <TextInput
              placeholder="Name of your Group"
              style={styles.textInput}
              onChangeText={(text) => setDraftName(text)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.entryLabel}>Group Image</Text>
            <Pressable style={styles.avatarRing} onPress={pickImage}>
              <Image
                style={styles.avatar}
                source={
                  draftImage
                    ? { uri: draftImage }
                    : require("../assets/img/image.png")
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
  },
  groupRowEntries: {
    flexDirection: "row",
    gap: 24,
    padding: 24,
  },
  entryLabel: {
    fontSize: 22,
    marginBottom: 8,
  },
  textInput: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    paddingRight: 32,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#000",
  },
  descriptionEntry: {
    flex: 1,
    padding: 24,
  },
  descriptionInput: {
    flex: 1,
    fontSize: 16,
    color: "#555",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#000",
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
});
