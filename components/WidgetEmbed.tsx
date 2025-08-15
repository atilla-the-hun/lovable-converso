'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner'; // Assuming sonner is used for toasts
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"; // Import Select components

interface WidgetEmbedProps {
    companionId: string;
}

const WidgetEmbed: React.FC<WidgetEmbedProps> = ({ companionId }) => {
    const [script, setScript] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedPlatform, setSelectedPlatform] = useState<string>('html_js'); // Default to HTML/JS

    const generateScript = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/generate-widget-script', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ companionId, platform: selectedPlatform }), // Pass selectedPlatform
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to generate script');
            }

            const data = await response.json();
            setScript(data.script);
            toast.success('Embed script generated successfully!');
        } catch (error: any) {
            console.error('Error generating script:', error);
            toast.error(`Error generating script: ${error.message}`);
            setScript('');
        } finally {
            setLoading(false);
        }
    };

    const copyScript = () => {
        if (script) {
            navigator.clipboard.writeText(script);
            toast.info('Script copied to clipboard!');
        }
    };

    return (
        <div className="p-4 border rounded-lg shadow-sm bg-white">
            <h2 className="text-xl font-semibold mb-4">Generate Embed Widget Script</h2>
            <p className="text-sm text-gray-600 mb-4">
                Click the button below to generate a script that you can embed into any external website.
                This will display a floating chat widget for your companion.
            </p>
            <div className="flex items-center gap-4 mb-4">
                <Select onValueChange={setSelectedPlatform} defaultValue={selectedPlatform}>
                    <SelectTrigger className="w-[180px] border-black">
                        <SelectValue placeholder="Select Platform" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="html_js">Standard HTML/JS</SelectItem>
                        <SelectItem value="nextjs">Next.js</SelectItem>
                        <SelectItem value="react_vite">React/Vite</SelectItem>
                        <SelectItem value="wordpress">WordPress</SelectItem>
                        {/* Add more platforms as needed */}
                    </SelectContent>
                </Select>
                <Button onClick={generateScript} disabled={loading}>
                    {loading ? 'Generating...' : 'Generate Script'}
                </Button>
            </div>

            {script && (
                <div className="mt-6">
                    <h3 className="text-lg font-medium mb-2">Your Embed Script:</h3>
                    <Textarea
                        value={script}
                        readOnly
                        rows={10}
                        className="font-mono text-sm bg-gray-50 p-3 rounded-md resize-none"
                    />
                    <Button onClick={copyScript} className="mt-3 w-full">
                        Copy Script
                    </Button>
                </div>
            )}
        </div>
    );
};

export default WidgetEmbed;
