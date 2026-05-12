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
import FriendCard, {PeopleCard} from "../components/friendCard";
import { router, Redirect } from "expo-router";
import Icons from "@expo/vector-icons/Feather";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@clerk/clerk-expo";
import Header from "../components/Header";
import { getUser } from "../lib/user";
import Menu from "../components/Menu";
// import { PeopleCard } from "../components/friendCard";



export default function Friends() {
    const translateY = useRef(new Animated.Value(0)).current;
    const [userProfile, setUserProfile] = useState<any>(null);
    const lastOffset = useRef(0);
    const [pressed, setPressed] = useState<string | null>("friends");
    const [showMenu, setShowMenu] = useState<boolean>(false);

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

    const toggleMenu = () => {
        console.log("Show Menu");
        if (showMenu) {
        setShowMenu(false);
        } else {
        setShowMenu(true);
        }
        console.log(showMenu);
    };

    return(
        <>
        {showMenu ? <Menu toggleMenu={toggleMenu} /> : null}
         <Header toggleMenu={toggleMenu} />
        <View>
            <View style={styles.heading}>
                <Text style={styles.headingText}>Friends</Text>
                {/* <Text></Text> */}
                <View style={styles.nav}>?
                    <Pressable onPress={() => {pressed === "friends" ? null:setPressed("friends") }} style={ pressed === "friends" ? styles.pressed:styles.btn}>
                        <Text>Friends</Text>
                    </Pressable>
                    <Pressable onPress={() => {pressed === "other's_friend" ? null:setPressed("other's_friend") }} style={pressed === "other's_friend" ? styles.pressed:styles.btn}>
                        <Text>People You May Know</Text>
                    </Pressable>
                </View>
                <View 
                style={styles.filter}
                // onChange={() => {}} use useEffect
                >
                    <Icons name="search" size={20} color="#6d6d6d" 
                    style={styles.icon}/>
                    <TextInput 
                    placeholder="Search" 
                    style={styles.textinput}
                    >
                    </TextInput>
                    {/* <Pressable style={styles.btn}>
                        <Text>Search</Text>
                    </Pressable> */}
                </View>
            </View>
            
            
            <Animated.ScrollView
                //  style={{ paddingTop: 64 }}
                onScroll={handleScroll}
                scrollEventThrottle={200}
            >
                <View style={styles.mainSection}>
                    <View style={styles.feedContainer}>
                        {Array.from({ length: 10 }, (_, i) => (
                            pressed === "friends" ?
                            <FriendCard
                                key={i}
                                user={{
                                    id: "i",
                                    email: "{friends}",
                                    userName: "string",
                                    fname: "string",
                                    lName: "string",
                                }}
                            />
                                :
                            <PeopleCard 
                                    key={i}
                                user={{
                                    id: "i",
                                    email: "{people}",
                                    userName: "people",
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
        paddingHorizontal: 15,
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
        gap: 1,
    },

     textinput: {
        fontSize: 15,
        height: 40,
        width: "67%",
        color: '#555',
        // backgroundColor: '#769264',
    },
    filter: {
        display: "flex",
        flexDirection: "row",
        marginTop: 13,
        width: "98%",
        alignSelf: "center",
        borderWidth: 1,
        borderColor: "#949494",
        borderRadius: 20,
        // backgroundColor: "#795959",
    },
    icon: {
        justifyContent: "center",
        alignSelf: "center",
        marginLeft: 8,
    },
    pressed: {
        backgroundColor: "#c5b8b8",
        // backgroundColor: "#cbd3ca82",
        alignItems: "center",
        padding: 10,
        paddingHorizontal: 15,
        margin: 5,
        borderRadius: 15,
    }
})

