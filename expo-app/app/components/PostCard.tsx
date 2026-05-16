import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { Image } from "expo-image";
import Post from "../types/post";
import React, { useState, useEffect } from "react";
import Icons from "@expo/vector-icons/Feather";
import IconsAlt from "@expo/vector-icons/FontAwesome";
import { router } from "expo-router";
import { getUser } from "../lib/user";
import { useSelector } from "react-redux";

export default function PostCard({ post }: { post: Post }) {
  const [pressed, setPressed] = useState<string | null>(null);
  const [author, setAuthor] = useState<any>();
  const [liked, setLiked] = useState<boolean>(false);

  useEffect(() => {
    const fetchAuthor = async () => {
      const author = await getUser(post.authorId);
      setAuthor(author);
    };

    fetchAuthor();
  }, [post.authorId]);

  const user = useSelector((state: any) => state.user.user);

  function goToUserDetails(id: string) {
    if (id === user.id) {
      router.push(`/profile`);
    } else {
      router.push(`/UserDetails?data=${id}`);
    }
  }

  function goToPostDetails(id: number) {
    router.push(`/PostDetails?data=${id}`);
  }

  return (
    <View style={styles.card}>
      <Pressable onPress={() => goToPostDetails(post.id)}>
        <Pressable
          style={[
            styles.header,
            pressed === "header" ? { backgroundColor: "#efefef" } : null,
          ]}
          onTouchStart={() => {
            setPressed("header");
          }}
          onTouchEnd={() => {
            setPressed(null);
          }}
          onTouchCancel={() => setPressed(null)}
          onPress={() => goToUserDetails(author.id)}
        >
          <View style={styles.profilePictureContainer}>
            <Image
              style={styles.profilePicture}
              source={
                author?.profileImg
                  ? { uri: author?.profileImg }
                  : require("../../assets/img/user-default.jpg")
              }
              placeholder={"banner"}
              contentFit="cover"
              transition={1000}
            />
          </View>
          <View>
            <Text style={styles.author}>
              {author?.userName ? author?.userName : "Loading..."}
            </Text>
            <Text>
              -{" "}
              {post?.createdAt
                ? new Date(post.createdAt).toLocaleDateString()
                : ""}
            </Text>
          </View>
          <View>
            <TouchableOpacity style={{ marginLeft: 12, marginBottom: 16 }}>
              <Text style={{ color: "#2a6aff", fontWeight: "bold" }}>
                Follow
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
        <View style={styles.postContentContainer}>
          <Text
            style={[
              styles.content,
              post.content.length > 24 ? { fontSize: 16 } : null,
            ]}
          >
            {post.content}
          </Text>
        </View>
      </Pressable>
      <View style={postAction.nav}>
        <Pressable
          onTouchStart={() => {
            setPressed("like");
          }}
          onTouchEnd={() => {
            setPressed(null);
          }}
          onPress={() => setLiked(!liked)}
          style={[
            postAction.actionBtn,
            pressed === "like" ? postAction.press : null,
          ]}
        >
          <IconsAlt
            name="thumbs-up"
            size={20}
            color={liked ? "#549cfa" : "#cccccc"}
          />
          <Text
            style={[{ color: "#fff" }, liked ? { color: "#549cfa" } : null]}
          >
            Like
          </Text>
        </Pressable>
        <Pressable
          onTouchStart={() => {
            setPressed("comment");
          }}
          onTouchEnd={() => {
            setPressed(null);
          }}
          style={[
            postAction.actionBtn,
            pressed === "comment" ? postAction.press : null,
          ]}
        >
          <Icons name="message-circle" size={20} color="#fff" />
          <Text style={{ color: "#fff" }}>Comment</Text>
        </Pressable>
        <Pressable
          onTouchStart={() => {
            setPressed("share");
          }}
          onTouchEnd={() => {
            setPressed(null);
          }}
          style={[
            postAction.actionBtn,
            pressed === "share" ? postAction.press : null,
          ]}
        >
          <Icons name="share" size={20} color="#fff" />
          <Text style={{ color: "#fff" }}>Share</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
  },
  author: {
    fontWeight: "bold",
  },
  header: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    paddingTop: 16,
    marginBottom: 12,
    gap: 12,
  },
  postContentContainer: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  content: {
    fontSize: 24,
    marginBottom: 8,
  },
  profilePicture: {
    width: 48,
    height: 48,
    borderRadius: 50,
    backgroundColor: "#000",
  },
  profilePictureContainer: {
    borderColor: "#9cb6fe",
    borderWidth: 2,
    borderRadius: 50,
  },
});

const postAction = StyleSheet.create({
  nav: {
    display: "flex",
    justifyContent: "space-evenly",
    flexDirection: "row",
    backgroundColor: "#2f323a",
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
    gap: 10,
  },
  press: {
    backgroundColor: "#1d1d1d",
  },
});
