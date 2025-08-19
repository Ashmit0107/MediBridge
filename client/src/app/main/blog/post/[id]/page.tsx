'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
// 1. CRITICAL: Correct the Firebase import path to match your other components
import { db } from '@/lib/firebaseconfig'; 
import { doc, getDoc, updateDoc, increment, DocumentData } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';
import { FaThumbsUp } from 'react-icons/fa';

// 2. (Improvement) Create a type for your post for better code safety
interface Post {
  id: string;
  topic: string;
  content: string;
  upvote: number;
  downvote: number;
  // Add other fields like tags, authorId, etc. if they exist
}

export default function PostDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { user } = useAuth();

  // 3. (Improvement) Use the Post type for your state
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    
    const fetchPost = async () => {
      setLoading(true);
      try {
        const postRef = doc(db, 'posts', id);
        const postSnap = await getDoc(postRef);

        if (postSnap.exists()) {
          setPost({ id: postSnap.id, ...postSnap.data() } as Post);
        } else {
          console.error("No such document!");
          setPost(null);
        }
      } catch (err) {
        console.error('Failed to load post', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleUpvote = async () => {
    if (!user) { 
      alert('Please sign in to upvote'); 
      return; 
    }
    try {
      const postRef = doc(db, 'posts', id);
      await updateDoc(postRef, { upvote: increment(1) });
      // Update the state locally for instant UI feedback
      setPost((prevPost) => prevPost ? { ...prevPost, upvote: prevPost.upvote + 1 } : null);
    } catch (err) {
      console.error('Failed to upvote', err);
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Loading post...</div>;
  
  if (!post) return (
    <div className="max-w-3xl mx-auto p-6 text-center">
      <h2 className="text-2xl font-bold text-gray-800">Post not found</h2>
      <p className="text-gray-500 mt-2">The post you are looking for does not exist or may have been removed.</p>
      <button className="mt-6 px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700" onClick={() => router.back()}>
        &larr; Go Back
      </button>
    </div>
  );

  return (
    <main className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-md">
        <button className="mb-6 text-sm font-semibold text-blue-600 hover:text-blue-800" onClick={() => router.back()}>
          &larr; Back to posts
        </button>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{post.topic}</h1>
        {/* Using prose for better typography for the blog content */}
        <div className="text-gray-800 leading-relaxed whitespace-pre-wrap mb-8 prose lg:prose-xl max-w-none">
          {post.content}
        </div>
        <div className="flex items-center gap-4 border-t border-gray-200 pt-6 mt-6">
          <button 
            onClick={handleUpvote} 
            className="flex items-center gap-2 px-5 py-2 bg-blue-100 text-blue-700 font-semibold rounded-lg hover:bg-blue-200 transition-colors"
          >
            <FaThumbsUp />
            <span>Upvote ({post.upvote})</span>
          </button>
        </div>
      </div>
    </main>
  );
}