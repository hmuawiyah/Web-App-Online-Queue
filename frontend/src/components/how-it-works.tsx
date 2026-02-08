import React from 'react'
import { LuBadgeCheck, LuTicket, LuBell } from 'react-icons/lu'
import { IconType } from 'react-icons'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Separator } from "@/components/ui/separator";

interface StepProps {
    color1: string;
    color2: string;
    Icon: IconType;
    stepNumber: number;
    title: string;
    description: string;
    isLast?: boolean;
}

const HowItWorksStep = ({ color1, color2, Icon, stepNumber, title, description, isLast }: StepProps) => (
    <>
        <div className='flex gap-4'>
            <div className={`flex items-center justify-center w-17 h-fit aspect-square rounded-full ${color1} ${color2}`}>
                <Icon className='size-6!' strokeWidth={1.5} />
            </div>
            <div>
                <p className={`text-xl font-semibold ${color2}`}>{stepNumber}. {title}</p>
                <p className='text-xs md:text-sm w-[200] md:w-[180] lg:w-[180] xl:w-[280]'>{description}</p>
            </div>
        </div>
        {!isLast && <Separator />}
    </>
)

const steps = [
    {
        color1: "bg-[#C2E2FF]",
        color2: "text-[#1475B1]",
        Icon: LuTicket,
        title: 'Take Queue Number',
        description: 'Submit your request to receive an official queue number securely'
    },
    {
        color1: "bg-[#E8DBFF]",
        color2: "text-[#562BA7]",
        Icon: LuBadgeCheck,
        title: 'Ticket Issued',
        description: 'Your queue ticket has been successfully generated and is ready to use'
    },
    {
        color1: "bg-[#FFDBC7]",
        color2: "text-[#762F07]",
        Icon: LuBell,
        title: 'Completed',
        description: 'Please remain seated and wait until your queue number is called'
    }
]

const HowItWorks = () => {
    return (
        <div className='w-full max-w-md'>
            <Card className='bg-gray-100 gap-2'>
                <CardHeader>
                    <CardTitle className='text-2xl font-semibold'>How It Works</CardTitle>
                </CardHeader>
                <CardContent className='flex flex-col gap-6 bg-background py-6 mx-4 rounded-lg shadow-md'>
                    {steps.map((step, index) => (
                        <HowItWorksStep
                            key={index}
                            color1={step.color1}
                            color2={step.color2}
                            Icon={step.Icon}
                            stepNumber={index + 1}
                            title={step.title}
                            description={step.description}
                            isLast={index === steps.length - 1}
                        />
                    ))}
                </CardContent>
            </Card>
        </div>
    )
}

export default HowItWorks

