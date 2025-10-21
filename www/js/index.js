const POSTS_URL = 'https://vicktorblogapp.rf.gd/wp-json/wp/v2/posts';

const WP_USERNAME = 'Vicktor Joshua';
const WP_APP_PASSWORD = 'ZifQ qfdQ ndtH isgj TWh5 1aoH';


document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('postForm');
  if (form) form.addEventListener('submit', handleNewPost);
  getBlog();
});

function showStatus(message, isError = false) {
  const status = document.getElementById('status');
  if (!status) return;
  status.style.color = isError ? '#b00020' : '#05668d';
  status.textContent = message;
}

async function getBlog() {
  try {
    const response = await fetch(POSTS_URL, { method: 'GET' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    console.log('data', data);

    const blogContent = document.getElementById('blog_content');
    if (!blogContent) return;

    blogContent.innerHTML = '<h3>Recent Posts</h3>';

    if (!Array.isArray(data) || data.length === 0) {
      blogContent.innerHTML += '<p>No posts found.</p>';
      return;
    }

    data.forEach((post) => {
      const title = post.title && post.title.rendered ? post.title.rendered : 'Untitled';
      const content = post.content && post.content.rendered ? post.content.rendered : '';
      const date = post.date ? new Date(post.date).toLocaleString() : '';

      blogContent.innerHTML += `
        <div class="post">
          <h2>${title}</h2>
          <div>${content}</div>
          <p><small>Published on ${date}</small></p>
        </div>`;
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    const blogContent = document.getElementById('blog_content');
    if (blogContent) blogContent.innerHTML = '<p style="color:red;">Error loading posts. Check API connection.</p>';
  }
}

async function createPost(title, content) {
  const auth = btoa(`${WP_USERNAME}:${WP_APP_PASSWORD}`);

  try {
    const response = await fetch(POSTS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Basic ${auth}`
      },
      body: JSON.stringify({ title, content, status: 'publish' })
    });

    if (!response.ok) {
      let bodyText = '';
      try { bodyText = await response.text(); } catch (e) { /* ignore */ }
      const msg = `Failed to create post: HTTP ${response.status} ${response.statusText} ${bodyText ? '- ' + bodyText : ''}`;
      showStatus(msg, true);
      throw new Error(msg);
    }

    const data = await response.json();
    console.log('Post created:', data);
    showStatus('Post created successfully', false);
    return data;
  } catch (error) {
    console.error('Error creating post:', error);
    showStatus('Error creating post: ' + (error.message || error), true);
    throw error;
  }
}

function handleNewPost(e) {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const content = document.getElementById('content').value.trim();
  if (!title || !content) {
    alert('Please fill in both fields.');
    return;
  }

  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) btn.disabled = true;

  createPost(title, content)
    .then(() => {
      e.target.reset();
      alert('Post created successfully!');
      getBlog();
    })
    .catch((err) => {
      console.error(err);
      const hint = `Failed to create post. Common causes: invalid credentials (401/403) or wrong POSTS_URL. Check console and the status message above.`;
      showStatus(hint, true);
    })
    .finally(() => { if (btn) btn.disabled = false; });
}