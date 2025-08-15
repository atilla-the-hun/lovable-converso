import CompanionCard from "@/components/CompanionCard";
import AssistantsList from "@/components/AssistantsList";
import CTA from "@/components/CTA";
import {recentSessions} from "@/constants";
import {getAllCompanions} from "@/lib/actions/companion.actions";
import {getUserSessions} from "@/lib/actions/session.actions"; // Import getUserSessions
import {getAssistantTypeColor} from "@/lib/utils";
import { createSupabaseServerClient } from '@/lib/supabase/server'; // Import Supabase server client

const Page = async () => {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser(); // Get user from Supabase

    const companions = await getAllCompanions({ limit: 3 });
    const sessionHistory = user ? await getUserSessions(user.id) : []; // Fetch sessions only if user is logged in

  return (
    <main>
      <section className="home-section">
        {user && (
          <AssistantsList
              title="Recent interactions"
              companions={sessionHistory}
              
              showActions={false}
              classNames="w-2/3 max-lg:w-full"
          />
        )}
        <CTA isLoggedIn={!!user} />
      </section>
      
      {user && (
        <>
          <h1>Your Assistants</h1>

          <section className="home-section">
            {companions.map((companion) => (
                <CompanionCard
                    key={companion.id}
                    id={companion.id}
                    name={companion.name}
                    topic={companion.topic}
                    assistantType={companion.assistantType}
                    color={getAssistantTypeColor(companion.assistantType[0])}
                    bookmarked={companion.bookmarked}
                />
            ))}
          </section>
        </>
      )}
    </main>
  )
}

export default Page
