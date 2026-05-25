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
import { router, useLocalSearchParams } from "expo-router";
import { useSelector } from "react-redux";
import UserAvatar from "./components/UserAvatar";
import * as ImagePicker from "expo-image-picker";
import { Feather as Icons } from "@expo/vector-icons";
import { postPost } from "./lib/post";
import { useState, useEffect } from "react";
import { useAuth } from "@clerk/clerk-expo";
import { uploadImage } from "./util/storage";

export default function CreatePost() {
  const user = useSelector((state: any) => state.user.user);
  const [draftContent, setDraftContent] = useState("");
  const [draftImages, setDraftImages] = useState<Array<any>>([]);
  const [draftTag, setDraftTag] = useState<string>("");
  const [usesImages, setUsesImages] = useState<boolean>(false);
  const [showTagCreator, setShowTagCreator] = useState<boolean>(false);
  const [tagCollection, setTagCollection] = useState<Array<string>>([]);
  const [group, setGroup] = useState<number>();
  const [ispressed, setPressed] = useState<boolean>(false);
  const { getToken } = useAuth();

  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const { addPhotos, addTags, groupId } = useLocalSearchParams();

  useEffect(() => {
    setUsesImages(addPhotos === "true");
    setShowTagCreator(addTags === "true");
    if (groupId) {
      setGroup(Number(groupId));
    }
  }, [addPhotos, addTags, groupId]);

  const createPost = async () => {
    try {
      if (!draftContent && draftImages.length === 0) return;
      const token = await getToken();

      let uploadedImageUrls: string[] = [];

      if (draftImages.length > 0) {
        uploadedImageUrls = await Promise.all(
          draftImages.map(async (image, i) => {
            const uploaded = await uploadImage({
              imageUri: image.uri,
              bucket: "pancit-canton-sns",
              path: `user/${user.id}/post-${Date.now()}-${i}.jpg`,
            });

            if (!uploaded) throw new Error("Upload failed");

            return uploaded;
          }),
        );
      }

      await postPost(
        {
          title: `${user.userName}-${Date.now()}`,
          content: draftContent,
          tags: tagCollection,
          images: uploadedImageUrls,
          status: "published",
          authorId: user.id,
          groupId: group ? group : undefined,
        },
        token,
      );
      router.back();
    } catch (err: any) {
      console.log(err);
    }
  };

  if (ispressed === true) {
    createPost();
  }

  const addImage = async () => {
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
      quality: 1,
    });

    if (result.canceled) return;
    const image = result.assets[0];

    setDraftImages([...draftImages, image]);
  };

  const removeImage = (target: string) => {
    setDraftImages((prev) => prev.filter((image) => image.uri !== target));
  };

  const addTag = () => {
    const cleanTag = draftTag.trim();
    if (cleanTag.length === 0) return;

    setTagCollection([...tagCollection, draftTag]);
  };

  const removeTag = (target: string) => {
    setTagCollection((prev) => prev.filter((tag) => tag !== target));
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
      <View style={styles.headerNav}>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Icons name="arrow-left" size={20} color={"white"} />
        </Pressable>
        <Text style={styles.headerTitle}>Create Post</Text>
        <Pressable
          style={
            draftContent && draftImages.length === 0 && ispressed === false
              ? styles.createPostBtn
              : styles.btnDeact
          }
          // onPress={createPost}
          onPress={() => setPressed(true)}
          disabled={ispressed}
        >
          <Text style={{ color: "#fff" }}>Create Now</Text>
        </Pressable>
      </View>
      <View style={styles.creationContainer}>
        <View style={styles.headerContainer}>
          <View style={styles.header}>
            <View style={styles.userHeading}>
              <UserAvatar
                borderColor="#8b8bff88"
                borderWidth={2}
                width={48}
                height={48}
              />
              <View>
                <Text style={styles.author}>{user?.userName}</Text>
              </View>
            </View>
          </View>
          <View style={styles.tagCollectionContainer}>
            <ScrollView horizontal={true} style={{ flexGrow: 0 }}>
              <View style={styles.tagsContainer}>
                {showTagCreator ? (
                  <Pressable
                    style={[styles.tagPills, { backgroundColor: "#00b7ff4b" }]}
                    onPress={() => {
                      if (showTagCreator === true) {
                        addTag();
                        setShowTagCreator(!showTagCreator);
                      }
                    }}
                  >
                    <Text>Done</Text>
                  </Pressable>
                ) : null}
                {tagCollection.map((tag) => {
                  return (
                    <Pressable
                      key={tag}
                      style={styles.tagPills}
                      onPress={() => removeTag(tag)}
                    >
                      <Text>#{tag}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
            {showTagCreator ? (
              <View style={styles.tagCreatorContainer}>
                <TextInput
                  value={draftTag}
                  onChangeText={setDraftTag}
                  placeholder="Add tag"
                  placeholderTextColor="#e2e2e2"
                  style={styles.input}
                ></TextInput>
                <Pressable
                  style={styles.addTagBtn}
                  onPress={() => {
                    addTag();
                    setDraftTag("");
                  }}
                >
                  <Text style={{ color: "#999" }}>Add</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>
        <View style={styles.textEntry}>
          <TextInput
            multiline={true}
            placeholder="What's on your mind?"
            placeholderTextColor={"white"}
            style={styles.textinput}
            onChangeText={(text) => setDraftContent(text)}
          />
        </View>
      </View>
      <View style={keyboardVisible ? { marginBottom: 300 } : null}>
        {usesImages ? (
          <View style={[styles.imageEntries]}>
            {draftImages.map((image, i) => {
              return (
                <Pressable
                  key={i}
                  style={styles.imageEntry}
                  onPress={() => removeImage(image.uri)}
                >
                  <Image
                    key={i}
                    style={{ width: "100%", height: "100%" }}
                    source={{ uri: image.uri }}
                    contentFit="cover"
                  ></Image>
                </Pressable>
              );
            })}
            <Pressable
              style={({ pressed: p }) => [
                styles.imageEntry,
                {
                  backgroundColor: "#aaa",
                  justifyContent: "center",
                  alignItems: "center",
                },
                p && styles.actionBtnPressed,
              ]}
              onPress={addImage}
            >
              <Icons name="plus" size={32} color={"#eee"}></Icons>
            </Pressable>
          </View>
        ) : null}
        <View style={styles.additionsNav}>
          <Pressable
            style={styles.additionsBtn}
            onPress={() => setUsesImages(!usesImages)}
          >
            <Icons name="image" size={28} color={"#aaa"}></Icons>
          </Pressable>
          <View style={styles.additionsDivider} />
          <Pressable
            style={styles.additionsBtn}
            onPress={() => {
              setShowTagCreator(!showTagCreator);
            }}
          >
            <Icons name="tag" size={28} color={"#aaa"}></Icons>
          </Pressable>
          <View style={styles.additionsDivider} />
        </View>
      </View>
      {/* <View style={styles.postSubmission}>
       
      </View> */}
    </View>
  );
}

const styles = StyleSheet.create({
  headerNav: {
    display: "flex",
    flexDirection: "row",
    padding: 12,
    alignSelf: "center",
  },
  back: {
    padding: 7,
    borderColor: "#ffffff",
    borderWidth: 1,
    borderRadius: 24,
    alignSelf: "center",
  },
  headerTitle: {
    padding: 12,
    fontSize: 18,
    alignSelf: "center",
    paddingHorizontal: 60,
    color: "#fff",
    fontWeight: 700,
  },
  container: {
    flex: 1,
    backgroundColor: "#2a1f6e",
  },
  creationContainer: {
    flex: 1,
    justifyContent: "center",
    // backgroundColor: "#b33d3d",
    backgroundColor: "#000000",
    padding: 15,
  },
  postSubmission: {
    padding: 24,
    justifyContent: "flex-end",
  },
  createPostBtn: {
    padding: 12,
    alignSelf: "flex-end",
    backgroundColor: "rgb(57, 22, 195)",
    borderRadius: 24,
  },
  btnDeact: {
    padding: 12,
    alignSelf: "flex-end",
    backgroundColor: "rgba(57, 22, 195, 0.41)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#fff",
  },
  header: {
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 5,
    borderBottomWidth: 1,
    borderColor: "#ffffff3e",
  },
  headerContainer: {},
  userHeading: {
    flex: 1,
    gap: 12,
    alignItems: "center",
    flexDirection: "row",
  },
  author: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  additionsNav: {
    backgroundColor: "#ffffff",
    alignItems: "center",
    flexDirection: "row",
    paddingVertical: 6,
  },
  additionsBtn: {
    padding: 6,
    aspectRatio: 1,
  },
  additionsDivider: {
    width: 1,
    height: "100%",
    backgroundColor: "#eef0f5",
  },
  tagCollectionContainer: {},
  tagsContainer: {
    flex: 1,
    flexDirection: "row",
    gap: 4,
    paddingVertical: 12,
  },
  tagPills: {
    backgroundColor: "#ffffffa0",
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#000",
  },
  textEntry: {
    flex: 1,
  },
  textinput: {
    fontSize: 22,
    color: "#ffffff",
  },
  button: {
    backgroundColor: "#769264",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
    height: 50,
  },
  buttonText: {
    fontSize: 20,
  },
  imageEntryContainer: {
    justifyContent: "center",
    backgroundColor: "#000",
  },
  imageEntries: {
    backgroundColor: "#ffffff",
    padding: 6,
    paddingTop: 24,
    flexWrap: "wrap",
    flexDirection: "row",
    gap: 2,
  },
  imageEntry: {
    width: "32%",
    height: 64,
    aspectRatio: 1,
  },
  divider: {
    height: 1,
    backgroundColor: "#f0f2f7",
  },
  addImageBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#222",
    padding: 32,
  },
  tagCreatorContainer: {
    flexDirection: "row",
  },
  input: {
    alignSelf: "flex-start",
    backgroundColor: "#f3f4f6",
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
    paddingHorizontal: 12,
    paddingRight: 24,
    paddingVertical: 10,
    color: "#ffffff",
    fontWeight: "600",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  addTagBtn: {
    alignSelf: "flex-start",
    backgroundColor: "#f3f4f6",
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#ffffff",
    fontWeight: "600",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  actionBtnPressed: {
    backgroundColor: "#999",
  },
});
