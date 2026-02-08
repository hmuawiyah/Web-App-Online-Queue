import React from 'react'
import { LuArrowUpRight } from 'react-icons/lu'

const HeroSection = () => {
    return (
        <div className='flex items-center justify-center lg:justify-between w-full mx-0 lg:mx-40'>
            <div className='flex flex-col items-center lg:items-start text-foreground'>
                <p className='text-4xl md:text-6xl text-center lg:text-start w-[300] md:w-[450]'>Smart Queue Management</p>
                <p className='text-base md:text-lg text-center lg:text-start w-[300] md:w-[350] mt-3 md:mt-7'>Skip the physical line. Take a number and relax while we notify you.</p>
            </div>
            <div className='gap-4 hidden lg:flex'>
                <div className='flex flex-col items-end gap-4 mt-15'>
                    <div className='bg-gradient-to-br from-[#FF7B31] via-[#FF8031] to-[#FF9031] w-[200] h-[200] rounded-2xl p-3'>
                        <div className='text-background font-medium text-2xl'>
                            Reduce Queue Time
                        </div>
                        <div className='text-background font-light text-6xl'>
                            75%
                        </div>
                    </div>
                    <div className='bg-blue-200 w-[125] h-[125] rounded-2xl flex items-end text-foreground font-medium text-2xl p-3'>Easy<br />to Use</div>
                </div>
                <div className='flex flex-col gap-4'>
                    <div className='bg-blue-500 w-[200] h-[150] rounded-2xl flex items-end text-background font-medium text-2xl p-3'>Flow<br />Perfected</div>
                    <div className='bg-yellow-100 w-[200] h-[200] rounded-2xl flex flex-col justify-between text-foreground font-medium text-2xl p-3'>
                        <div className='flex justify-end'>
                            <LuArrowUpRight className='size-12!' strokeWidth={1} />
                        </div>
                        <div>
                            Better Time<br />Control
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default HeroSection
