"use client"

import React, { useEffect, useState } from 'react'
import ToggleButton from './toggleButton';
import { useWebSocket } from '@/hooks/use-websocket';
import { useQueueStore } from '@/store/queue-store';
import { LuAsterisk } from 'react-icons/lu';
import ConnectionStatus from './connectionStatus';


export default function Header() {

    useWebSocket();
    const { myQueueId, clearMyQueue, setMyQueue } = useQueueStore();
    const [isHydrated, setIsHydrated] = useState(false);

    // Handle hydration mismatch
    useEffect(() => {
        setIsHydrated(true);
    }, []);

    // Verify queue on server to handle resets or expired queues
    useEffect(() => {
        if (isHydrated && myQueueId) {
            const verifyQueue = async () => {
                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/queue/${myQueueId}`);
                    if (res.status === 404) {
                        clearMyQueue();
                    } else if (res.ok) {
                        const data = await res.json();
                        // Clear if status is cancelled or done
                        if (data.status === "cancelled" || data.status === "done") {
                            clearMyQueue();
                        } else {
                            setMyQueue(data.id, data.name, data.number, data.status, data.created_at);
                        }
                    }
                } catch (err) {
                    console.error("Failed to verify queue:", err);
                }
            };
            verifyQueue();
        }
    }, [isHydrated, myQueueId, clearMyQueue, setMyQueue]);

    if (!isHydrated) return null;

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-background">
            <div className="mx-4 md:mx-7">
                <div className="max-w-7xl mx-auto py-2 flex items-center justify-between">
                    <h1 className="text-lg font-normal flex items-center gap-2">
                        <div className='flex items-center'>
                            <div className='bg-[#FF9031] h-[30] w-[30] rounded-md flex items-center justify-center mr-2'>
                                <LuAsterisk className='size-6! text-background' />
                            </div>
                            <span>Online</span>
                            <span className="font-semibold">Queue</span>
                        </div>


                    </h1>

                    <div className='flex items-center gap-2'>
                        <ToggleButton />

                        <ConnectionStatus />
                    </div>
                </div>
            </div>
        </header>
    )
}

