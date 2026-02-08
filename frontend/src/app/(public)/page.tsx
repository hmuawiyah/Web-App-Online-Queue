"use client";

import { QueueForm } from "@/components/queue-form";
import { QueueDisplay } from "@/components/queue-display";
import { QueueActions } from "@/components/queue-actions";
import { MyQueueTicket } from "@/components/my-queue-ticket";
import HowItWorks from "@/components/how-it-works";
import HeroSection from "@/components/hero-section";
import Address from "@/components/address";

export default function Home() {

  return (
    <main className="my-5 mx-4 md:mx-7">
      <div className="mt-[48]"></div>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-6 w-full">
          <div className="flex justify-center items-center h-[300px] md:h-[500px] w-full rounded-xl">
            <HeroSection />
          </div>
          <div className="flex justify-center w-full">
            <div className="flex flex-col md:flex-row justify-between w-full gap-4">

              <div className="flex-1 min-w-0 flex flex-col w-full lg:w-[300px] xl:w-[400px] gap-6 ">
                <QueueDisplay />
                <HowItWorks />
              </div>
              <div className="flex-1 min-w-0 flex flex-col lg:flex-row w-full lg:w-[300] xl:w-[400] gap-4">
                <div className="flex flex-col items-center w-full max-w-md">
                  <QueueForm />
                  <MyQueueTicket />
                </div>

                <div className="block lg:hidden">
                  <Address />
                </div>
              </div>

              <div className="flex-1 min-w-0 flex-col lg:flex-row w-full hidden lg:flex">
                <Address />
              </div>

            </div>
          </div>
        </div>
      </div>

    </main>
  );
}
