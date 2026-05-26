import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Modal,
  Platform,
} from "react-native";
import { router, usePathname } from "expo-router";
import { useClerk } from "@clerk/clerk-expo";
import {
  Feather as Icons,
  MaterialCommunityIcons as IconsAlt,
} from "@expo/vector-icons";
import UserAvatar from "./UserAvatar";
import { useState } from "react";

const NAV_TABS = [
  { icon: "home", route: "/" },
  { icon: "search", route: "/search" },
  { icon: "users", route: "/friends" },
  // { icon: "bell", route: "/notification" },
];

function DrawerItem({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [drawer.item, pressed && drawer.itemPressed]}
    >
      <Icons
        name={icon as any}
        size={18}
        color={danger ? "#ef5350" : "#5c6bc0"}
      />
      <Text style={[drawer.itemLabel, danger && drawer.itemLabelDanger]}>
        {label}
      </Text>
      <Icons
        name="chevron-right"
        size={16}
        color={danger ? "#ef5350" : "#bdc3e8"}
        style={{ marginLeft: "auto" }}
      />
    </Pressable>
  );
}

export default function Header() {
  const { isSignedIn, signOut } = useClerk();
  const pathName = usePathname();
  const [menuVisible, setMenuVisible] = useState(false);

  if (!isSignedIn) {
    router.replace("/sign-in");
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <Text style={styles.wordmark}>PathDev</Text>

        <Pressable
          onPress={() => setMenuVisible(true)}
          style={({ pressed }) => [
            styles.menuBtn,
            pressed && styles.menuBtnPressed,
          ]}
          hitSlop={8}
        >
          <Icons name="menu" size={22} color="#e8eaf6" />
        </Pressable>
      </View>

      {/* Nav tabs */}
      <View style={styles.nav}>
        {NAV_TABS.map(({ icon, route }) => {
          const active = pathName === route;
          return (
            <Pressable
              key={route}
              onPress={() => router.replace(route)}
              style={({ pressed }) => [
                styles.tabBtn,
                pressed && styles.tabBtnPressed,
                active && styles.tabBtnActive,
              ]}
            >
              <Icons
                name={icon as any}
                size={22}
                color={active ? "#fff" : "#9fa8da"}
              />
              {active && <View style={styles.activeIndicator} />}
            </Pressable>
          );
        })}
        {/* Groups tab */}
        <Pressable
          onPress={() => router.replace("/groups")}
          style={({ pressed }) => [
            styles.tabBtn,
            pressed && styles.tabBtnPressed,
            pathName === "/groups" && styles.tabBtnActive,
          ]}
        >
          <IconsAlt
            name="black-mesa"
            size={22}
            color={pathName === "/groups" ? "#fff" : "#9fa8da"}
          />
          {pathName === "/groups" && <View style={styles.activeIndicator} />}
        </Pressable>
        {/* Profile tab */}
        <Pressable
          onPress={() => router.push("/profile")}
          style={({ pressed }) => [
            styles.tabBtn,
            pressed && styles.tabBtnPressed,
            pathName === "/profile" && styles.tabBtnActive,
          ]}
        >
          <UserAvatar
            borderColor={pathName === "/profile" ? "#fff" : "#9fa8da"}
            borderWidth={2}
          />
          {pathName === "/profile" && <View style={styles.activeIndicator} />}
        </Pressable>
      </View>

      {/* Slide-in drawer/sidebar */}
      <Modal
        transparent
        visible={menuVisible}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
        statusBarTranslucent
        style={drawer.modal}
      >
        <Pressable style={drawer.overlay} onPress={() => setMenuVisible(false)}>
          <Pressable style={drawer.panel} onPress={(e) => e.stopPropagation()}>
            {/* Drawer header */}
            <View style={drawer.panelHeader}>
              <Text style={drawer.panelTitle}>Menu</Text>
              <Pressable
                onPress={() => setMenuVisible(false)}
                style={({ pressed }) => [
                  drawer.closeBtn,
                  pressed && drawer.closeBtnPressed,
                ]}
                hitSlop={8}
              >
                <Icons name="x" size={20} color="#5c6bc0" />
              </Pressable>
            </View>

            <Text style={drawer.sectionLabel}>ACCOUNT</Text>
            <View style={drawer.section}>
              <DrawerItem
                icon="settings"
                label="Settings"
                onPress={() => {
                  setMenuVisible(false);
                  router.push("../Settings");
                }}
              />
              <View style={drawer.itemDivider} />
              <DrawerItem
                icon="log-out"
                label="Sign Out"
                danger
                onPress={() => {
                  setMenuVisible(false);
                  signOut();
                  router.replace("/sign-in");
                }}
              />
            </View>

            <Text style={drawer.sectionLabel}>GROUPS</Text>
            <View style={drawer.section}>
              <DrawerItem
                icon="plus-circle"
                label="Create Group"
                onPress={() => {
                  setMenuVisible(false);
                  router.push("../CreateGroup");
                }}
              />
            </View>
            <Text style={drawer.sectionLabel}>CAREER</Text>
            <View style={drawer.section}>
              <DrawerItem
                icon="plus-circle"
                label="Career Check"
                onPress={() => {
                  // setMenuVisible(false);
                  // router.push("../CreateGroup");
                }}
              />
            </View>
            <Text style={drawer.sectionLabel}>COURSES</Text>
            <View style={drawer.section}>
              <DrawerItem
                icon="plus-circle"
                label="More Info"
                onPress={() => {
                  setMenuVisible(false);
                  router.push("../CourseInfo");
                }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#2a1f6e",
    paddingTop: Platform.OS === "ios" ? 52 : 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  wordmark: {
    fontSize: 22,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: 1.2,
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
  },
  menuBtn: {
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ffffff22",
    backgroundColor: "#ffffff0d",
  },
  menuBtnPressed: {
    backgroundColor: "#ffffff22",
  },

  // Nav tabs
  nav: {
    flexDirection: "row",
    paddingHorizontal: 4,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    position: "relative",
    borderRadius: 8,
    marginHorizontal: 2,
    marginBottom: 6,
  },
  tabBtnPressed: {
    backgroundColor: "#ffffff12",
  },
  tabBtnActive: {
    backgroundColor: "#ffffff18",
  },
  activeIndicator: {
    position: "absolute",
    bottom: -2,
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#7c8ef7",
  },
});

const drawer = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(10, 8, 30, 0.55)",
    justifyContent: "flex-end",
    flexDirection: "row",
  },
  panel: {
    width: 260,
    height: "100%",
    backgroundColor: "#2a1f6e",
    paddingTop: Platform.OS === "ios" ? 56 : 36,
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 4,
  },
  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  panelTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.2,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "#eef0ff",
  },
  closeBtnPressed: {
    backgroundColor: "#dde0ff",
  },

  sectionLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#9fa8da",
    letterSpacing: 1.4,
    marginTop: 12,
    marginBottom: 4,
    marginLeft: 4,
  },
  section: {
    backgroundColor: "#f7f8ff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e8eaf6",
    overflow: "hidden",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  itemPressed: {
    backgroundColor: "#eef0ff",
  },
  itemLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2a1f6e",
  },
  itemLabelDanger: {
    color: "#ef5350",
  },
  itemDivider: {
    height: 1,
    backgroundColor: "#e8eaf6",
    marginHorizontal: 14,
  },
  modal: {
    // backgroundColor: "rgb(17, 34, 17)",
  },
});
