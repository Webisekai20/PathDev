export default interface Post {
  id: number;
  userId: string;
  authorId: string;
  title: string;
  subject: string;
  content: string;
  tags: string[];
  createdAt: Date;
  status: "published" | "draft" | "archived";
  likesCount: number;
  isLiked: boolean;
}
