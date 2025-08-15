import { getCompanion } from "@/lib/actions/companion.actions";
import CompanionForm from "@/components/CompanionForm";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const EditCompanionPage = async ({ params }: { params: { id: string } }) => {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    const companion = await getCompanion(params.id);

    if (!user) {
        return <div>You must be logged in to edit a companion.</div>;
    }

    if (!companion || companion.author_id !== user.id) {
        return <div>Companion not found or you do not have permission to edit it.</div>;
    }

    return (
        <main className="min-lg:w-1/3 min-md:w-2/3 items-center justify-center">
            <article className="w-full gap-4 flex flex-col">
                <h1>Edit Assistant</h1>
                <CompanionForm
                    type="Update"
                    companion={companion}
                    companionId={companion.id}
                    userId={user.id}
                />
            </article>
        </main>
    );
};

export default EditCompanionPage;
