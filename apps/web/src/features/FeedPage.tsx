import { useEffect, useState, type SubmitEvent } from 'react';
import { createPost, getPosts, PostSchema, type Post } from '../lib/api';
import { useChannel } from '../lib/realtime';
import { Petition } from './Petition';

const addPost = (list: Post[], post: Post) =>
  list.some((p) => p._id === post._id) ? list : [post, ...list];

export function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState<string[]>([]);

  useEffect(() => {
    getPosts()
      .then((loaded) => setPosts((live) => loaded.reduceRight(addPost, live)))
      .catch(() => setError('Could not load the feed.'));
  }, []);
  useChannel('posts', 'inserted', (data) => {
    const parsed = PostSchema.safeParse(data);
    if (parsed.success) setPosts((list) => addPost(list, parsed.data));
  });

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get('file');
    const caption = String(data.get('caption')).trim();
    if (!(file instanceof File) || !file.size || !caption) return setError('Add a caption and image.');
    if (file.size > 5 * 1024 * 1024) return setError('Image must be 5MB or less.');
    setError('');
    setProgress(0);
    try {
      const post = await createPost(file, caption, setProgress);
      setPosts((list) => addPost(list, post));
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setProgress(null);
    }
  }

  const toggle = (id: string) =>
    setVerified((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

  return (
    <>
      <h1>Justice Feed</h1>
      <Petition />
      <form onSubmit={submit} className="card">
        <label htmlFor="caption">Caption</label>
        <input id="caption" name="caption" maxLength={500} required />
        <label htmlFor="file">Evidence image (max 5MB)</label>
        <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required />
        <button disabled={progress !== null}>Post evidence</button>
        {progress !== null && <progress aria-label="Upload progress" max={100} value={progress} />}
      </form>
      {error && <p role="alert">{error}</p>}
      {posts.map((post) => (
        <article key={post._id} className="card">
          <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleString()}</time>
          <img src={post.mediaUrl} alt={post.caption} loading="lazy" />
          <p>{post.caption}</p>
          <button type="button" aria-pressed={verified.includes(post._id)} onClick={() => toggle(post._id)}>
            Mark as verified
          </button>
        </article>
      ))}
    </>
  );
}