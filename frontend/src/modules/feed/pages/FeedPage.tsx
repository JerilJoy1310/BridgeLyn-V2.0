import { useEffect, useState } from "react";
import { Heart, Repeat2 } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import { feedApi, type Post } from "../api/feed";

export function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void feedApi.list().then((page) => {
      setPosts(page.results);
      setNext(page.next);
    });
  }, []);

  const submit = async () => {
    if (!body.trim()) return;
    setBusy(true);
    try {
      const post = await feedApi.create(body.trim());
      setPosts((prev) => [post, ...prev]);
      setBody("");
    } finally {
      setBusy(false);
    }
  };

  const loadMore = async () => {
    if (!next) return;
    const page = await feedApi.list(next);
    setPosts((prev) => [...prev, ...page.results]);
    setNext(page.next);
  };

  const toggleLike = async (post: Post) => {
    const { liked, like_count } = await feedApi.toggleLike(post.id);
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, liked_by_me: liked, like_count } : p)),
    );
  };

  const repost = async (post: Post) => {
    const created = await feedApi.repost(post.id);
    setPosts((prev) => [created, ...prev]);
  };

  return (
    <DashboardShell
      title="Community feed"
      description="Share wins, ask questions, and celebrate each other. Posts earn XP."
    >
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            label="Share something"
            placeholder="What are you working on?"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            multiline
            rows={3}
          />
          <Box sx={{ mt: 1.5, display: "flex", justifyContent: "flex-end" }}>
            <Button fullWidth={false} loading={busy} onClick={() => void submit()}>
              Post
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Stack spacing={1.5}>
        {posts.map((post) => (
          <Card key={post.id}>
            <CardContent>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <Avatar sx={{ bgcolor: "primary.main" }}>
                  {(post.author_name || "?").charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography sx={{ fontWeight: 600 }} noWrap>
                    {post.author_name || "Bridgelyn member"}
                    <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                      {post.author_role?.replace("_", " ")}
                    </Typography>
                  </Typography>
                  {post.body ? <Typography sx={{ mt: 0.5 }}>{post.body}</Typography> : null}

                  {post.repost_of ? (
                    <Card variant="outlined" sx={{ mt: 1, bgcolor: "action.hover" }}>
                      <CardContent sx={{ "&:last-child": { pb: 1.5 } }}>
                        <Typography variant="caption" color="text.secondary">
                          Reposted from {post.repost_of_author || "member"}
                        </Typography>
                        <Typography variant="body2">{post.repost_of_body}</Typography>
                      </CardContent>
                    </Card>
                  ) : null}

                  <Box sx={{ mt: 1, display: "flex", alignItems: "center", gap: 2 }}>
                    <IconButton
                      size="small"
                      color={post.liked_by_me ? "error" : "default"}
                      onClick={() => void toggleLike(post)}
                      aria-label="Like"
                    >
                      <Heart size={18} fill={post.liked_by_me ? "currentColor" : "none"} />
                    </IconButton>
                    <Typography variant="caption" color="text.secondary">
                      {post.like_count}
                    </Typography>
                    <IconButton size="small" onClick={() => void repost(post)} aria-label="Repost">
                      <Repeat2 size={18} />
                    </IconButton>
                    <Typography variant="caption" color="text.secondary">
                      {post.repost_count}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>

      {next ? (
        <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
          <Button variant="secondary" fullWidth={false} onClick={() => void loadMore()}>
            Load more
          </Button>
        </Box>
      ) : null}
    </DashboardShell>
  );
}
