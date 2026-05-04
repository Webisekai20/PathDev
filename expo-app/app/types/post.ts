export default interface Post {
  id: number;
  userId: string;
  author: string;
  title: string;
  subject: string;
  content: string;
  tags: string[];
  timestamp: Date;
  status: "published" | "draft" | "archived";
}
