'use server';

import { SavedMessage, SessionReportData, Companion, SessionHistoryItem } from '@/types'; // Import SessionHistoryItem
import { createSupabaseServerClient } from '@/lib/supabase/server'; // Import server client
import openai from '@/lib/openai'; // Import the OpenAI client
import { unstable_noStore as noStore } from 'next/cache'; // Import noStore
import { groupTranscriptMessages } from '@/lib/utils';
import { getCompanion } from '@/lib/actions/companion.actions'; // Import getCompanion

interface OpenAIReportResponse {
    summary: string;
    key_topics: string[];
    performance_analysis: string;
    user_sentiment: string;
}

export const saveSessionReport = async (reportData: SessionReportData, companionId: string, userId: string | null, sessionId: string | null) => {
    console.log('saveSessionReport - Full payload received:');
    console.log('  reportData:', reportData);
    console.log('  companionId:', companionId);

    const supabase = createSupabaseServerClient();

    const companion = await getCompanion(companionId);
    if (!companion) {
        throw new Error('Companion not found for saving session report.');
    }

    const authorId = companion.author_id;
    if (!authorId) {
        throw new Error('Companion author ID not found.');
    }

    const groupedTranscript = groupTranscriptMessages(reportData.transcript);

    const rpcArgs = {
        p_companion_id: companionId,
        p_session_start_time: reportData.session_start_time,
        p_session_end_time: reportData.session_end_time,
        p_transcript: groupedTranscript,
        p_summary: reportData.summary,
        p_key_topics: reportData.key_topics,
        p_performance_analysis: reportData.performance_analysis,
        p_user_sentiment: reportData.user_sentiment,
        p_user_id: userId,
        p_session_id: sessionId,
    };

    console.log('Supabase RPC call arguments:', rpcArgs);

    const { data, error } = await supabase
        .rpc('save_session_report_security_definer', rpcArgs)
        .select();

    if (error) {
        console.error('Error saving session report:', error);
        throw new Error(error.message || 'Failed to save session report');
    }

    return data[0];
};

export const getUserSessionReports = async (userId: string) => {
    const supabase = createSupabaseServerClient();

    // First, get all companions created by this user
    const { data: companionsData, error: companionsError } = await supabase
        .from('companions')
        .select('id')
        .eq('author_id', userId);

    if (companionsError) {
        console.error('Error fetching companions for session reports:', companionsError);
        throw new Error(companionsError.message || 'Failed to fetch companions for session reports');
    }

    const companionIds = companionsData.map(c => c.id);

    if (companionIds.length === 0) {
        return []; // No companions, so no reports
    }

    // Fetch all session reports for the companions created by the user
    const { data, error } = await supabase
        .from('session_reports')
        .select('*')
        .in('companion_id', companionIds)
        .order('session_start_time', { ascending: false });

    if (error) {
        console.error('Error fetching session reports:', error);
        throw new Error(error.message || 'Failed to fetch session reports');
    }

    return data;
};

export const generateSessionReport = async (transcript: SavedMessage[], companionId: string): Promise<Omit<SessionReportData, 'session_start_time' | 'session_end_time' | 'transcript'>> => {
    const groupedTranscript = groupTranscriptMessages(transcript);
    const companion = await getCompanion(companionId);

    if (!companion) {
        throw new Error("Companion not found for generating session report.");
    }

    const prompt = `
You are an AI assistant tasked with analyzing a conversation transcript between an AI Assistant and a User.
The AI Assistant's configured identity is as follows:
- Name: ${companion.name}
- Type: ${companion.assistantType}
- Topic: ${companion.topic}
- Instructions: ${companion.firstMessage}

Your goal is to create a session report by analyzing the entire conversation. Please provide the following in a JSON object:
1.  "summary": A concise, neutral summary of the conversation.
2.  "key_topics": An array of the main topics discussed in the conversation.
3.  "performance_analysis": A constructive analysis of the AI Assistant's performance based on its configured identity and instructions. Did it stay on topic? Was it helpful?
4.  "user_sentiment": An analysis of the User's overall sentiment during the conversation (e.g., "Positive", "Neutral", "Negative").

The transcript is as follows:
${groupedTranscript.map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`).join('\n')}

Please ensure the output is a valid JSON object, and do not include any other text outside the JSON.
`;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4.1-mini-2025-04-14",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" },
            temperature: 0.2,
        });

        const reportContent = response.choices[0].message.content;
        if (!reportContent) {
            throw new Error("OpenAI did not return content for the report.");
        }

        const parsedReport: OpenAIReportResponse = JSON.parse(reportContent);

        // Ensure the parsed report matches the expected structure
        if (
            typeof parsedReport.summary !== 'string' ||
            !Array.isArray(parsedReport.key_topics) ||
            typeof parsedReport.performance_analysis !== 'string' ||
            typeof parsedReport.user_sentiment !== 'string'
        ) {
            throw new Error("OpenAI response format is incorrect.");
        }

        return {
            summary: parsedReport.summary,
            key_topics: parsedReport.key_topics,
            performance_analysis: parsedReport.performance_analysis,
            user_sentiment: parsedReport.user_sentiment,
        };

    } catch (error) {
        console.error('Error generating session report with OpenAI:', error);
        // Return default empty values in case of an error
        return {
            summary: 'Failed to generate summary.',
            key_topics: [],
            performance_analysis: 'Failed to generate performance analysis.',
            user_sentiment: 'N/A',
        };
    }
};

export const getUserSessions = async (userId: string) => {
    noStore(); // Ensure this function always fetches fresh data
    const supabase = createSupabaseServerClient();

    // First, get all companions created by this user
    const { data: companionsData, error: companionsError } = await supabase
        .from('companions')
        .select('id')
        .eq('author_id', userId);

    if (companionsError) {
        console.error('Error fetching companions for user sessions:', companionsError);
        throw new Error(companionsError.message || 'Failed to fetch companions for user sessions');
    }

    const companionIds = companionsData.map(c => c.id);

    // Fetch sessions where companion_id is one of the user's created companions OR user_internal_id is the user's ID
    const { data, error } = await supabase
        .from('session_history')
        .select(`
            id,
            created_at,
            user_internal_id,
            companions:companion_id (*)
        `)
        .or(`user_internal_id.eq.${userId},companion_id.in.(${companionIds.join(',')})`)
        .order('created_at', { ascending: false });

    if(error) throw new Error(error.message);

    // Filter out duplicate sessions if they appear due to the OR condition (e.g., if the creator interacted with their own companion)
    const uniqueSessions = new Map<string, SessionHistoryItem>();
    data.forEach((item: any) => {
        const sessionItem: SessionHistoryItem = {
            id: item.id,
            created_at: item.created_at,
            user_internal_id: item.user_internal_id,
            companions: {
                $id: item.companions.id,
                name: item.companions.name,
                assistantType: item.companions.assistantType,
                topic: item.companions.topic,
                lessonDuration: item.companions.lessonDuration,
                questioningDuration: item.companions.questioningDuration,
                total_duration: item.companions.total_duration,
                bookmarked: false,
            } as Companion,
        };
        uniqueSessions.set(item.id, sessionItem);
    });

    return Array.from(uniqueSessions.values());
}

export const getTotalSessionCount = async (userId: string) => {
    noStore(); // Ensure this function always fetches fresh data
    const supabase = createSupabaseServerClient();
    const { count, error } = await supabase
        .from('session_history')
        .select('*', { count: 'exact', head: true }) // Get exact count without fetching data
        .eq('user_internal_id', userId);

    if (error) {
        console.error('Error fetching total session count:', error);
        throw new Error(error.message || 'Failed to fetch total session count');
    }

    return count || 0;
}
