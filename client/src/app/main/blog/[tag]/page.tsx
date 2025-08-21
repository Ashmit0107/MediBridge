
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db } from '@/lib/firebaseconfig'; 
import { collection, query, where, orderBy, getDocs, DocumentData } from 'firebase/firestore';
import BlogPostCard from '@/components/BlogPostCard';
import UserDashboardHeader from '@/components/UserDashboardHeader'; 

interface Post { 
  id: string; 
  topic: string; 
  content: string; 
  upvote: number; 
  downvote: number; 
  tags: string[];
}

const unslugify = (slug: string) => {
  if (!slug) return '';
  return slug.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
};

export default function BlogListPage() {
  const params = useParams();
  const router = useRouter();
  const tagSlug = (params?.tag as string);
  const displayTagName = unslugify(tagSlug);
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tagSlug) return;
    
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const postsRef = collection(db, 'posts');
        const q = query(
          postsRef,
          where('tags', 'array-contains', displayTagName), 
          orderBy('upvote', 'desc')
        );
        const querySnapshot = await getDocs(q);
        
        const fetchedPosts = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            topic: data.topic ?? data.Title ?? '', 
            content: data.content,
            upvote: data.upvote,
            downvote: data.downvote,
            tags: data.tags ?? [],
          } as Post;
        });
        setPosts(fetchedPosts);
      } catch (error) { 
        console.error("FIREBASE QUERY FAILED:", error); 
      } finally { 
        setLoading(false); 
      }
    };

    fetchPosts();
  }, [tagSlug, displayTagName]);

  
  return (
    <div className="bg-gray-50 min-h-screen">
       
      <UserDashboardHeader />
      <main className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <button onClick={() => router.back()} className="text-sm font-semibold text-gray-600 hover:text-gray-900 mb-6">
          &larr; Back
        </button>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-8">{displayTagName} Blogs</h1>
        
        {loading && <p className="text-center py-10">Loading posts...</p>}

        {!loading && posts.length === 0 && (
          <div className="text-center py-10">
            <h3 className="text-xl font-semibold text-gray-700">No Posts Found</h3>
            <p className="text-gray-500 mt-2">There are no posts for this category yet.</p>
          </div>
        )}

        {!loading && posts.length > 0 && (
          <div>
            {posts.map(post => (<BlogPostCard key={post.id} post={post} />))}
          </div>
        )}
        
        {/* ... pagination JSX ... */}
        {!loading && posts.length > 0 && (
          <div className="mt-12 flex justify-center items-center space-x-2 text-sm">
            <button className="p-2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500">&lt;</button>
            <button className="p-2 w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 font-bold text-gray-800">1</button>
            <button className="p-2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500">2</button>
            <button className="p-2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500">3</button>
            <span className="text-gray-500">...</span>
            <button className="p-2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500">10</button>
            <button className="p-2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500">&gt;</button>
          </div>
        )}
      </main>
    </div>
  );
}