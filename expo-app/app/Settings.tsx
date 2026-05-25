import { View, Text, StyleSheet, TouchableOpacity, TextInput, Button, Pressable } from 'react-native';
import { Image } from "expo-image";
import Icons from "@expo/vector-icons/Feather";
import { router, useLocalSearchParams } from 'expo-router';
import { getUser } from "./lib/user";
import { useClerk } from "@clerk/clerk-expo";
import { useRef, useState, useEffect } from "react";

export default function Settings() {
    const { isSignedIn, signOut } = useClerk();
   
    return(
        <View style={styles.container}>
          <View>
            {!isSignedIn ? (
              <View>
                <Button
                  title="Sign In"
                  onPress={() => router.replace("/sign-in")}
                />
              </View>
            ): null}
          </View>
          <View style={styles.headerNav}>
            <Pressable style={styles.back} onPress={() =>router.back()} >
              <Icons name="arrow-left" size={25} color={"white"}/>
            </Pressable>
            <Text style={styles.headerTitle}>Settings</Text>
          </View>
        </View>
    )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#191919",
    height: 850,
  },
  headerNav: {
    display: "flex",
    flexDirection: "row",
    padding: 20,
    width: "100%",
    justifyContent: "center",
    backgroundColor: "#000000",
  },
  headerTitle: {
    backgroundColor: "#0000",
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
  },
  back: {
    flex: 4, 
    position: "absolute", 
    zIndex: 10,
    marginLeft: -330,
    marginTop: 20,
    backgroundColor: "rgba(17, 34, 51, 0.73)",
    borderRadius: 12,
  },

})
