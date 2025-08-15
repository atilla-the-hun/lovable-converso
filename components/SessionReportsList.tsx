'use client';

import React from 'react';
import { SessionReportData } from '@/types';
import { cn } from '@/lib/utils';

interface SessionReportsListProps {
    title: string;
    reports?: SessionReportData[];
    classNames?: string;
}

const SessionReportsList = ({ title, reports, classNames }: SessionReportsListProps) => {
    return (
        <article className={cn('session-reports-list', classNames)}>
            <h2 className="font-bold text-3xl mb-4">{title}</h2>

            {reports && reports.length > 0 ? (
                <div className="grid grid-cols-1 gap-6">
                    {reports.map((report, index) => (
                        <div key={index} id={`session-report-${index}`} className="session-report-item border border-gray-200 rounded-lg p-6 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-semibold">Interaction Report - {new Date(report.session_start_time).toLocaleDateString()}</h3>
                                <span className="text-lg font-bold text-blue-600">Sentiment: {report.user_sentiment}</span>
                            </div>
                            <div className="mb-4">
                                <p className="text-sm text-gray-500">
                                    From: {new Date(report.session_start_time).toLocaleString()} to {new Date(report.session_end_time).toLocaleString()}
                                </p>
                            </div>

                            <div className="mb-4">
                                <h4 className="text-lg font-medium mb-2">Summary:</h4>
                                <p className="bg-gray-50 p-3 rounded-md text-sm">{report.summary}</p>
                            </div>

                            <div className="mb-4">
                                <h4 className="text-lg font-medium mb-2">Key Topics:</h4>
                                <ul className="list-disc list-inside bg-gray-50 p-3 rounded-md text-sm">
                                    {report.key_topics.map((topic, topicIndex) => (
                                        <li key={topicIndex}>{topic}</li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mb-4">
                                <h4 className="text-lg font-medium mb-2">Performance Analysis:</h4>
                                <p className="bg-gray-50 p-3 rounded-md text-sm">{report.performance_analysis}</p>
                            </div>

                            <div className="mb-4">
                                <h4 className="text-lg font-medium mb-2">Transcript:</h4>
                                <div className="bg-gray-50 p-3 rounded-md text-sm">
                                    {report.transcript.map((message, msgIndex) => (
                                        <p key={msgIndex}><strong>{message.role}:</strong> {message.content}</p>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    const reportElement = document.getElementById(`session-report-${index}`);
                                    if (reportElement) {
                                        reportElement.classList.add('print-target');
                                        window.print();
                                        setTimeout(() => {
                                            reportElement.classList.remove('print-target');
                                        }, 1000); // A small delay to ensure print dialog is initiated
                                    }
                                }}
                                className="mt-4 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded cursor-pointer"
                            >
                                Print Report
                            </button>
                            <button
                                onClick={async () => {
                                    console.log('Download PDF button clicked for report index:', index);
                                    const reportElement = document.getElementById(`session-report-${index}`);
                                    if (reportElement) {
                                        console.log('Report element found:', reportElement);
                                        try {
                                            const response = await fetch('/api/generate-pdf', {
                                                method: 'POST',
                                                headers: {
                                                    'Content-Type': 'application/json',
                                                },
                                                body: JSON.stringify({ htmlContent: reportElement.outerHTML }),
                                            });

                                            if (!response.ok) {
                                                const errorData = await response.json();
                                                throw new Error(errorData.error || 'Failed to generate PDF on server');
                                            }

                                            const blob = await response.blob();
                                            const url = window.URL.createObjectURL(blob);
                                            const link = document.createElement('a');
                                            link.href = url;
                                            link.download = `session-report-${new Date(report.session_start_time).toLocaleDateString()}.pdf`;
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);
                                            window.URL.revokeObjectURL(url);
                                            console.log('PDF download initiated via server-side generation.');
                                        } catch (error) {
                                            console.error('Error generating PDF via server:', error);
                                        }
                                    } else {
                                        console.error('Report element not found for index:', index);
                                    }
                                }}
                                className="mt-4 ml-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded cursor-pointer"
                            >
                                Download as PDF
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-gray-500">No session reports available.</p>
            )}
        </article>
    );
};

export default SessionReportsList;
