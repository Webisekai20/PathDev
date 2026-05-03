import { Image } from "expo-image";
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
      source={require("../../assets/img/image.png")}
      placeholder={"banner"}
      contentFit="cover"
      transition={1000}
    ></Image>
  );
}
