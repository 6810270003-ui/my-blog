export interface CommentItem {
  id: string;
  postId: string;
  author: string;
  content: string;
  rating: number;
  createdAt: string;
}

const comments: CommentItem[] = [];

export function getCommentsByPostId(postId: string) {
  return comments.filter((c) => c.postId === postId);
}

export function addComment(data: Omit<CommentItem, 'id' | 'createdAt'>) {
  const item: CommentItem = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...data,
  };
  comments.push(item);
  return item;
}