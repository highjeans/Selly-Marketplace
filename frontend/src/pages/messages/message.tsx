import { Send } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useParams } from "react-router";
import { useState } from "react";

interface Message {
    sender: string,
    receiver: string,
    message: string,
    timestamp: number,
    modified: boolean,
}

export default function MessageView() {
    const { user } = useAuth();
    const [newMessage, setNewMessage] = useState("");
    // const { messageId } = useParams();
    const data: Message[] = [
        {
            message: "Message 1",
            sender: "test@example.com",
            receiver: "doesnt matter",
            timestamp: Date.now() - 0,
            modified: false,
        },
        {
            message: "Message 2",
            sender: "test@example.com",
            receiver: "doesnt matter",
            timestamp: Date.now() - 5,
            modified: true,
        },
        {
            message: "Message 3",
            receiver: "test@example.com",
            sender: "doesnt matter",
            timestamp: Date.now() - 10,
            modified: false,
        },
        {
            message: "Message 4",
            receiver: "test@example.com",
            sender: "doesnt matter",
            timestamp: Date.now() - 20,
            modified: true,
        },
    ];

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
