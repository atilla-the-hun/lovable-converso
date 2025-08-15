import CompanionComponent from "@/components/CompanionComponent";
import { getCompanion } from "@/lib/actions/companion.actions";
import { createSupabaseServerClient } from '@/lib/supabase/server';

interface EmbeddedCompanionPageProps {
    params: Promise<{ id: string }>;
}

const EmbeddedCompanionPage = async ({ params }: EmbeddedCompanionPageProps) => {
    const { id } = await params;
    const companion = await getCompanion(id);

    // For embedded companions, we do not require a logged-in user.
    // The CompanionComponent will handle anonymous sessions.
    // We still fetch the user to potentially link sessions if a user is logged in,
    // but it's not a hard requirement for rendering the component.
    const supabase = createSupabaseServerClient();
    const { data: { user } = {} } = await supabase.auth.getUser(); // Destructure with default empty object

    if (!companion) {
        // If companion is not found, redirect to a generic error page or handle gracefully
        // For an embedded context, a simple message or empty div might be better than redirecting
        return <div>Companion not found.</div>;
    }

    const { name, assistantType, topic, voice, style, firstMessage } = companion;

    // Determine currentUserId for session saving.
    // If a user is logged in, use their ID. Otherwise, pass null or a placeholder.
    const currentUserId = user?.id || null;
    const userName = user?.user_metadata?.first_name || user?.email || 'Guest';
    const userImage = user?.user_metadata?.avatar_url || '';

    return (
        <main className="flex items-center justify-center embed-widget-main">
            <CompanionComponent
                companionId={id}
                assistantType={assistantType}
                topic={topic}
                name={name}
                userName={userName}
                userImage={userImage}
                voice={voice}
                style={style}
                firstMessage={firstMessage}
                currentUserId={currentUserId}
                hideMicrophone={true} // Hide microphone for embedded widget
            />
        </main>
    )
}

export default EmbeddedCompanionPage;
