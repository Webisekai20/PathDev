import {
  StyleSheet,
  Text,
  View,
  Pressable,
  // Pressable,
  Button,
  Modal,
} from "react-native";
import { router, usePathname } from "expo-router";
import { useClerk } from "@clerk/clerk-expo";
import Icons from "@expo/vector-icons/Feather";
import UserAvatar from "./UserAvatar";
import { useState } from "react";
import Menu from "./Menu";

interface HeaderProps {
  toggleMenu: () => void;
}

export default function Header(props: HeaderProps) {
  const { isSignedIn } = useClerk();
  const pathName = usePathname();
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState<string | null>(null);
   const [showMenu, setShowMenu] = useState<boolean>(false);

  if (!isSignedIn) {
    router.replace("/(auth)");
  }


    const toggleMenu = () => {
    console.log("Show Menu");
    if (showMenu) {
      setShowMenu(false);
    } else {
      setShowMenu(true);
    }
    console.log(showMenu);
  };



  return (
    
    <View style={styles.container}>
      {showMenu ? <Menu toggleMenu={toggleMenu} /> : null}
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>PathDev</Text>
        {isSignedIn ? (
          <View style={styles.menu}>
             <Pressable onPress={() => visible == false? 
              setVisible(true):setVisible(false)} 
              style={pop_up.menuButton}>
                <Icons name="menu" size={30} color="#fff" />
              </Pressable>
              <Modal
                transparent={true}
                visible={visible}
                animationType="fade"
                onRequestClose={() => setVisible(false)}
              >
                <View style={pop_up.overlay}>
                  <View style={pop_up.popup}>
                    <Pressable 
                    onPress={() => setVisible(false)} 
                    style={pop_up.group}
                    >
                      <Text 
                        style={[pop_up.linkButtonText, {alignSelf: "center"}]}>
                        Close
                      </Text>
                    </Pressable>

                    <Text style={pop_up.groupTitle}> Settings</Text>
                    <View style={pop_up.group}>   
                      <Pressable 
                        onPress={() => { 
                          // setVisible(false); 
                          // alert("Settings clicked"); 
                          router.push("../settings") 
                        }} 
                        style={pop_up.linkButton}>
                        <Icons name="settings" size={24} color="#fff" />
                        <Text style={pop_up.linkButtonText}>Settings</Text>
                      </Pressable>

                      <Pressable
                        style={pop_up.linkButton}
                        // onPress={() => signOut()}
                        onPress={props.toggleMenu}
                      >
                        <Icons name="log-out" size={24} color="#fff"/>
                        <Text style={pop_up.linkButtonText}>Sign Out</Text>
                      </Pressable>
                    </View>

                    <Text style={pop_up.groupTitle}> Groups</Text>
                    <View 
                      style={pop_up.group}
                      >
                      <Pressable
                      style={pop_up.linkButton}
                      onPress={() => {router.push("../createGroup")}}
                    >
                      <Icons name="plus" size={24} color="#fff"/>
                      <Text style={pop_up.linkButtonText}>Create Group</Text>
                    </Pressable>
                    </View>
                  </View>
                </View>
              </Modal>
          </View>
        ) : (
          <View>
            <Button
              title="Sign In"
              onPress={() => router.replace("/sign-in")}
            />
          </View>
        )}
        {/* <View style={styles.userSignOut}>
          <Pressable
            style={[styles.linkButton]}
            onPress={props.toggleMenu}
          >
            <Icons name="menu" size={24} color="white" />
          </Pressable>
        </View> */}
      </View>
      <View style={styles.nav}>
        <Pressable
          onPress={() => {
            router.replace("/");
          }}
          style={[styles.tabBtn, pathName === "/" ? styles.focused : null]}
        >
          <Icons name="home" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {router.push("/search")}}
          style={[
            styles.tabBtn,
            pathName === "/explore" ? styles.focused : null,
          ]}
        >
          <Icons name="search" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {
            router.push("/friends");
          }}
          style={[
            styles.tabBtn,
            pathName === "/friends" ? styles.focused : null,
          ]}
        >
          <Icons name="users" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {router.push("/notification")}}
          style={[
            styles.tabBtn,
            pathName === "/notifications" ? styles.focused : null,
          ]}
        >
          <Icons name="bell" size={24} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => {
            router.push("/profile");
          }}
          style={[
            styles.tabBtn,
            pathName === "/profile" ? styles.focused : null,
          ]}
        >
          <UserAvatar borderColor="#ffffff47" borderWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    position: "absolute",
    backgroundColor: "#284387",
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 12,
  },
  nav: {
    display: "flex",
    flexDirection: "row",
  },
  tabBtn: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  headingContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
  },
  heading: {
    fontFamily: "monospace, sans-serif",
    color: "#fff",
    fontSize: 24,
  },


  menu: {},
  linkButton: {
    backgroundColor: "#007AFF00",
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  linkButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  userSignOut: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 12,
  },
  focused: {
    backgroundColor: "#0000004f",
    boxShadow: "inset 0px -55px 12px -50px #478dcf",
  },

  item: { 
    padding: 10, 
    fontSize: 16 
  },
});

const pop_up = StyleSheet.create({
  menuButton: { 
    padding: 6, 
    // backgroundColor: "#007AFF", 
    borderWidth: 1,
    borderColor: "#007bffad",
    borderRadius: 5 
  },
  overlay: { 
    flex: 1, 
    backgroundColor: "rgba(0,0,0,0.3)", 
    // justifyContent: "center", 
    alignItems: "flex-end",
    
  },
  popup: { 
    backgroundColor: "white", 
    padding: 10,
    height: "100%",
    width: 200, 
    gap: 5, 
  },
  linkButton: {
    display: "flex",
    flexDirection: "row",
    gap: 8,
    
    padding: 6,
    alignItems: "center",
  },
  linkButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  group: {
    backgroundColor: "#007AFF",
    padding: 6,
  },
  groupTitle: {
    marginTop: 8,
    // alignItems: "center",
  }
})
