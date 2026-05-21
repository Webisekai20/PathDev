export default interface Comment {
  id: number;
  postId: number;
  commenter: {
    id: string;
    userName: string;
    profileImg: string;
  };
  content: string;
  createdAt: Date;
  likesCount: number;
  isLiked: boolean;
}
