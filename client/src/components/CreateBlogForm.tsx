'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebaseconfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { FiUpload, FiCheckCircle, FiEdit3 } from 'react-icons/fi';


const labelStyles = "block text-sm font-medium text-blue-700 mb-1";

const inputStyles = "w-full bg-gray-100 border-transparent rounded-md px-4 py-3 text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500";


const postTags = [
    'Nutrition',
    'Exercise',
    'Reproductive Health',
    'Hygiene',
    'Mental Well Being'
];

interface FormData {
    language: string;
    otherLanguage: string;
    title: string;
    content: string;
    tag: string;
}

export default function CreateBlogForm() {
    const { user } = useAuth();
    const router = useRouter();
    const [formData, setFormData] = useState<FormData>({
        language: 'English',
        otherLanguage: '',
        title: '',
        content: '',
        tag: postTags[0],
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [confirmationData, setConfirmationData] = useState<FormData | null>(null);
    const [statusMessage, setStatusMessage] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (statusMessage) {
            const timer = setTimeout(() => setStatusMessage(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [statusMessage]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            setStatusMessage({ message: 'You must be logged in to publish a post.', type: 'error' });
            return;
        }
        if (!formData.title || !formData.content) {
            setStatusMessage({ message: 'Please fill out the title and blog content.', type: 'error' });
            return;
        }
        if (formData.language === 'Other' && !formData.otherLanguage.trim()) {
            setStatusMessage({ message: 'Please specify the language.', type: 'error' });
            return;
        }
        setIsSubmitting(true);

        const postData = {
            language: formData.language === 'Other' ? formData.otherLanguage.trim() : formData.language,
            Title: formData.title,
            content: formData.content,
            tags: [formData.tag],
            createdBy: user.uid,
            upvote: 0,
            downvote: 0,
            createdAt: serverTimestamp(),
        };

        try {
            await addDoc(collection(db, 'posts'), postData);
            setStatusMessage({ message: 'Blog post published successfully!', type: 'success' });
            setConfirmationData(formData);
            setIsSubmitted(true);
        } catch (error) {
            console.error("Error publishing post: ", error);
            setStatusMessage({ message: 'Failed to publish post. Please try again.', type: 'error' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCreateAnother = () => {
        setIsSubmitted(false);
        setConfirmationData(null);
        setFormData({
            language: 'English',
            otherLanguage: '',
            title: '',
            content: '',
            tag: postTags[0],
        });
    }

    return (
        
        <div className="max-w-3xl mx-auto p-4 sm:p-8 ">
            
            <button
                onClick={() => isSubmitted ? handleCreateAnother() : router.push('/DashBoard')}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800 mb-6 flex items-center"
            >
                &larr; {isSubmitted ? 'Back to Form' : 'Back to Dashboard'}
            </button>
            <div className="fixed inset-0 -z-10 bg-gradient-to-br from-white via-blue-50 to-blue-100" aria-hidden="true" /> 
            <div className="max-w-7xl mt-4 mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 bg-opacity-90 rounded-xl shadow-xl">

            {isSubmitted && confirmationData ? (
                <div className="text-center">
                    <FiCheckCircle className="mx-auto text-6xl text-green-500" />
                    <h1 className="mt-4 text-4xl font-extrabold text-blue-700">Post Published!</h1>
                    <p className="mt-2 text-gray-600">Your post has been successfully created and is now live.</p>
                    <div className="mt-10 p-8 bg-blue-50 rounded-lg border-2 border-blue-200 text-left space-y-4 shadow-sm">
                        <h3 className="text-xl font-bold text-blue-800 border-b pb-2 mb-4">Post Summary</h3>
                        <div>
                            <p className={labelStyles}>Title</p>
                            <p className="text-gray-800 font-semibold">{confirmationData.title}</p>
                        </div>
                        <div>
                            <p className={labelStyles}>Tag</p>
                            <p className="text-gray-800">{confirmationData.tag}</p>
                        </div>
                        <div>
                            <p className={labelStyles}>Content Snippet</p>
                            <p className="text-gray-800 italic">"{confirmationData.content.substring(0, 100)}..."</p>
                        </div>
                    </div>
                    <button onClick={handleCreateAnother} className="mt-8 w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 shadow-md transition-colors">
                        Create Another Post
                    </button>
                </div>
            ) : (
                <>
                    <div className="flex justify-between items-start mb-10">
                        <div>
                            <h1 className="text-4xl font-extrabold text-blue-700">Create a New Post</h1>
                            <p className="mt-2 text-gray-500">Share your knowledge and insights with the community.</p>
                        </div>

                    </div>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="language" className={labelStyles}>Language</label>
                                <div className="relative">
                                    <select
                                        id="language"
                                        name="language"
                                        value={formData.language}
                                        onChange={handleChange}
                                        
                                        className={`${inputStyles} appearance-none pr-10 rounded-full`}
                                    >
                                        <option>English</option>
                                        <option>Spanish</option>
                                        <option>French</option>
                                        <option>Hindi</option>
                                        <option>Other</option>
                                    </select>
                                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                </div>
                                {formData.language === 'Other' && (
                                    <div className="mt-4">
                                        <label htmlFor="otherLanguage" className={labelStyles}>Please Specify Language</label>
                                        <input
                                            type="text"
                                            id="otherLanguage"
                                            name="otherLanguage"
                                            value={formData.otherLanguage}
                                            onChange={handleChange}
                                            placeholder="e.g., Portuguese"
                                            required
                                            className={inputStyles}
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="relative">
                                <label htmlFor="tag" className={labelStyles}>Tag</label>
                                <select
                                    id="tag"
                                    name="tag"
                                    value={formData.tag}
                                    onChange={handleChange}
                                    
                                    className={`${inputStyles} appearance-none pr-10 rounded-full`}
                                >
                                    {postTags.map(tag => <option key={tag}>{tag}</option>)}
                                </select>
                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
                                    </svg>
                                </span>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="title" className={labelStyles}>Title</label>
                            <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} placeholder="e.g., The Role of Exercise in Daily Life" required className={inputStyles} />
                        </div>

                        <div>
                            <label htmlFor="content" className={labelStyles}>Blog Content</label>
                            <textarea id="content" name="content" rows={10} value={formData.content} onChange={handleChange} placeholder="Start writing your amazing blog post here..." required className={inputStyles}></textarea>
                        </div>

                        <div>
                            <button type="submit" disabled={isSubmitting} className="w-full inline-flex items-center gap-2 justify-center py-3 px-6 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400">
                                <FiUpload />
                                {isSubmitting ? 'Publishing...' : 'Publish Post'}
                            </button>
                        </div>
                    </form>
                </>
            )}

            {statusMessage && (
                <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 p-3 px-6 rounded-full text-sm font-semibold shadow-lg transition-opacity duration-300
          ${statusMessage.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                    {statusMessage.message}
                </div>
            )}
        </div>
        </div>
    );
}