// In-memory posts store for development without MongoDB
const posts = [];

function createPost({ content, imageURL, user, anonymousUser, topic = 'general' }) {
  const id = posts.length + 1;
  const post = {
    id,
    content,
    imageURL: imageURL || '',
    user: user || null,
    anonymousUser: anonymousUser || 'anonymous',
    topic,
    reactions: { heart: 0, support: 0, hug: 0 },
    reactedBy: { heart: [], support: [], hug: [] },
    reactedByAnonymous: { heart: [], support: [], hug: [] },
    isReported: false,
    isHidden: false,
    createdAt: new Date().toISOString(),
  };
  posts.unshift(post); // newest first
  return post;
}

function getPosts(filter = {}) {
  let filteredPosts = posts.filter(p => !p.isHidden);
  
  if (filter.topic && filter.topic !== 'all') {
    filteredPosts = filteredPosts.filter(p => p.topic === filter.topic);
  }
  
  return filteredPosts;
}

function getPostById(id) {
  return posts.find(p => p.id === parseInt(id));
}

function addReaction(postId, reactionType, userId) {
  const post = getPostById(postId);
  if (!post) return null;
  // Ensure structures exist
  post.reactions = post.reactions || { heart: 0, support: 0, hug: 0 };
  post.reactedBy = post.reactedBy || { heart: [], support: [], hug: [] };
  post.reactedByAnonymous = post.reactedByAnonymous || { heart: [], support: [], hug: [] };

  const isObjectIdLike = typeof userId === 'string' && /^[0-9a-fA-F]{24}$/.test(userId);
  if (isObjectIdLike) {
    const already = (post.reactedBy[reactionType] || []).some(r => String(r) === String(userId));
    if (!already) {
      post.reactions[reactionType] = (post.reactions[reactionType] || 0) + 1;
      post.reactedBy[reactionType].push(userId);
    }
  } else {
    const already = (post.reactedByAnonymous[reactionType] || []).includes(userId);
    if (!already) {
      post.reactions[reactionType] = (post.reactions[reactionType] || 0) + 1;
      post.reactedByAnonymous[reactionType].push(userId);
    }
  }
  
  return post;
}

function reportPost(postId) {
  const post = getPostById(postId);
  if (post) {
    post.isReported = true;
  }
  return post;
}

function deletePost(postId, userId) {
  const post = getPostById(postId);
  if (!post) return { ok: false, reason: 'not-found' };
  if (!userId || (post.user && post.user !== userId)) {
    return { ok: false, reason: 'forbidden' };
  }
  // Soft delete so historical data remains; feed hides isHidden posts
  post.isHidden = true;
  return { ok: true, post };
}

module.exports = { createPost, getPosts, getPostById, addReaction, reportPost, deletePost };
