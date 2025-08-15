'use server';

import { createSupabaseServerClient } from "@/lib/supabase/server"; // Use server client
import { revalidatePath, unstable_noStore as noStore } from "next/cache";
import { CreateCompanion, GetAllCompanions, Companion, SessionHistoryItem } from '@/types'; // Ensure types are imported, and import SessionHistoryItem

export const createCompanion = async (formData: CreateCompanion) => {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('User not authenticated');
    const authorId = user.id;

    // Destructure formData to separate currentUserId and assistantType from other fields
    const { currentUserId, assistantType, ...restFormData } = formData;

    const { data, error } = await supabase
        .from('companions')
        .insert({
            ...restFormData,
            assistantType: [assistantType], // Ensure assistantType is an array
            author_id: authorId,
        })
        .select();

    if(error || !data) throw new Error(error?.message || 'Failed to create a companion');

    return data[0];
}

export const getAllCompanions = async ({ limit = 10, page = 1, assistantType, topic }: GetAllCompanions) => {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return [];
    }

    let query = supabase.from('companions').select(`
        id,
        name,
        assistantType,
        topic,
        firstMessage,
        author_id
    `).eq('author_id', user.id);

    let assistantTypeArray: string[] = [];
    if (assistantType) {
        if (Array.isArray(assistantType)) {
            assistantTypeArray = assistantType;
        } else {
            assistantTypeArray = [assistantType];
        }
    }

    if(assistantTypeArray.length > 0 && topic) {
        query = query.contains('assistantType', assistantTypeArray)
            .or(`topic.ilike.%${topic}%,name.ilike.%${topic}%`)
    } else if(assistantTypeArray.length > 0) {
        query = query.contains('assistantType', assistantTypeArray)
    } else if(topic) {
        query = query.or(`topic.ilike.%${topic}%,name.ilike.%${topic}%`)
    }

    query = query.range((page - 1) * limit, page * limit - 1);

    const { data: companions, error } = await query;

    if(error) throw new Error(error.message);

    // Fetch bookmarked companion IDs for the current user
    const userId = user?.id;

    let bookmarkedCompanionIds: Set<string> = new Set();
    if (userId) {
        const { data: bookmarksData, error: bookmarksError } = await supabase
            .from('bookmarks')
            .select('companion_id')
            .eq('user_internal_id', userId);

        if (bookmarksError) {
            console.error('Error fetching bookmarks:', bookmarksError.message);
        } else {
            bookmarkedCompanionIds = new Set(bookmarksData.map(bookmark => bookmark.companion_id));
        }
    }

    // Map companions to include the bookmarked status
    const companionsWithBookmarkStatus = companions.map(companion => ({
        ...companion,
        bookmarked: bookmarkedCompanionIds.has(companion.id)
    }));

    return companionsWithBookmarkStatus;
}

export const getCompanion = async (id: string) => {
    const supabase = createSupabaseServerClient();

    const { data, error } = await supabase
        .from('companions')
        .select()
        .eq('id', id);

    if(error || !data || data.length === 0) {
        console.error(error); // Log the error for debugging
        return null; // Return null if there's an error or no data
    }

    return data[0];
}

export const addToSessionHistory = async (companionId: string, userId: string | null, sessionId: string | null) => {
    const supabase = createSupabaseServerClient();

    if (!userId && !sessionId) {
        throw new Error('Either userId or sessionId must be provided for session history.');
    }

    const sessionData: { companion_id: string; user_internal_id?: string; session_id?: string } = {
        companion_id: companionId,
    };

    if (userId) {
        sessionData.user_internal_id = userId;
    } else if (sessionId) {
        sessionData.session_id = sessionId;
    }

    const { data, error } = await supabase.from('session_history')
        .insert(sessionData);

    if(error) {
        console.error('Error adding to session history:', error.message);
        throw new Error(error.message);
    }

    console.log('Successfully added to session history:', data);
    revalidatePath('/my-journey');
    return data;
}

export const getRecentSessions = async () => { // Removed limit parameter
    noStore(); // Ensure this function always fetches fresh data
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
        .from('session_history')
        .select(`
            id,
            created_at,
            user_internal_id,
            companions:companion_id (*)
        `)
        .order('created_at', { ascending: false });

    if(error) throw new Error(error.message);

    // Return all session history items, mapping to SessionHistoryItem type
    return data.map((item: any) => ({ // Use any for initial mapping, then cast
        id: item.id,
        created_at: item.created_at,
        user_internal_id: item.user_internal_id,
        companions: {
            $id: item.companions.id,
            name: item.companions.name,
            assistantType: item.companions.assistantType,
            topic: item.companions.topic,
            firstMessage: item.companions.firstMessage,
            bookmarked: false,
        } as Companion, // Cast to Companion type
    })) as SessionHistoryItem[]; // Cast the entire array to SessionHistoryItem[]
}


export const getUserCompanions = async (userId: string) => {
    const supabase = createSupabaseServerClient();
    const { data: companions, error } = await supabase
        .from('companions')
        .select(`
            id,
            name,
            assistantType,
            topic,
            firstMessage,
            author_id
        `)
        .eq('author_id', userId); // Use author_id

    if(error) throw new Error(error.message);

    // Fetch bookmarked companion IDs for the current user
    let bookmarkedCompanionIds: Set<string> = new Set();
    if (userId) {
        const { data: bookmarksData, error: bookmarksError } = await supabase
            .from('bookmarks')
            .select('companion_id')
            .eq('user_internal_id', userId);

        if (bookmarksError) {
            console.error('Error fetching bookmarks:', bookmarksError.message);
        } else {
            bookmarkedCompanionIds = new Set(bookmarksData.map(bookmark => bookmark.companion_id));
        }
    }

    // Map companions to include the bookmarked status
    const companionsWithBookmarkStatus = companions.map(companion => ({
        $id: companion.id,
        name: companion.name,
        assistantType: companion.assistantType,
        topic: companion.topic,
        firstMessage: companion.firstMessage,
        author_id: companion.author_id,
        bookmarked: bookmarkedCompanionIds.has(companion.id)
    }));

    return companionsWithBookmarkStatus;
}

export const newCompanionPermissions = async () => {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return false; // Not authenticated, no permissions
    }

    const limit = 3; // Default limit for non-pro users (adjust as per your subscription logic)

    const { data, error } = await supabase
        .from('companions')
        .select('id', { count: 'exact' })
        .eq('author_id', user.id); // Use author_id

    if (error) throw new Error(error.message);

    const companionCount = data?.length || 0;

    return companionCount < limit;
}

// Bookmarks
export const addBookmark = async (companionId: string, path: string) => {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const userId = user.id; // Supabase user ID is a UUID

  const { data, error } = await supabase.from("bookmarks").insert({
    companion_id: companionId,
    user_internal_id: userId, // Use user_internal_id
  });
  if (error) {
    throw new Error(error.message);
  }
  revalidatePath(path);
  revalidatePath('/my-journey'); // Revalidate the /my-journey page
  return data;
};

export const removeBookmark = async (companionId: string, path: string) => {
  console.log('removeBookmark function called for companionId:', companionId, 'and path:', path);
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    console.log('User not authenticated in removeBookmark.');
    return;
  }
  const userId = user.id; // Supabase user ID is a UUID
  console.log('User authenticated. userId:', userId);

  console.log('Attempting to delete bookmark for companionId:', companionId, 'userId:', userId);
  const { data, error } = await supabase
    .from("bookmarks")
    .delete()
    .eq("companion_id", companionId)
    .eq("user_internal_id", userId); // Use user_internal_id

  if (error) {
    console.error('Error removing bookmark:', error.message);
    throw new Error(error.message);
  }
  console.log('Bookmark removed successfully. Data:', data);
  revalidatePath('/my-journey'); // Revalidate the /my-journey page
  console.log('Revalidated path: /my-journey');
  return data;
};

// It's almost the same as getUserCompanions, but it's for the bookmarked companions
export const getBookmarkedCompanions = async (userId: string) => {
  noStore(); // Ensure this function always fetches fresh data
  console.log('getBookmarkedCompanions: noStore() called, fetching fresh data.');
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("bookmarks")
    .select(`companions:companion_id (
        id,
        name,
        assistantType,
        topic,
        firstMessage,
        author_id
    )`) // Notice the (*) to get all the companion data
    .eq("user_internal_id", userId); // Use user_internal_id
  if (error) {
    throw new Error(error.message);
  }
  console.log('Raw data from getBookmarkedCompanions query:', data);
  // We don't need the bookmarks data, so we return only the companions
  // Filter out any null or undefined companions that might result from a missing relationship
  const uniqueCompanions: Companion[] = [];
  const seenCompanionIds = new Set<string>();

    // Assuming 'companions' might return an array, take the first element
    (data as any[]).forEach((item: { companions: any | null }) => {
        const companion = item.companions;
        if (companion && companion.id && !seenCompanionIds.has(companion.id)) {
            uniqueCompanions.push({
                $id: companion.id,
                name: companion.name,
                assistantType: companion.assistantType,
                topic: companion.topic,
                firstMessage: companion.firstMessage,
                author_id: companion.author_id,
                bookmarked: true
            });
            seenCompanionIds.add(companion.id);
        }
    });

  console.log('Bookmarked companions:', uniqueCompanions); // Add logging
  return uniqueCompanions;
};

export const updateCompanion = async (companionId: string, companionData: CreateCompanion) => {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('User not authenticated');

    const { currentUserId, assistantType, ...restOfCompanionData } = companionData;

    const { data, error } = await supabase
        .from('companions')
        .update({
            ...restOfCompanionData,
            assistantType: [assistantType],
        })
        .eq('id', companionId)
        .eq('author_id', user.id);

    if (error) {
        console.error('Error updating companion:', error);
        throw new Error(error.message || 'Failed to update companion');
    }

    revalidatePath(`/companions/${companionId}`);
    revalidatePath('/my-journey');
    return data;
};

export const deleteCompanion = async (companionId: string) => {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
        .from('companions')
        .delete()
        .eq('id', companionId)
        .eq('author_id', user.id);

    if (error) {
        console.error('Error deleting companion:', error);
        throw new Error(error.message || 'Failed to delete companion');
    }

    revalidatePath('/my-journey');
    return data;
};
