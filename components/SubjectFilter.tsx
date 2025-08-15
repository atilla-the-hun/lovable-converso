"use client";
import React, { useEffect, useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "./ui/select";
import { assistantType as assistantTypesList } from "@/constants"; // Renamed to avoid conflict
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { formUrlQuery, removeKeysFromUrlQuery } from "@jsmastery/utils";

const SubjectFilter = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const query = searchParams.get("assistantType") || "";

    const [selectedAssistantType, setSelectedAssistantType] = useState(query);

    useEffect(() => {
        let newUrl = "";
        if (selectedAssistantType === "all") {
            newUrl = removeKeysFromUrlQuery({
                params: searchParams.toString(),
                keysToRemove: ["assistantType"],
            });
        } else {
            newUrl = formUrlQuery({
                params: searchParams.toString(),
                key: "assistantType",
                value: selectedAssistantType,
            });
        }
        router.push(newUrl, { scroll: false });
    }, [selectedAssistantType]);

    return (
        <Select onValueChange={setSelectedAssistantType} value={selectedAssistantType}>
            <SelectTrigger className="input capitalize">
                <SelectValue placeholder="Assistant Type" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">All Assistants</SelectItem>
                {assistantTypesList.map((type) => (
                    <SelectItem key={type} value={type} className="capitalize">
                        {type}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};

export default SubjectFilter;
