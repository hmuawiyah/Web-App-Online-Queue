import React from 'react'
import { Button } from './ui/button'
import { FiWifi, FiWifiOff } from 'react-icons/fi'
import { useQueueStore } from '@/store/queue-store'

const ConnectionStatus = () => {
    const { isConnected } = useQueueStore();
    return (
        <Button className='cursor-default'>
            <div className="flex items-center gap-2 text-sm">
                {isConnected ? (
                    <>
                        <FiWifi className="text-background" />
                        <span className="hidden md:block text-background">Connected</span>
                    </>
                ) : (
                    <>
                        <FiWifiOff className="text-background" />
                        <span className="hidden md:block text-background">Disconnected</span>
                    </>
                )}
            </div>
        </Button>
    )
}

export default ConnectionStatus
