import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {cn, getAssistantTypeColor} from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import { Companion, SessionHistoryItem } from "@/types"; // Import Companion and SessionHistoryItem types

interface AssistantsListProps {
    title: string;
    companions?: (Companion | SessionHistoryItem)[]; // Allow both Companion and SessionHistoryItem
    classNames?: string;
    currentUserId?: string;
    showActions?: boolean;
}

const AssistantsList = ({ title, companions, classNames, currentUserId, showActions = true }: AssistantsListProps) => {
    return (
        <article className={cn('companion-list', classNames)}>
            <h2 className="font-bold text-3xl">{title}</h2>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="text-lg w-2/3">AI Assistant</TableHead>
                        <TableHead className="text-lg">Assistant Type</TableHead>
                        {showActions && <TableHead className="text-lg">Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {companions?.map((item, index) => {
                        let currentCompanion: Companion;
                        let key: string;

                        if ('companions' in item && item.companions) { // Check if it's a SessionHistoryItem
                            currentCompanion = item.companions;
                            key = `${title}-${item.id}`; // Use session history ID for unique key
                        } else { // Assume it's a Companion
                            currentCompanion = item as Companion;
                            key = `${title}-${currentCompanion.$id}`; // Use companion $id for unique key
                        }

                        if (!currentCompanion || !currentCompanion.$id || !currentCompanion.name) {
                            console.warn("Skipping malformed companion:", currentCompanion);
                            return null; // Skip rendering if companion or its essential properties are missing
                        }

                        const { $id, assistantType, name, topic, author_id } = currentCompanion;
                        return (
                            <TableRow key={key}>
                                <TableCell>
                                    <Link href={`/companions/${$id}`}>
                                        <div className="flex items-center gap-2">
                                            <div className="size-[72px] flex items-center justify-center rounded-lg max-md:hidden" style={{ backgroundColor: getAssistantTypeColor(Array.isArray(assistantType) ? assistantType[0] : assistantType) }}>
                                                <Image
                                                    src="/icons/language.svg"
                                                    alt="Assistant Icon"
                                                    width={35}
                                                    height={35} />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <p className="font-bold text-2xl">
                                                    {name}
                                                </p>
                                                {'created_at' in item && (
                                                    <p className="text-sm text-muted-foreground">
                                                        {new Date(item.created_at).toLocaleString()}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                </TableCell>
                                <TableCell>
                                    <div className="assistant-type-badge w-fit max-md:text-[16px]">
                                        {assistantType}
                                    </div>
                                </TableCell>
                                {showActions && (
                                    <TableCell>
                                        {author_id === currentUserId && (
                                            <div className="flex gap-2">
                                                <Link href={`/companions/${$id}/edit`}>
                                                    <button className="btn-secondary">Edit</button>
                                                </Link>
                                                <button className="btn-destructive">Delete</button>
                                            </div>
                                        )}
                                    </TableCell>
                                )}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </article>
    )
}

export default AssistantsList;
