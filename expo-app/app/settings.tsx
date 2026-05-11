import { View, Text, StyleSheet, TouchableOpacity, TextInput, Button } from 'react-native';
import { Image } from "expo-image";
import { router, useLocalSearchParams } from 'expo-router';
import { getUser } from "./lib/user";
import { useClerk } from "@clerk/clerk-expo";
import { useRef, useState, useEffect } from "react";

export default function Settings() {
    const { isSignedIn, signOut } = useClerk();
   
    return(
        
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
    )
}