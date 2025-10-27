const POSTS_URL = 'https://vicktorblogapp.rf.gd/wp-json/wp/v2/posts';
const MEDIA_URL = 'https://vicktorblogapp.rf.gd/wp-json/wp/v2/media';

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
      const title = post.title?.rendered || 'Untitled';
      const content = post.content?.rendered || '';
      const date = post.date ? new Date(post.date).toLocaleString() : '';
      const image =  post._embedded?.['wp:featuredmedia']?.[0]?.source_url ||
        'https://via.placeholder.com/300x200?text=No+Image';

      blogContent.innerHTML += `
        <div class="post">
          <h2>${title}</h2>
          <img src="${image}" alt="${title}" style="width:100%;max-width:400px;border-radius:8px;margin:10px 0;">
          <div>${content}</div>
          <p><small>Published on ${date}</small></p>
        </div>`;
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    const blogContent = document.getElementById('blog_content');
    if (blogContent)
      blogContent.innerHTML =
        '<p style="color:red;">Error loading posts. Check API connection.</p>';
  }
}

async function uploadImage(file) {
  const auth = btoa(`${WP_USERNAME}:${WP_APP_PASSWORD}`);

  try {
    const response = await fetch(MEDIA_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Disposition': `attachment; filename="${file.name}"`,
      },
      body: file
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Upload failed: ${response.status} ${text}`);
    }

    const data = await response.json();
    console.log('Image uploaded:', data);
    return data.id; // Return media ID
  } catch (error) {
    console.error('Error uploading image:', error);
    showStatus('Image upload failed: ' + error.message, true);
    throw error;
  }
}

async function createPost(title, content, featured_media = null) {
  const auth = btoa(`${WP_USERNAME}:${WP_APP_PASSWORD}`);

  const body = { title, content, status: 'publish' };
  if (featured_media) body.featured_media = featured_media;

  try {
    const response = await fetch(POSTS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Basic ${auth}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to create post: ${response.status} ${text}`);
    }

    const data = await response.json();
    console.log('Post created:', data);
    showStatus('✅ Post created successfully', false);
    return data;
  } catch (error) {
    console.error('Error creating post:', error);
    showStatus('Error creating post: ' + error.message, true);
    throw error;
  }
}

async function handleNewPost(e) {
  e.preventDefault();

  const title = document.getElementById('title').value.trim();
  const content = document.getElementById('content').value.trim();
  const imageFile = document.getElementById('image').files[0];

  if (!title || !content) {
    alert('Please fill in both fields.');
    return;
  }

  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) btn.disabled = true;

  try {
    let featured_media = null;
    if (imageFile) {
      showStatus('📸 Uploading image...');
      featured_media = await uploadImage(imageFile);
    }

    await createPost(title, content, featured_media);
    e.target.reset();
    alert('Post created successfully!');
    getBlog();
  } catch (err) {
    console.error(err);
    showStatus('Failed to create post. Check console for details.', true);
  } finally {
    if (btn) btn.disabled = false;
  }
}
