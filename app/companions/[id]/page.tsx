import { redirect } from "next/navigation";
import Image from "next/image";
import CompanionComponent from "@/components/CompanionComponent";
import WidgetEmbed from "@/components/WidgetEmbed"; // Import WidgetEmbed
import { getCompanion } from "@/lib/actions/companion.actions";
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getAssistantTypeColor } from "@/lib/utils";

interface CompanionSessionPageProps {
    params: Promise<{ id: string }>;
}

const CompanionSession = async ({ params }: CompanionSessionPageProps) => {
    const { id } = await params;
    const companion = await getCompanion(id);

    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) redirect('/sign-in');
    if (!companion) redirect('/companions'); // Redirect if companion is null or undefined

    const { name, assistantType, title, topic, voice, style, firstMessage } = companion;

    if (!name) redirect('/companions'); // Still redirect if name is missing from a valid companion

    console.log('app/companions/[id]/page.tsx - Passing props to CompanionComponent:');
    console.log('  companionId (id from params):', id);
    console.log('  currentUserId (user.id from Supabase):', user.id);

    // Assuming user_metadata contains first_name and avatar_url
    const userName = user.user_metadata?.first_name || user.email || 'User';
    const userImage = user.user_metadata?.avatar_url || ''; // Provide a default or handle missing image

    return (
        <main>
            <article className="flex rounded-border justify-between p-6 max-md:flex-col">
                <div className="flex items-center gap-2">
                    <div className="size-[72px] flex items-center justify-center rounded-lg max-md:hidden" style={{ backgroundColor: getAssistantTypeColor(Array.isArray(assistantType) ? assistantType[0] : assistantType) }}>
                        <Image src="/icons/language.svg" alt="Assistant Icon" width={35} height={35} />
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <p className="font-bold text-2xl">
                                {name}
                            </p>
                            <div className="assistant-type-badge max-sm:hidden">
                                {assistantType}
                            </div>
                        </div>
                        <p className="text-lg">{topic}</p>
                    </div>
                </div>
            </article>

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
                currentUserId={user.id}
            />

            {/* Add the WidgetEmbed component here */}
            <section className="mt-8">
                <WidgetEmbed companionId={id} />
            </section>
        </main>
    )
}

export default CompanionSession;
