'use client';
import { db } from '@/lib/firebaseconfig';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { FaThumbsUp, FaThumbsDown } from 'react-icons/fa'; 
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';

interface Post { 
  id: string; 
  topic: string; 
  content: string; 
  upvote: number; 
  downvote: number; 
}

export default function BlogPostCard({ post }: { post: Post }) {
  const { user } = useAuth();
  const router = useRouter();
  

  const [upvotes, setUpvotes] = useState(post.upvote);
  const [downvotes, setDownvotes] = useState(post.downvote);

  const handleVote = async (type: 'upvote' | 'downvote') => {
    if (!user) { alert("Please log in to vote."); return; }

    const postRef = doc(db, 'posts', post.id);
    try {
      if (type === 'upvote') {
        setUpvotes(prev => prev + 1); 
        await updateDoc(postRef, { upvote: increment(1) });
      } else {
        setDownvotes(prev => prev + 1); 
        await updateDoc(postRef, { downvote: increment(1) });
      }
    } catch (error) {
      console.error("Error updating vote:", error);
      
      if (type === 'upvote') setUpvotes(prev => prev - 1);
      else setDownvotes(prev => prev - 1);
    }
  };
  
  const description = post.content.length > 120 
    ? post.content.substring(0, 120) + '...' 
    : post.content;

  return (
    <div className="py-8 border-b border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800">{post.topic}</h2>
      <p className="mt-2 text-gray-600 leading-relaxed">{description}</p>
      
      <div className="mt-4 flex items-center justify-between">
        <button 
          onClick={() => router.push(`/main/blog/post/${post.id}`)}
          className="px-5 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200"
        >
          Read More
        </button>

        <div className="flex items-center space-x-6">
          <button onClick={() => handleVote('upvote')} className="flex items-center gap-2 text-gray-500 hover:text-blue-600">
            <FaThumbsUp />
            <span>{upvotes}</span>
          </button>
          <button onClick={() => handleVote('downvote')} className="flex items-center gap-2 text-gray-500 hover:text-red-600">
            <FaThumbsDown />
            <span>{downvotes}</span>
          </button>
        </div>
      </div>
    </div>
  );
}