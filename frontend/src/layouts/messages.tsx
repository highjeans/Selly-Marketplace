import { useAuth } from "../hooks/useAuth";
import env from "../lib/env";
import { Circle, Loader2 } from "lucide-react";
import { useQuery } from "react-query";
import { NavLink, Outlet } from "react-router";

interface Message {
    id: string,
    sender: {
        id: string,
        fullName: string,
        email: string,
    },
    receiver: {
        id: string,
        fullName: string,
        email: string,
    },
    message: string,
    timestamp: number,
    read: boolean,
    modified: boolean,
};

export default function MessagesLayout() {
    // const { token } = useAuth();
    // const { isLoading, data, error } = useQuery<Message[]>({
    //     queryKey: ['latestMessages'],
    //     queryFn: async () => {
    //         const res = await fetch(env.VITE_API_URL + "/messages/latest", {
    //             headers: {
    //                 Authorization: "Bearer " + token,
    //             },
    //         });
    //         if (!res.ok) throw new Error(`Received Error Code ${res.status}`);
    //         return res.json();
    //     },
    // });
    const isLoading = false;
    const error = undefined;
    const data: Message[] = [
        {
            id: "1",
            sender: {
                id: "1",
                fullName: "Test Name 1",
                email: "test email"
            },
            receiver: {
                id: "1",
                fullName: "Test Name 1",
                email: "test email"
            },
            message: "This is a test message",
            timestamp: Date.now(),
            read: true,
            modified: false,
        },
        {
            id: "2",
            sender: {
                id: "1",
                fullName: "Test Name 2",
                email: "test email"
            },
            receiver: {
                id: "1",
                fullName: "Test Name 2",
                email: "test email"
            },
            message: "This is a test message",
            timestamp: Date.now(),
            read: true,
            modified: false,
        },
        {
            id: "3",
            sender: {
                id: "1",
                fullName: "Test Name 3",
                email: "test email"
            },
            receiver: {
                id: "1",
                fullName: "Test Name 3",
                email: "test email"
            },
            message: "This is a test message",
            timestamp: Date.now(),
            read: false,
            modified: false,
        },
    ]

    if (isLoading) {
        return (
            <div className="flex flex-grow items-center justify-center">
                <Loader2 size="32" className="text-primary-1 animate-spin" />
            </div>
        )
    }

    if (error || !data) {
        return typeof error === "string" ? error : "An error occurred";
    }

    return (
        <div className="flex w-full h-full border border-secondary-1 **:border-secondary-1 p-4 rounded-xl gap-2">
            <div className="flex flex-col border justify-start rounded-md w-120">
                {data.map((message) => (
                    <NavLink key={message.id} to={`/messages/${message.id}`} className="w-full p-2 border-t border-b aria-[current]:ring-2 first:rounded-t-md">
                        <div className="flex justify-between gap-3">
                            <div className="flex flex-col">
                                <span className="text-secondary-1 line-clamp-1 text-wrap text-xl">{message.sender.fullName}</span>
                                <span className="text-secondary-1 line-clamp-1">{message.message}</span>
                            </div>
                            <div className="flex flex-col items-center justify-between py-1">
                                <span className="text-secondary-1">{new Date(message.timestamp).toLocaleTimeString("en-US")}</span>
                                { message.read ? null : <Circle size="16" className="text-red-1 bg-red-1 rounded-full"/> }
                            </div>
                        </div>
                    </NavLink>
                ))}
            </div>
            <div className="h-full border rounded-md w-full p-4 flex flex-col-reverse gap-2">
                <Outlet/>
            </div>
        </div>
    )
}
