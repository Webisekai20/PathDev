import { Image } from "expo-image";
import { useState, useEffect } from "react";
import { useAuth } from "@clerk/clerk-expo";
import { getUser } from "../lib/user";
interface UserAvatarProps {
  width?: number;
  height?: number;
  borderColor?: string;
  borderWidth?: number;
}
export default function UserAvatar({
  width = 32,
  height = 32,
  borderColor = "#fff",
  borderWidth = 0,
}: UserAvatarProps) {
  const { userId } = useAuth();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;

      const user = await getUser(userId);
      setUser(user);
    };

    fetchUser();
  }, [userId]);

  return (
    <Image
      style={{
        width: width,
        height: height,
        maxWidth: 144,
        maxHeight: 144,
        aspectRatio: 1,
        borderRadius: 50,
        borderColor: borderColor,
        borderWidth: borderWidth,
      }}
      source={
        user?.profileImg
          ? { uri: user?.profileImg }
          : require("../../assets/img/user-default.jpg")
      }
      placeholder={"profile-picture"}
      contentFit="cover"
      transition={1000}
    ></Image>
  );
}
