import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { redirect } from "next/navigation";
import {
  getUserCompanions,
  getBookmarkedCompanions,
} from "@/lib/actions/companion.actions";
import { getUserSessionReports, getUserSessions, getTotalSessionCount } from "@/lib/actions/session.actions"; // Import getTotalSessionCount
import Image from "next/image";
import AssistantsList from "@/components/AssistantsList";
import SessionReportsList from "@/components/SessionReportsList"; // Import the new component
import { createSupabaseServerClient } from '@/lib/supabase/server'; // Import Supabase server client

const Profile = async () => {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser(); // Get user from Supabase

  if (!user) redirect("/sign-in");

  console.log('User ID in my-journey:', user.id);

  const companions = await getUserCompanions(user.id);
  const sessionHistory = await getUserSessions(user.id);
  const totalLessonsCompleted = await getTotalSessionCount(user.id); // Fetch total count of sessions
  const bookmarkedCompanions = await getBookmarkedCompanions(user.id);
  const sessionReports = await getUserSessionReports(user.id);

  // Assuming user_metadata contains first_name, last_name, and avatar_url
  const firstName = user.user_metadata?.first_name || user.email?.split('@')[0] || 'User';
  const lastName = user.user_metadata?.last_name || '';
  const userEmail = user.email || '';
  const userImage = user.user_metadata?.avatar_url || null; // Provide null if missing to prevent empty string src

  return (
    <main className="min-lg:w-3/4">
      <section className="flex justify-between gap-4 max-sm:flex-col items-center">
        <div className="flex gap-4 items-center">
          {userImage ? (
            <Image
              src={userImage}
              alt={firstName}
              width={110}
              height={110}
            />
          ) : (
            <div className="size-[110px] flex items-center justify-center rounded-full bg-gray-200 text-gray-600 text-4xl font-bold">
              {firstName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <h1 className="font-bold text-2xl">
              {firstName} {lastName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {userEmail}
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="border border-black rouded-lg p-3 gap-2 flex flex-col h-fit">
            <div className="flex gap-2 items-center">
              <Image
                src="/icons/check.svg"
                alt="checkmark"
                width={22}
                height={22}
              />
              <p className="text-2xl font-bold">{sessionHistory.length}</p>
            </div>
            <div>Assistant interactions</div>
          </div>
          <div className="border border-black rouded-lg p-3 gap-2 flex flex-col h-fit">
            <div className="flex gap-2 items-center">
              <Image src="/icons/cap.svg" alt="cap" width={22} height={22} />
              <p className="text-2xl font-bold">{companions.length}</p>
            </div>
            <div>Assistants created</div>
          </div>
        </div>
      </section>
      <Accordion type="multiple">
        <AccordionItem value="bookmarks">
          <AccordionTrigger className="text-2xl font-bold">
            Bookmarked Assistants {`(${bookmarkedCompanions.length})`}
          </AccordionTrigger>
          <AccordionContent>
            <AssistantsList
              companions={bookmarkedCompanions}
              title="Bookmarked Assistants"
              currentUserId={user.id}
              showActions={false}
            />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="recent">
          <AccordionTrigger className="text-2xl font-bold">
            Recent Interactions
          </AccordionTrigger>
          <AccordionContent>
            <AssistantsList
              title="Recent Interactions"
              companions={sessionHistory}
              currentUserId={user.id}
              showActions={false}
            />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="companions">
          <AccordionTrigger className="text-2xl font-bold">
            My Assistants {`(${companions.length})`}
          </AccordionTrigger>
          <AccordionContent>
            <AssistantsList title="My Assistants" companions={companions} currentUserId={user.id} showActions={false} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="session-reports">
          <AccordionTrigger className="text-2xl font-bold">
            Interaction Reports {`(${sessionReports.length})`}
          </AccordionTrigger>
          <AccordionContent>
            <SessionReportsList title="Your Interaction Reports" reports={sessionReports} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </main>
  );
};
export default Profile;
