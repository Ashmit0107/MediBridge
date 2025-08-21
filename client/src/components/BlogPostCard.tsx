'use client';
import { db } from '@/lib/firebaseconfig';

import { doc, updateDoc, increment, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { FaThumbsUp, FaThumbsDown } from 'react-icons/fa'; 
import { useAuth } from '@/context/AuthContext';

import { useState, useEffect } from 'react';
import Link from 'next/link'; 


interface Post { 
  id: string; 
  topic: string; 
  content: string; 
  upvote: number; 
  downvote: number;
  upvotedBy?: string[];   
  downvotedBy?: string[]; 
}

export default function BlogPostCard({ post }: { post: Post }) {
  const { user } = useAuth();
  const router = useRouter();

  const [upvotes, setUpvotes] = useState(post.upvote);
  const [downvotes, setDownvotes] = useState(post.downvote);
  
  // State to track the current user's vote ('upvote', 'downvote', or null)
  const [userVote, setUserVote] = useState<'upvote' | 'downvote' | null>(null);
  // State to prevent multiple simultaneous vote requests
  const [isVoting, setIsVoting] = useState(false);

  // useEffect to determine the user's current vote status when the component loads
  useEffect(() => {
    if (user) {
      const uid = user.uid;
      if (post.upvotedBy?.includes(uid)) {
        setUserVote('upvote');
      } else if (post.downvotedBy?.includes(uid)) {
        setUserVote('downvote');
      } else {
        setUserVote(null);
      }
    } else {
        // If user logs out, reset their vote state
        setUserVote(null);
    }
  }, [user, post.upvotedBy, post.downvotedBy]);


  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    if (!user) {
      alert("Please log in to vote.");
      return;
    }
    if (isVoting) return; // Prevent spam clicking

    setIsVoting(true);
    const postRef = doc(db, 'posts', post.id);
    const uid = user.uid;
    let dbUpdates = {};

    // Create copies of current state for optimistic UI updates
    let newUpvotes = upvotes;
    let newDownvotes = downvotes;
    let newUserVote = userVote;

    // --- Core Voting Logic ---

    if (voteType === 'upvote') {
      if (userVote === 'upvote') { // User is removing their upvote
        dbUpdates = { upvote: increment(-1), upvotedBy: arrayRemove(uid) };
        newUpvotes--;
        newUserVote = null;
      } else if (userVote === 'downvote') { // User is changing from downvote to upvote
        dbUpdates = { 
            upvote: increment(1), upvotedBy: arrayUnion(uid),
            downvote: increment(-1), downvotedBy: arrayRemove(uid) 
        };
        newUpvotes++;
        newDownvotes--;
        newUserVote = 'upvote';
      } else { // User is casting a new upvote
        dbUpdates = { upvote: increment(1), upvotedBy: arrayUnion(uid) };
        newUpvotes++;
        newUserVote = 'upvote';
      }
    } else { // voteType is 'downvote'
      if (userVote === 'downvote') { // User is removing their downvote
        dbUpdates = { downvote: increment(-1), downvotedBy: arrayRemove(uid) };
        newDownvotes--;
        newUserVote = null;
      } else if (userVote === 'upvote') { // User is changing from upvote to downvote
        dbUpdates = { 
            downvote: increment(1), downvotedBy: arrayUnion(uid),
            upvote: increment(-1), upvotedBy: arrayRemove(uid)
        };
        newDownvotes++;
        newUpvotes--;
        newUserVote = 'downvote';
      } else { // User is casting a new downvote
        dbUpdates = { downvote: increment(1), downvotedBy: arrayUnion(uid) };
        newDownvotes++;
        newUserVote = 'downvote';
      }
    }

    // Optimistically update the UI
    setUpvotes(newUpvotes);
    setDownvotes(newDownvotes);
    setUserVote(newUserVote);

    try {
      await updateDoc(postRef, dbUpdates);
    } catch (error) {
      console.error("Error updating vote:", error);
      // If the database update fails, revert the UI changes
      setUpvotes(upvotes);
      setDownvotes(downvotes);
      setUserVote(userVote);
      alert("There was an error submitting your vote. Please try again.");
    } finally {
      setIsVoting(false);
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
        <Link href={`/main/blog/post/${post.id}`} passHref>
          <button 
            className="px-5 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            Read More
          </button>
        </Link>

        <div className="flex items-center space-x-6">
          {/* Add conditional styling based on userVote state */}
          <button 
            onClick={() => handleVote('upvote')} 
            disabled={isVoting}
            className={`flex items-center gap-2 transition-colors duration-200 ${
              userVote === 'upvote' ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'
            }`}
          >
            <FaThumbsUp />
            <span>{upvotes}</span>
          </button>
          <button 
            onClick={() => handleVote('downvote')}
            disabled={isVoting}
            className={`flex items-center gap-2 transition-colors duration-200 ${
              userVote === 'downvote' ? 'text-red-600' : 'text-gray-500 hover:text-red-600'
            }`}
          >
            <FaThumbsDown />
            <span>{downvotes}</span>
          </button>
        </div>
      </div>
    </div>
  );
}