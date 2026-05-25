import {
  StyleSheet,
  Text,
  View,
  Animated,
  TextInput,
  Pressable,
} from "react-native";
import { useState, useEffect, useRef } from "react";
import { router } from "expo-router";
import Header from "../components/Header";
import { getUsers } from "../lib/user";



export default function Search() {
    const translateY = useRef(new Animated.Value(0)).current;
    const lastOffset = useRef(0);
    const [query, setQuery] = useState("");
    const [users, setUsers] = useState<Array<any>>([]);
    const [loading, setLoading] = useState(false);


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

    useEffect(() => {
      const loadUsers = async () => {
        setLoading(true);
        try {
          const data = await getUsers();
          setUsers(data);
        } catch (err) {
          console.log("Search load users error:", err);
        } finally {
          setLoading(false);
        }
      };

      loadUsers();
    }, []);

    const filteredUsers = query
      ? users.filter((user) =>
          user.userName?.toLowerCase().includes(query.toLowerCase()),
        )
      : [];

    return(
        < View style={styles.background}>
            <Header />
            <View>
                <View style={styles.heading}>
                    <TextInput 
                    placeholder="Search..." 
                    placeholderTextColor={"white"}
                    style={styles.textinput}
                    value={query}
                    onChangeText={setQuery}
                    ></TextInput>
                </View>
                <Animated.ScrollView
                    onScroll={handleScroll}
                    scrollEventThrottle={200}
                >
                  <View style={styles.resultsContainer}>
                    {loading ? (
                      <Text style={styles.emptyText}>Loading users…</Text>
                    ) : query ? (
                      filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                          <Pressable
                            key={user.id}
                            style={styles.resultItem}
                            onPress={() => router.push(`/UserDetails?data=${user.id}`)}
                          >
                            <Text style={styles.resultText}>{user.userName}</Text>
                          </Pressable>
                        ))
                      ) : (
                        <Text style={styles.emptyText}>No usernames found.</Text>
                      )
                    ) : (
                      <Text style={styles.emptyText}>
                        Enter a username to search.
                      </Text>
                    )}
                  </View>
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
    resultsContainer: {
      padding: 16,
      gap: 12,
    },
    resultItem: {
      backgroundColor: '#101010',
      borderRadius: 16,
      padding: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 2,
    },
    resultText: {
      color: '#ffffff',
      fontSize: 18,
      fontWeight: '600',
    },
    emptyText: {
      color: '#9ba3b8',
      fontSize: 16,
      textAlign: 'center',
      paddingVertical: 24,
    },
})

