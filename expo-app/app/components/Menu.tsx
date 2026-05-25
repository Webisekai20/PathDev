import {
  StyleSheet,
  Text,
  View,
  Animated,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { AntDesign as Icons } from "@expo/vector-icons";
import { useRef, useEffect } from "react";

const screenWidth = Dimensions.get("window").width;

interface MenuProps {
  toggleMenu: () => void;
}

export default function Menu(props: MenuProps) {
  const slideAnim = useRef(new Animated.Value(screenWidth)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "#121118",
          zIndex: 1,
          transform: [{ translateX: slideAnim }],
        },
      ]}
    >
      <View
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexDirection: "row",
          paddingVertical: 24,
          paddingHorizontal: 12,
        }}
      >
        <Text style={{ fontSize: 32, color: "#fff" }}>PathDev</Text>
        <TouchableOpacity style={styles.linkButton} onPress={props.toggleMenu}>
          <Icons name="close" size={32} color="white" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {},
  linkButton: {
    backgroundColor: "#007AFF00",
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});
