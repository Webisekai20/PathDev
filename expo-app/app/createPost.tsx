import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Image } from "expo-image";
import { router, useLocalSearchParams } from 'expo-router';
import { getUser } from "./lib/user";
import { useUser, useAuth } from "@clerk/clerk-expo";
import { useRef, useState, useEffect } from "react";


export default function CreatePost() {
    const { userId } = useAuth();
    const [userProfile, setUserProfile] = useState<any>(null);
      useEffect(() => {
        const fetchUser = async () => {
          if (!userId) return;
    
          const user = await getUser(userId);
          setUserProfile(user);
        };
    
        fetchUser();
      }, [userId]);
    

    // console.log(userProfile)
    return (
        <View style= {styles.container}>
            <View style={styles.header}>
                <View style={styles.profilePictureContainer}>
                    <Image
                    style={styles.profilePicture}
                    source={require("../assets/icon.png")? require("../assets/icon.png"): require("../assets/img/user-default.jpg")}  //set to users actual profile pic 
                    placeholder={"banner"}
                    contentFit="cover"
                    transition={1000}
                    />
                </View>
                 <View>
                    <Text style={styles.author}>{userProfile?.userName}</Text>
                </View>
                <TouchableOpacity style={styles.button} 
                    onPress={() => router.back()}>
                    <Text style={styles.buttonText}>Post</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.body}>
                <TextInput placeholder="What's on your mind?" style={styles.textinput}></TextInput>
            </View>
        </View>
           
            

        
    );
}

const styles = StyleSheet.create({
    
    container: {
        flex: 1,
        // alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        padding: 15,
    },
    header: {
        flex: 1,
        flexDirection: "row",
        padding: 10,
        height: 10,
        // alignItems: "center",
        // marginBottom: 12,
        gap: 5,
        backgroundColor: '#8592d2',
    },
    profilePicture: {
        width: 53,
        height: 53,
        borderWidth: 2,
        borderRadius: 50,
        borderColor: "#9cb6fe",
        backgroundColor: "#000",
    },
    profilePictureContainer: {
        // borderColor: "#9cb6fe",
        // borderWidth: 2,
        // borderRadius: 50,
    },
    author: {
        fontWeight: "bold",
        width: 210,
        paddingTop: 5,
        fontSize: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    body: {
        flex: 10,
    },
    textinput: {
         fontSize: 22,
        borderWidth: 2,
        borderColor: "#e40000",
        color: '#555',
        // backgroundColor: '#769264',
    },
    button: {
        backgroundColor: '#769264',
        borderWidth: 1,
        borderRadius: 10,
        padding: 10,
        marginTop: 6,
        height: 50,
    },
    buttonText: {
        fontSize: 20,
    }

});