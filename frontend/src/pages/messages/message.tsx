import { Loader2, Send } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useParams } from "react-router";
import { useState } from "react";
import { useQuery } from "react-query";
import env from "../../lib/env";

interface Message {
    sender: string,
    receiver: string,
    message: string,
    timestamp: number,
    modified: boolean,
}

export default function MessageView() {
    const { user, token } = useAuth();
    const [newMessage, setNewMessage] = useState("");
    const { recepientId } = useParams();

    const { isLoading, data, error } = useQuery<Message[]>({
        queryKey: ['conversation' + recepientId + user?.email],
        queryFn: async () => {
            const res = await fetch(env.VITE_API_URL + `/messages/conversation?user=${recepientId}`, {
                headers: {
                    Authorization: "Bearer " + token,
                },
            });
            if (!res.ok) throw new Error(`Received Error Code ${res.status}`);
            return res.json();
        }
    });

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
        <>
            <div className="w-full flex gap-4 items-center justify-center pr-2 mt-4">
                <input value={newMessage} onChange={(e) => {setNewMessage(e.target.value)}} className="w-full rounded-full border h-10 px-4 text-secondary-1" />
                <Send size="32" className="text-secondary-1 cursor-pointer" onClick={() => {console.log("Send message")}}/>
            </div>

            {data.map((message, index) => (
                <div key={index} className={"flex w-full " + (message.sender === user?.email ? "justify-end *:bg-primary-2 *:text-primary-4" : "justify-start *:bg-secondary-5 *:text-secondary-1")}>
                <span className="px-2 py-1 rounded-md">{message.message + " "}{message.modified ? <span className="text-[0.5rem]">(modified)</span> : null}</span>

                </div>
            ))}
        </>
    );
}
