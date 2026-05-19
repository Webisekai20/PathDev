import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  TextInput,
  ScrollView,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useSelector } from "react-redux";
import UserAvatar from "./components/UserAvatar";
import { postPost } from "./lib/post";
import { useState } from "react";
import { useAuth } from "@clerk/clerk-expo";

export default function CreatePost() {
  const user = useSelector((state: any) => state.user.user);
  const [draftContent, setDraftContent] = useState("");
  const [draftImages, setDraftImages] = useState<Array<string>>([]);
  const [draftTag, setDraftTag] = useState<string>("");
  const
  const [showTagCreator, setShowTagCreator] = useState<boolean>(false);
  const [tagCollection, setTagCollection] = useState<Array<string>>([]);
  const { getToken } = useAuth();

  const createPost = async () => {
    try {
      const token = await getToken();
      if (!draftContent && draftImages.length === 0) return;
      await postPost(
        {
          title: `${user.userName}-${Date.now()}`,
          content: draftContent,
          tags: tagCollection,
          images: draftImages,
          status: "published",
          authorId: user.id,
        },
        token,
      );

      router.back();
    } catch (err: any) {
      console.log(err);
    }
  };

  const addTag = () => {
    const cleanTag = draftTag.trim();
    if (cleanTag.length === 0) return;

    setTagCollection([...tagCollection, draftTag]);
  };

  const removeTag = (target: string) => {
    setTagCollection((prev) => prev.filter((tag) => tag !== target));
  };

  return (
    <View style={styles.container}>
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
                <Pressable
                  style={[styles.tagPills, { backgroundColor: "#00b7ff4b" }]}
                  onPress={() => {
                    if (showTagCreator === true) {
                      addTag();
                    }
                    setShowTagCreator(!showTagCreator);
                  }}
                >
                  <Text>{showTagCreator === false ? "Add Tag +" : "Done"}</Text>
                </Pressable>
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
                  placeholderTextColor="#9ca3af"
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
            style={styles.textinput}
            onChangeText={(text) => setDraftContent(text)}
          />
        </View>
        <View style={styles.imageEntry}>

        </View>
      </View>
      <View style={styles.postSubmission}>
        <Pressable style={styles.createPostBtn} onPress={createPost}>
          <Text style={{ color: "#fff" }}>Create Now</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  creationContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#fff",
    padding: 15,
  },
  postSubmission: {
    padding: 24,
    justifyContent: "flex-end",
  },
  createPostBtn: {
    padding: 12,
    alignSelf: "flex-end",
    backgroundColor: "#5c5c5c",
    borderRadius: 24,
  },
  header: {
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 5,
    borderBottomWidth: 1,
    borderColor: "#0000001f",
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
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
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
    color: "#555",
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
  imageEntry: {
    flex: 1,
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
    color: "#111827",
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
    color: "#858585",
    fontWeight: "600",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
});
