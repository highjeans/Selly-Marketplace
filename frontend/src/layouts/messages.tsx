import { useAuth } from "../hooks/useAuth";
import env from "../lib/env";
import { Circle, CirclePlus, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery } from "react-query";
import { Outlet, useNavigate, useParams } from "react-router";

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
    const navigator = useNavigate()
    const { token, user } = useAuth();
    const { recepientId } = useParams();
    const [newUsersName, setNewUsersName] = useState<string | null>(null);
    const [recipientError, setRecipientError] = useState<string | null>(null);
    const { isLoading, data, error } = useQuery<Message[]>({
        queryKey: ['latestMessages' + user?.email],
        queryFn: async () => {
            const res = await fetch(env.VITE_API_URL + "/messages/latest", {
                headers: {
                    Authorization: "Bearer " + token,
                },
            });
            if (!res.ok) throw new Error(`Received Error Code ${res.status}`);
            return res.json();
        },
    });

    useEffect(() => {
        (async () => {
            if (!recepientId) return;
            const res = await fetch(env.VITE_API_URL + `/users/usersFullName?id=${recepientId}`);
            if (!res.ok) setRecipientError("Could not get users full name.");
            setNewUsersName(await res.text());
        })()
    }, [setNewUsersName, recepientId]);

    if (recipientError) {
        return recipientError
    }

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
        <div className="flex w-full h-full border border-secondary-1 **:border-secondary-1 p-4 rounded-xl gap-2 max-h-108">
            <div className="flex flex-col border justify-start rounded-md w-120 divide-secondary-1">
                {recepientId === undefined || data.map((message) => message.sender.id).includes(recepientId) || data.map((message) => message.receiver.id).includes(recepientId) ? null :
                    <div className="cursor-pointer w-full p-2 border-b">
                        {newUsersName}
                    </div>}
                {data.map((message) => (
                    <div key={message.id} onClick={() => navigator(`/messages/${message.sender.email === user?.email ? message.receiver.id : message.sender.id}`)} className={"cursor-pointer w-full p-2 border-b " + (recepientId === message.sender.id || recepientId === message.receiver.id ? "bg-[rgba(0,0,0,0.15)]" : "hover:bg-[rgba(0,0,0,0.2)]")}>
                        <div className="flex justify-between gap-3">
                            <div className="flex flex-col">
                                <span className="text-secondary-1 line-clamp-1 text-wrap text-xl">{message.sender.email === user?.email ? message.receiver.fullName : message.sender.fullName}</span>
                                <span className="text-secondary-1 line-clamp-1 text-wrap max-w-40">{message.message}</span>
                            </div>
                            <div className="flex flex-col items-center justify-between py-1">
                                <span className="text-secondary-1">{new Date(message.timestamp).toLocaleTimeString("en-US")}</span>
                                { recepientId !== undefined || message.read ? null : <Circle size="16" className="text-red-1 bg-red-1 rounded-full"/> }
                            </div>
                        </div>
                    </div>
                ))}
                <div className="flex justify-center items-center w-[calc(100%-1rem)] h-16 hover:bg-[rgba(0,0,0,0.2)] transition-colors m-2 rounded-md cursor-pointer active:bg-[rgba(0,0,0,0.4)]">
                    <CirclePlus className="text-secondary-1"/>
                </div>
            </div>
            <div className="h-full border rounded-md w-full p-4 flex  gap-2 flex-col justify-end">
                <Outlet/>
            </div>
        </div>
    )
}
