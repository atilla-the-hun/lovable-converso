'use client';

import React, {useEffect, useRef, useState} from 'react'
import {cn, configureAssistant, getAssistantTypeColor} from "@/lib/utils";
import {vapi} from "@/lib/vapi.sdk";
import useWakeLock from '@/lib/hooks/useWakeLock';
import Image from "next/image";
import Lottie, {LottieRefCurrentProps} from "lottie-react";
import soundwaves from '@/constants/soundwaves.json'
import {addToSessionHistory} from "@/lib/actions/companion.actions";
import { saveSessionReport, generateSessionReport } from '@/lib/actions/session.actions';
import { CompanionComponentProps, SavedMessage, Message } from '@/types';
import { v4 as uuidv4 } from 'uuid'; // Import uuid

enum CallStatus {
    INACTIVE = 'INACTIVE',
    CONNECTING = 'CONNECTING',
    ACTIVE = 'ACTIVE',
    FINISHED = 'FINISHED',
}

const CompanionComponent = ({ companionId, assistantType, topic, name, userName, userImage, style, voice, firstMessage, currentUserId, hideMicrophone }: CompanionComponentProps) => {
    const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [messages, setMessages] = useState<SavedMessage[]>([]);
    const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
    const [showTimeoutPopup, setShowTimeoutPopup] = useState(false);
    const [popupMessage, setPopupMessage] = useState('');

    const lottieRef = useRef<LottieRefCurrentProps>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const transcriptRef = useRef<HTMLDivElement>(null);
    const { requestWakeLock, releaseWakeLock } = useWakeLock();

    console.log('CompanionComponent - Props received:');
    console.log('  companionId:', companionId);
    console.log('  currentUserId:', currentUserId);

    // Define handleDisconnect here to ensure it's in scope for useEffect
    const handleDisconnect = () => {
        setCallStatus(CallStatus.FINISHED)
        vapi.stop()
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        releaseWakeLock();
    }

    useEffect(() => {
        if(lottieRef) {
            if(isSpeaking) {
                lottieRef.current?.play()
            } else {
                lottieRef.current?.stop()
            }
        }
    }, [isSpeaking, lottieRef])

    useEffect(() => {
        const onCallStart = () => {
            // Only request wake lock if a user is logged in (not an anonymous embedded session)
            if (currentUserId) {
                requestWakeLock();
            }
            setCallStatus(CallStatus.ACTIVE);
            setSessionStartTime(new Date());
            setMessages([]); // Clear messages for new session

            console.log('Call started.');
        };

        const onCallEnd = async () => {
            releaseWakeLock();
            setCallStatus(CallStatus.FINISHED);
            
            let sessionToUseId: string | null = currentUserId;
            if (!sessionToUseId) {
                // If no currentUserId, generate a session ID for anonymous session
                sessionToUseId = uuidv4();
                console.log('Generated new anonymous session ID for session end:', sessionToUseId);
            }

            // Only add to session history if a valid identifier exists
            if (sessionToUseId) {
                addToSessionHistory(companionId, currentUserId, sessionToUseId);
            } else {
                console.warn('No userId or sessionId available to add to session history.');
            }

            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }

            // Save comprehensive session report
            if (sessionStartTime && sessionToUseId) { // Ensure sessionIdentifier is present for saving report
                console.log('Attempting to save session report...');
                console.log('companion_id:', companionId);
                console.log('user_id (from currentUserId prop):', currentUserId);
                console.log('session_id (for anonymous):', sessionToUseId);
                console.log('session_start_time:', sessionStartTime.toISOString());
                console.log('session_end_time:', new Date().toISOString());
                console.log('transcript length:', messages.length);

                // Generate the session report using OpenAI
                const generatedReport = await generateSessionReport(messages, companionId);
                console.log('Generated report from OpenAI:', generatedReport);

                await saveSessionReport(
                    {
                        session_start_time: sessionStartTime.toISOString(),
                        session_end_time: new Date().toISOString(),
                        transcript: messages,
                        summary: generatedReport.summary,
                        key_topics: generatedReport.key_topics,
                        performance_analysis: generatedReport.performance_analysis,
                        user_sentiment: generatedReport.user_sentiment,
                    },
                    companionId,
                    currentUserId, // Pass currentUserId
                    sessionToUseId // Pass the generated/determined session ID
                );
            } else {
                console.warn('Session report not saved: sessionStartTime or sessionIdentifier missing.');
            }
        };

        const onMessage = (message: Message) => {
            console.log('Received message:', message);
            if(message.type === 'transcript' && message.transcriptType === 'final') {
                const newMessage= { role: message.role, content: message.transcript}
                setMessages((prev) => [newMessage, ...prev])

                if (message.role === 'assistant') {
                    const cleanedTranscript = message.transcript.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").replace(/\s{2,}/g," ");
                    const triggerPhrase = "goodbye";
                    if (cleanedTranscript.includes(triggerPhrase)) {
                        console.log('Trigger phrase detected. Ending session.');
                        handleDisconnect();
                    }
                }
            }
        };

        const onSpeechStart = () => setIsSpeaking(true);
        const onSpeechEnd = () => setIsSpeaking(false);

        const onError = (error: any) => {
            console.log('VAPI Error:', error);

            const isEjectionError = error.errorMsg && error.errorMsg.includes('Meeting has ended');
            console.log('Is ejection error (checking error.errorMsg):', isEjectionError);

            if (isEjectionError) {
                setPopupMessage('Your session has timed out due to no response. Please restart your session.');
                setShowTimeoutPopup(true);
            }
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        };

        vapi.on('call-start', onCallStart);
        vapi.on('call-end', onCallEnd);
        vapi.on('message', onMessage);
        vapi.on('error', onError);
        vapi.on('speech-start', onSpeechStart);
        vapi.on('speech-end', onSpeechEnd);

        return () => {
            vapi.off('call-start', onCallStart);
            vapi.off('call-end', onCallEnd);
            vapi.off('message', onMessage);
            vapi.off('error', onError);
            vapi.off('speech-start', onSpeechStart);
            vapi.off('speech-end', onSpeechEnd);
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }
    }, [companionId, messages, sessionStartTime, handleDisconnect, currentUserId]);

    useEffect(() => {
        if (transcriptRef.current) {
            transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
        }
    }, [messages]);

    const toggleMicrophone = () => {
        const isMuted = vapi.isMuted();
        vapi.setMuted(!isMuted);
        setIsMuted(!isMuted)
    }

    const handleCall = async () => {
        setCallStatus(CallStatus.CONNECTING)

        const assistantOverrides = {
            variableValues: { assistantType, topic, style },
            clientMessages: ["transcript"],
            serverMessages: [],
        }

        // @ts-expect-error
        vapi.start(configureAssistant(voice, style, firstMessage), assistantOverrides)
    }

    return (
        <section className="flex flex-col h-full"> {/* Changed h-[60vh] to h-full */}
            <section className="flex gap-8 max-sm:flex-col">
                <div className="companion-section">
                    <div className="companion-avatar" style={{ backgroundColor: getAssistantTypeColor(Array.isArray(assistantType) ? assistantType[0] : assistantType)}} >
                        <div
                            className={
                            cn(
                                'absolute transition-opacity duration-1000', callStatus === CallStatus.FINISHED || callStatus === CallStatus.INACTIVE ? 'opacity-1001' : 'opacity-0', callStatus === CallStatus.CONNECTING && 'opacity-100 animate-pulse'
                            )
                        }>
                            <Image src="/icons/language.svg" alt="Assistant Icon" width={150} height={150} className="max-sm:w-fit" />
                        </div>

                        <div className={cn('absolute transition-opacity duration-1000', callStatus === CallStatus.ACTIVE ? 'opacity-100': 'opacity-0')}>
                            <Lottie
                                lottieRef={lottieRef}
                                animationData={soundwaves}
                                autoplay={false}
                                className="companion-lottie"
                            />
                        </div>
                    </div>
                    <p className="font-bold text-2xl">{name}</p>
                </div>

                <div className="user-section">
                    <div className="user-avatar">
                        {userImage ? (
                            <Image src={userImage} alt={userName} width={80} height={80} className="rounded-lg -mt-6" />
                        ) : (
                            <div className="size-[80px] flex items-center justify-center rounded-lg bg-gray-200 text-gray-600 text-2xl font-bold -mt-6">
                                {userName.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <p className="font-bold text-2xl block max-[1030px]:hidden">
                            {userName}
                        </p>
                    </div>
                    {!hideMicrophone && (
                        <button className="btn-mic" onClick={toggleMicrophone} disabled={callStatus !== CallStatus.ACTIVE}>
                            <Image src={isMuted ? '/icons/mic-off.svg' : '/icons/mic-on.svg'} alt="mic" width={36} height={36} className="sm:-mt-6" />
                            <p className="max-sm:hidden">
                                {isMuted ? 'Turn on microphone' : 'Turn off microphone'}
                            </p>
                        </button>
                    )}
                    <button className={cn('rounded-lg py-2 cursor-pointer transition-colors w-full text-white', callStatus ===CallStatus.ACTIVE ? 'bg-red-700' : 'bg-primary', callStatus === CallStatus.CONNECTING && 'animate-pulse')} onClick={callStatus === CallStatus.ACTIVE ? handleDisconnect : handleCall}>
                        {callStatus === CallStatus.ACTIVE
                        ? "End Session"
                        : callStatus === CallStatus.CONNECTING
                            ? 'Connecting'
                        : `Speak to ${name}`
                        }
                    </button>
                </div>
            </section>

            <section className="transcript block flex-1 overflow-hidden"> {/* Added flex-1 and overflow-hidden */}
                <div ref={transcriptRef} className="transcript-message no-scrollbar h-full" style={{ overflowX: 'hidden', wordWrap: 'break-word' }}> {/* Removed overflow-y-auto */}
                    {(() => {
                        const groupedMessages: { role: string; content: string }[] = [];
                        if (messages && messages.length > 0) {
                            // Process messages in chronological order (oldest first)
                            const reversedMessages = [...messages].reverse();

                            reversedMessages.forEach((message) => {
                                if (
                                    groupedMessages.length > 0 &&
                                    groupedMessages[groupedMessages.length - 1].role === message.role
                                ) {
                                    // Same speaker, append content
                                    groupedMessages[groupedMessages.length - 1].content +=
                                        '\n' + message.content; // Add newline for multi-line utterances
                                } else {
                                    // New speaker or first message, add as new entry
                                    groupedMessages.push({ role: message.role, content: message.content });
                                }
                            });
                        }

                        return groupedMessages.map((message, index) => {
                            if (message.role === 'assistant') {
                                return (
                                    <p key={index} className="max-sm:text-sm">
                                        {name.split(' ')[0].replace(/[,.]/g, '')}: {message.content}
                                    </p>
                                );
                            } else {
                                return (
                                    <p key={index} className="text-primary max-sm:text-sm">
                                        {userName}: {message.content}
                                    </p>
                                );
                            }
                        });
                    })()}
                </div>
            </section>

            {showTimeoutPopup && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-sm mx-auto">
                        <h2 className="text-xl font-bold mb-4 text-red-600">Session Timed Out</h2>
                        <p className="text-gray-700 mb-6">{popupMessage}</p>
                        <div className="flex justify-center gap-4">
                            <button
                                onClick={() => {
                                    setShowTimeoutPopup(false);
                                    handleCall(); // Attempt to restart the session
                                }}
                                className="bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary-dark transition-colors"
                            >
                                Restart Intereaction
                            </button>
                            <button
                                onClick={() => setShowTimeoutPopup(false)}
                                className="bg-gray-300 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    )
}

export default CompanionComponent
