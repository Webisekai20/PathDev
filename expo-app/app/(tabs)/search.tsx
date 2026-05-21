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
import { router, Redirect } from "expo-router";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@clerk/clerk-expo";
import Header from "../components/Header";
import { getUser } from "../lib/user";
import Menu from "../components/Menu";



export default function Search() {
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
        < View style={styles.background}>
            <Header />
            <View>
                <View style={styles.heading}>
                    <TextInput 
                    placeholder="Search..." 
                    placeholderTextColor={"white"}
                    style={styles.textinput}></TextInput>
                </View>
                
                
                <Animated.ScrollView
                    onScroll={handleScroll}
                    scrollEventThrottle={200}
                >

                </Animated.ScrollView>
            </View>
        </View>

    )
}


const styles = StyleSheet.create({
    background:{
        flex:1,
        backgroundColor: "#191919",
    },
    heading: {
        // marginTop: 130,
        backgroundColor: "#000000",
        padding: 6,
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
        // paddingVertical: 1,
        gap: 12,
    },

     textinput: {
         fontSize: 22,
        padding: 15,
        color: '#ffffff',
        backgroundColor: '#292929',
        borderRadius: 24,
        shadowColor: "#ffffff",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 8,
        elevation: 3,
        overflow: "hidden",
    },
})

