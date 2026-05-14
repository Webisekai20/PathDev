import { Image } from "expo-image";
import { useSelector } from "react-redux";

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
  const user = useSelector((state: any) => state.user.user);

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
