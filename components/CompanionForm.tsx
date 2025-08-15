"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {assistantType} from "@/constants";
import {Textarea} from "@/components/ui/textarea";
import { createCompanion, updateCompanion } from "@/lib/actions/companion.actions";
import { redirect } from "next/navigation";
import { Companion } from "@/types";

const formSchema = z.object({
    name: z.string().min(1, { message: 'Assistant is required.' }),
    assistantType: z.string().min(1, { message: 'Assistant is required.' }),
    topic: z.string().min(1, { message: 'Topic is required.' }),
    voice: z.string().min(1, { message: 'Voice is required.' }),
    style: z.string().min(1, { message: 'Style is required.' }),
    firstMessage: z.string().min(1, { message: 'First message is required.' }),
})

interface CompanionFormProps {
    type: "Create" | "Update";
    companion?: Companion;
    companionId?: string;
    userId: string;
}

const CompanionForm = ({ type, companion, companionId, userId }: CompanionFormProps) => {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: companion?.name || '',
            assistantType: Array.isArray(companion?.assistantType) ? companion?.assistantType[0] : companion?.assistantType || '',
            topic: companion?.topic || '',
            voice: companion?.voice || '',
            style: companion?.style || '',
            firstMessage: companion?.firstMessage || '',
        },
    })

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (type === 'Create') {
            const newCompanion = await createCompanion({ ...values, currentUserId: userId });

            if (newCompanion) {
                redirect(`/companions/${newCompanion.id}`);
            } else {
                console.log('Failed to create a companion');
                redirect('/');
            }
        }

        if (type === 'Update') {
            if (!companionId) {
                console.error('Companion ID is missing for update');
                return;
            }

            const updatedCompanion = await updateCompanion(companionId, { ...values, currentUserId: userId });

            if (updatedCompanion) {
                redirect(`/companions/${companionId}`);
            } else {
                console.log('Failed to update a companion');
                redirect('/');
            }
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Assistant name</FormLabel>
                            <FormControl>
                                <Input
                                    placeholder="Enter the assistant name"
                                    {...field}
                                    className="input"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="assistantType"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Assistant type</FormLabel>
                            <FormControl>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    defaultValue={field.value}
                                >
                                    <SelectTrigger className="input capitalize">
                                        <SelectValue placeholder="Select the assistant type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {assistantType.map((assistantType) => (
                                            <SelectItem
                                                value={assistantType}
                                                key={assistantType}
                                                className="capitalize"
                                            >
                                                {assistantType}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>What should the assistant do? Full instructions.</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="You are a helpful customer care assistant for..."
                                    {...field}
                                    className="input"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="voice"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Voice</FormLabel>
                            <FormControl>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    defaultValue={field.value}
                                >
                                    <SelectTrigger className="input">
                                        <SelectValue
                                            placeholder="Select the voice"
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="male">
                                            Male
                                        </SelectItem>
                                        <SelectItem value="female">
                                            Female
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="style"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Style</FormLabel>
                            <FormControl>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    defaultValue={field.value}
                                >
                                    <SelectTrigger className="input">
                                        <SelectValue
                                            placeholder="Select the style"
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="formal">
                                            Formal
                                        </SelectItem>
                                        <SelectItem value="casual">
                                            Casual
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="firstMessage"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Assistant's First Message</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="Ex. Hello! How can I help you today?"
                                    {...field}
                                    className="input"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" className="w-full cursor-pointer">
                    {type === 'Create' ? 'Build Your Assistant' : 'Update Your Assistant'}
                </Button>
            </form>
        </Form>
    )
}

export default CompanionForm
