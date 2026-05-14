import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Pressable,
  Animated,
  TextInput,
} from "react-native";
import { Image } from "expo-image";
import FriendCard from "../components/friendCard";
// import { router, Redirect } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@clerk/clerk-expo";
import Header from "../components/Header";
import { getUser } from "../lib/user";
import Menu from "../components/Menu";
import NotifCard from "../components/notifCard";



export default function Notification() {
    const translateY = useRef(new Animated.Value(0)).current;
    const [userProfile, setUserProfile] = useState<any>(null);
    const lastOffset = useRef(0);

      const [showMenu, setShowMenu] = useState<boolean>(false);
        const toggleMenu = () => {
    console.log("Show Menu");
    if (showMenu) {
      setShowMenu(false);
    } else {
      setShowMenu(true);
    }
    console.log(showMenu);
  };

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

    return(
        <>
        {showMenu ? <Menu toggleMenu={toggleMenu} /> : null}
         <Header toggleMenu={toggleMenu} />
        <View>
            <View style={styles.heading}>
                <Text style={styles.headingText}>Notifications</Text>
                {/* <View style={styles.nav}>
                    <Pressable onPress={() => {}} style={styles.btn}>
                        <Text></Text>
                    </Pressable>
                    <Pressable onPress={() => {}} style={styles.btn}>
                        <Text>People You May Know</Text>
                    </Pressable>
                </View> */}
                {/* <TextInput placeholder="What's on your mind?" style={styles.textinput}></TextInput> */}
            </View>
            
            
            <Animated.ScrollView
                //  style={{ paddingTop: 64 }}
                onScroll={handleScroll}
                scrollEventThrottle={200}
            >
                <View style={styles.mainSection}>
                    <View style={styles.feedContainer}>
                    {Array.from({ length: 10 }, (_, i) => (
                        <NotifCard
                        key={i}
                        user={{
                            id: "i",
                            email: "{user}",
                            userName: "string",
                            fname: "string",
                            lName: "string",
                        }}
                        />
                    ))}
                    </View>
                </View>

            </Animated.ScrollView>
        </View>
        </>

    )
}


const styles = StyleSheet.create({
    heading: {
        marginTop: 130,
        backgroundColor: "#ffffff",
        padding: 16,
    },
    headingText: {
        fontSize: 24,
    },
    nav: {
        display: "flex",
        flexDirection: "row",
        marginTop: 8,
        
        // backgroundColor: "#ffffff",
    },
    btn: {
        backgroundColor: "#cbd3ca82",
        alignItems: "center",
        padding: 10,
        margin: 5,
        borderRadius: 15,
    },
     mainSection: {
        flex: 1,
        backgroundColor: "#ebebeb",
    },
    feedContainer: {
        flex: 1,
        backgroundColor: "#ebebeb",
        flexDirection: "column",
        paddingVertical: 1,
        gap: 12,
    },

     textinput: {
         fontSize: 22,
        // height: 200,
        color: '#555',
        // backgroundColor: '#769264',
    },
})

