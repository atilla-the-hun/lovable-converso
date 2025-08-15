import {getAllCompanions} from "@/lib/actions/companion.actions";
import CompanionCard from "@/components/CompanionCard";
import {getAssistantTypeColor} from "@/lib/utils";
import SearchInput from "@/components/SearchInput";
import SubjectFilter from "@/components/SubjectFilter";
import AssistantsList from "@/components/AssistantsList";
import Image from "next/image";
import Link from "next/link";

interface SearchParams {
    assistantType?: string;
    topic?: string;
}

const CompanionsLibrary = async ({ searchParams }: { searchParams: SearchParams }) => {
    const awaitedSearchParams = await searchParams;
    const assistantType = awaitedSearchParams.assistantType ? awaitedSearchParams.assistantType : '';
    const topic = awaitedSearchParams.topic ? awaitedSearchParams.topic : '';

    const companions = await getAllCompanions({ assistantType, topic });

    return (
        <main>
            <section className="flex justify-between gap-4 max-sm:flex-col">
                <h1>Assistant Library</h1>
                <button className="btn-primary">
                <Image src="/icons/plus.svg" alt="plus" width={12} height={12}/>
                <Link href="/companions/new">
                    <p>Build a New Assistant</p>
                </Link>
            </button>
                <div className="flex gap-4">
                    <SearchInput />
                    <SubjectFilter />
                </div>
                
            </section>
            <section className="companions-grid">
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
        </main>
    )
}

export default CompanionsLibrary
