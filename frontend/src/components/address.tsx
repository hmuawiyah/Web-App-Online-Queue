import { LuBuilding2, LuClock, LuPhone, LuMail, LuMapPin } from "react-icons/lu";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface OperationalHour {
    days: string;
    hours: string;
}

interface AddressProps {
    title?: string;
    subtitle?: string;
    address?: string;
    city?: string;
    operationalHours?: OperationalHour[];
    phone?: string;
    email?: string;
}

const Address = ({
    title = "City Service Center",
    subtitle = "Main Branch",
    address = "123 Goverment Plaza",
    city = "Downtown District City, 12345",
    operationalHours = [
        { days: "Monday - Friday", hours: "9.00 - 18.00" },
        { days: "Saturday - Sunday", hours: "10.00 - 18.00" },
    ],
    phone = "(555) 123-456-789",
    email = "help@sample.com",
}: AddressProps) => {
    return (
        <div className='w-full max-w-md'>
            <Card className="bg-gray-100 gap-2">
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center">
                            <LuBuilding2 className="w-7 h-7 text-accent-foreground" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-foreground">{title}</h2>
                            <p className="text-muted-foreground text-sm">{subtitle}</p>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-6 bg-background py-6 mx-4 rounded-lg shadow-md">
                    {/* Address Section */}
                    <div className="flex gap-3 ">
                        <LuMapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="font-medium text-foreground">{address}</p>
                            <p className="text-muted-foreground text-sm">{city}</p>
                        </div>
                    </div>

                    <Separator />

                    {/* Operational Hours Section */}
                    <div className="flex gap-3 ">
                        <LuClock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                            <p className="font-medium text-foreground mb-2">Operational Hours</p>
                            <div className="space-y-1">
                                {operationalHours.map((schedule, index) => (
                                    <div key={index} className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">{schedule.days}</span>
                                        <span className="text-foreground font-medium">{schedule.hours}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Contact Section */}
                    <div className=" space-y-3">
                        <div className="flex items-center gap-3">
                            <LuPhone className="w-5 h-5 text-primary flex-shrink-0" />
                            <a
                                href={`tel:${phone.replace(/[^0-9+]/g, '')}`}
                                className="text-foreground hover:text-primary transition-colors"
                            >
                                {phone}
                            </a>
                        </div>
                        <div className="flex items-center gap-3">
                            <LuMail className="w-5 h-5 text-primary flex-shrink-0" />
                            <a
                                href={`mailto:${email}`}
                                className="text-foreground hover:text-primary transition-colors"
                            >
                                {email}
                            </a>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Address;
