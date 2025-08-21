
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db } from '@/lib/firebaseconfig'; 
import { doc, getDoc, updateDoc, increment, arrayUnion, arrayRemove, DocumentData } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';
import { FaThumbsUp, FaThumbsDown } from 'react-icons/fa';


interface Post {
  id: string;
  Title: string;
  content: string;
  upvote: number;
  downvote: number;
  tags?: string[];
  upvotedBy?: string[]; 
  downvotedBy?: string[]; 
}

export default function PostDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchPost = async () => {
      setLoading(true);
      try {
        const postRef = doc(db, 'posts', id);
        const postSnap = await getDoc(postRef);

        if (postSnap.exists()) {
          const postData = { id: postSnap.id, ...postSnap.data() } as Post;
          setPost(postData);
          
          
          if (user) {
            if (postData.upvotedBy?.includes(user.uid)) {
              setUserVote('up');
            } else if (postData.downvotedBy?.includes(user.uid)) {
              setUserVote('down');
            } else {
              setUserVote(null);
            }
          }
        } else {
          setPost(null);
        }
      } catch (err) {
        console.error('Failed to load post', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, user]);

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    if (!user) {
      alert('Please sign in to vote.');
      return;
    }
    if (!post) return;

    const postRef = doc(db, 'posts', id);
    const uid = user.uid;

    
    let updateData: DocumentData = {};
    
    let newUpvoteCount = post.upvote;
    let newDownvoteCount = post.downvote;

    if (voteType === 'upvote') {
      if (userVote === 'up') { 
        updateData = { upvote: increment(-1), upvotedBy: arrayRemove(uid) };
        newUpvoteCount--;
        setUserVote(null);
      } else if (userVote === 'down') { 
        updateData = { upvote: increment(1), upvotedBy: arrayUnion(uid), downvote: increment(-1), downvotedBy: arrayRemove(uid) };
        newUpvoteCount++;
        newDownvoteCount--;
        setUserVote('up');
      } else { 
        updateData = { upvote: increment(1), upvotedBy: arrayUnion(uid) };
        newUpvoteCount++;
        setUserVote('up');
      }
    } else {
      if (userVote === 'down') { 
        updateData = { downvote: increment(-1), downvotedBy: arrayRemove(uid) };
        newDownvoteCount--;
        setUserVote(null);
      } else if (userVote === 'up') { 
        updateData = { downvote: increment(1), downvotedBy: arrayUnion(uid), upvote: increment(-1), upvotedBy: arrayRemove(uid) };
        newDownvoteCount++;
        newUpvoteCount--;
        setUserVote('down');
      } else { 
        updateData = { downvote: increment(1), downvotedBy: arrayUnion(uid) };
        newDownvoteCount++;
        setUserVote('down');
      }
    }

    
    setPost(prev => prev ? { ...prev, upvote: newUpvoteCount, downvote: newDownvoteCount } : null);

    try {
      await updateDoc(postRef, updateData);
    } catch (err) {
      console.error('Failed to update vote', err);
      
      setPost(post); 
      setUserVote(userVote);
      alert('Your vote could not be saved. Please try again.');
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Loading post...</div>;
  if (!post) return null;

  return (
    <main className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-md">
        <button className="mb-6 text-sm font-semibold text-blue-600 hover:text-blue-800" onClick={() => router.back()}>
          &larr; Back to posts
        </button>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{post.Title}</h1>
        <div className="text-gray-800 leading-relaxed whitespace-pre-wrap mb-8 prose lg:prose-xl max-w-none">
          {post.content}
        </div>
        <div className="flex items-center gap-4 border-t border-gray-200 pt-6 mt-6">
          <button
            onClick={() => handleVote('upvote')}
            className={`flex items-center gap-2 px-5 py-2 font-semibold rounded-lg transition-colors ${
              userVote === 'up' 
                ? 'bg-blue-600 text-white' 
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            <FaThumbsUp />
            <span>Upvote ({post.upvote})</span>
          </button>
          <button
            onClick={() => handleVote('downvote')}
            className={`flex items-center gap-2 px-5 py-2 font-semibold rounded-lg transition-colors ${
              userVote === 'down' 
                ? 'bg-red-600 text-white' 
                : 'bg-red-100 text-red-700 hover:bg-red-200'
            }`}
          >
            <FaThumbsDown />
            <span>Downvote ({post.downvote})</span>
          </button>
        </div>
      </div>
    </main>
  );
}