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
import UserAvatar from "./components/UserAvatar";
import * as ImagePicker from "expo-image-picker";
import Icons from "@expo/vector-icons/Feather";
import { postPost } from "./lib/post";
import { useState } from "react";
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
  const { getToken } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.coverWrap}>
              <Image
                style={styles.cover}
                source={
                  user?.bannerImg
                    ? { uri: user.bannerImg }
                    : require("../assets/img/banner.png")
                }
                contentFit="cover"
                transition={250}
              />
              <Pressable
                style={styles.coverEditBtn}
                accessibilityRole="button"
                onPress={()=>{}}
              >
                <Icons name="camera" size={16} color="#111827" />
                <Text style={styles.coverEditText}>Edit cover</Text>
              </Pressable>
            </View>
        <View style={styles.groupRowEntries}>
          <View>
            <Text style={styles.entryLabel}>Group Name</Text>
          <TextInput
            placeholder="What's on your mind?"
            style={styles.textInput}
            onChangeText={(text) => setDraftContent(text)}
          />
          </View>
        </View>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  groupEntries: {
    padding: 24,
  },
  entryLabel: {
    fontSize: 22,
    marginBottom: 8,
  },
  textInput: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#000"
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
});
