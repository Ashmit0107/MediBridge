
"use client";

import { useEffect, useRef, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';

const SIGNALING_SERVER_URL = process.env.NEXT_PUBLIC_SIGNALING_SERVER_URL;

const ICE_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ],
};

const MicOnIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 16 16" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M3.5 6.5A.5.5 0 0 1 4 7v1a4 4 0 0 0 8 0V7a.5.5 0 0 1 1 0v1a5 5 0 0 1-4.5 4.975V15h3a.5.5 0 0 1 0 1h-7a.5.5 0 0 1 0-1h3v-2.025A5 5 0 0 1 3 8V7a.5.5 0 0 1 .5-.5z"></path><path d="M10 8V3a2 2 0 1 0-4 0v5a2 2 0 1 0 4 0zM8 0a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V3a3 3 0 0 0-3-3z"></path></svg>;
const MicOffIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 16 16" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M13 8c0 .564-.094 1.107-.266 1.613l-.814-.814A4.02 4.02 0 0 0 12 8V7a.5.5 0 0 1 1 0v1zm-5 4c.818 0 1.578-.245 2.212-.667l.718.719a4.973 4.973 0 0 1-2.43.923V15h3a.5.5 0 0 1 0 1h-7a.5.5 0 0 1 0-1h3v-2.025A5 5 0 0 1 3 8V7a.5.5 0 0 1 1 0v1a4 4 0 0 0 4 4zm3-9v4.879L5.158 2.038A3.001 3.001 0 0 1 8 0c1.66 0 3 1.34 3 3z"></path><path d="M9.486 10.607 5 6.12V8a2 2 0 0 0 4 0v-1.12l.486.486zM1.343 1.343a.5.5 0 0 1 .707 0l12.122 12.122a.5.5 0 0 1-.707.707L1.343 2.05a.5.5 0 0 1 0-.707z"></path></svg>;
const VideoOnIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 16 16" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M0 5a2 2 0 0 1 2-2h7.5a2 2 0 0 1 1.983 1.738l3.11-1.382A1 1 0 0 1 16 4.269v7.462a1 1 0 0 1-1.406.913l-3.11-1.382A2 2 0 0 1 9.5 13H2a2 2 0 0 1-2-2V5z"></path></svg>;
const VideoOffIcon = () => <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 16 16" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M10.561 8 13.427 10.866a1 1 0 0 1-.563 1.634l-3.11-1.382A2 2 0 0 1 9.5 13H2a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.64l-1.48-1.48A.5.5 0 0 1 6.5 1h8a.5.5 0 0 1 .5.5v8a.5.5 0 0 1-.927.35l-1.48-1.48v.538L10.561 8zM1.5 5.293l-1-1a.5.5 0 0 1 .708-.707l13 13a.5.5 0 0 1-.708.708l-1-1-.22-.22A1.993 1.993 0 0 1 9.5 12H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h4.5l-2 2H1.5v5.707z"></path></svg>;

export default function MeetingPage() { 
    const params = useParams();
    const roomCode = (params?.roomCode ?? "") as string;
    const router = useRouter();

   
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
    const [isMicOn, setIsMicOn] = useState(true);
    const [isCameraOn, setIsCameraOn] = useState(true)

    const socketRef = useRef<Socket | null>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);

    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const init = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: { echoCancellation: true, noiseSuppression: true }
                });
                setLocalStream(stream);
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }



                const socket = io(SIGNALING_SERVER_URL);
                socketRef.current = socket;

                socket.emit('join-room', roomCode);
                setupSocketListeners(socket, stream);

            } catch (error) {
                console.error("Error accessing media devices.", error);
                alert("Failed to access camera/microphone. Please check permissions and try again.");

                router.push('/DashBoard');
            }
        };

        init();

        return () => {
            localStream?.getTracks().forEach(track => track.stop());
            peerConnectionRef.current?.close();
            //socketRef.current?.disconnect();
            if (peerConnectionRef.current) {
                peerConnectionRef.current.close();
                peerConnectionRef.current = null;
            }
            // Disconnect the socket
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };

        
    }, [roomCode, router]);

    const setupSocketListeners = (socket: Socket, stream: MediaStream) => {
        socket.on('peer-joined', ({ peerId }) => {

            createPeerConnectionAndOffer(peerId, stream);
        });


        socket.on('offer', async ({ callerId, sdp }) => {
            console.log(`Received offer from ${callerId}.`);
            createPeerConnectionAndAnswer(callerId, sdp, stream);
        });

        
        socket.on('answer', async ({ calleeId, sdp }) => {
            console.log(`Received answer from ${calleeId}.`);
            if (peerConnectionRef.current && peerConnectionRef.current.signalingState === 'have-local-offer') {
                try {
                    await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
                    console.log("Remote description set successfully!");
                } catch (error) {
                    console.error("Error setting remote description: ", error);
                }
            } else {
                console.warn("Received answer but connection is not in 'have-local-offer' state. Current state:", peerConnectionRef.current?.signalingState);
            }
        });

        socket.on('ice-candidate', ({ sender, candidate }) => {
            if (peerConnectionRef.current && candidate) {
                peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate)).catch(e => console.error("Error adding received ICE candidate", e));
            }
        });

        socket.on('peer-left', () => {
            setRemoteStream(null);
            if (peerConnectionRef.current) {
                peerConnectionRef.current.close();
                peerConnectionRef.current = null;
            }
        });

    };

    const createPeerConnection = (peerId: string, stream: MediaStream) => {
        if (!peerConnectionRef.current || peerConnectionRef.current.connectionState === 'closed') {
            const pc = new RTCPeerConnection(ICE_SERVERS);
            peerConnectionRef.current = pc;
            stream.getTracks().forEach(track => pc.addTrack(track, stream));


            pc.ontrack = (event) => {
                setRemoteStream(event.streams[0]);
                if (remoteVideoRef.current) {
                    remoteVideoRef.current.srcObject = event.streams[0];
                }
            };

            pc.onicecandidate = (event) => {
                if (event.candidate && socketRef.current) {
                    socketRef.current.emit('ice-candidate', {
                        target: peerId,
                        sender: socketRef.current.id,
                        candidate: event.candidate,
                    });
                }
            };
        }
        return peerConnectionRef.current;

    };

    const createPeerConnectionAndOffer = async (peerId: string, stream: MediaStream) => {
        const pc = createPeerConnection(peerId, stream);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socketRef.current?.emit('offer', {
            target: peerId,
            callerId: socketRef.current.id,
            sdp: pc.localDescription
        });
    };

    const createPeerConnectionAndAnswer = async (callerId: string, offerSdp: RTCSessionDescriptionInit, stream: MediaStream) => {
        const pc = createPeerConnection(callerId, stream);
        await pc.setRemoteDescription(new RTCSessionDescription(offerSdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socketRef.current?.emit('answer', {
            target: callerId,
            calleeId: socketRef.current.id,
            sdp: pc.localDescription
        });
    };
    const toggleMic = () => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsMicOn(prev => !prev);
        }
    };
    const toggleCamera = () => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsCameraOn(prev => !prev);
        }
    };

    const handleLeave = () => {
        router.push('/DashBoard');
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
            <h1 className="text-3xl font-bold mb-4">Meeting Room: <span className="text-blue-400">{roomCode}</span></h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-6xl">
                <div className="relative bg-black rounded-lg overflow-hidden shadow-lg border-2 border-gray-700">
                    <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-auto" />
                    <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 px-2 py-1 rounded">You</div>
                </div>
                <div className="relative bg-black rounded-lg overflow-hidden shadow-lg border-2 border-gray-700">
                    {remoteStream ? (
                        <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-auto" />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-400">Waiting for peer...</div>
                    )}
                    <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 px-2 py-1 rounded">Peer</div>
                </div>
            </div>


            
            <div className="mt-8 flex items-center gap-4">
                <button
                    onClick={toggleMic}
                    className={`p-3 rounded-full transition ${isMicOn ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-700 hover:bg-gray-600'}`}
                    aria-label={isMicOn ? 'Mute microphone' : 'Unmute microphone'}
                >
                    {isMicOn ? <MicOnIcon /> : <MicOffIcon />}
                </button>
                <button
                    onClick={toggleCamera}
                    className={`p-3 rounded-full transition ${isCameraOn ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-700 hover:bg-gray-600'}`}
                    aria-label={isCameraOn ? 'Turn off camera' : 'Turn on camera'}
                >
                    {isCameraOn ? <VideoOnIcon /> : <VideoOffIcon />}
                </button>
                <button
                    onClick={handleLeave}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-md transition"
                >
                    Leave Meeting
                </button>
            </div>
        </div>

    );
} 