import env from "@/lib/env";
import { useReducer } from "react";

interface SingleMessageProps {
    message: string,
    mine: boolean,
    modified: boolean,
    key: number,
    id: string,
    token: string,
    reload: () => void,
}

export default function SingleMessage({ message, mine, modified, id, token, reload }: SingleMessageProps) {
    const [opened, toggleOpened] = useReducer((x) => !x, false);
                    return (<div
                        className={
                            'flex text-wrap break-words ' +
                            (mine
                                ? '*:bg-primary-2 *:text-primary-4 justify-end'
                                : '*:bg-secondary-5 *:text-secondary-1 justify-start')
                        }
                        onContextMenu={(e) => {
                            if (!mine) return;
                            e.preventDefault();
                            toggleOpened();
                        }}
                    >
                        <span className="max-w-80 rounded-md px-2 py-1 relative">
                            {message + ' '}
                            {modified ? (
                                <span className="text-[0.5rem]">
                                    (modified)
                                </span>
                            ) : null}
                            {opened && <div className="absolute -left-20 top-0 rounded-md z-100 bg-primary-2 flex flex-col">
                                <button onClick={() => {navigator.clipboard.writeText(message)}} className="cursor-pointer rounded-t-md px-2 hover:bg-[rgba(0,0,0,0.3)] py-0.5">Copy Message</button>
                                <button onClick={async () => {
                                    const newMessage = prompt("Enter the new message:");
                                    toggleOpened();
                                    if (newMessage) {
                                        const res = await fetch(env.VITE_API_URL + "/messages/" + id, {
                                            method: "PUT",
                                            headers: {
                                                'Content-Type': 'application/json',
                                                Authorization: 'Bearer ' + token,
                                            },
                                            body: JSON.stringify({
                                                message: newMessage,
                                            }),
                                        });
                                        if (res.status !== 204) {
                                            alert("Could not update message.");
                                        }
                                        else {
                                            alert("Successfully updated message.");
                                            reload();
                                        }
                                    }
                                }} className="cursor-pointer px-2 hover:bg-[rgba(0,0,0,0.3)] py-0.5 border-y border-y-secondary-1">Edit Message</button>
                                <button onClick={async () => {
                                    toggleOpened();
                                    if (confirm("Are you sure you want to delete this message?")) {
                                        const res = await fetch(env.VITE_API_URL + "/messages/" + id, {
                                            method: "DELETE",
                                            headers: {
                                                Authorization: 'Bearer ' + token,
                                            },
                                        });
                                        if (res.status !== 204) {
                                            alert("Could not delete your message.");
                                        }
                                        else {
                                            alert("Successfully deleted your message.");
                                            reload();
                                        }
                                    }
                                }} className="cursor-pointer rounded-b-md px-2 hover:bg-[rgba(0,0,0,0.3)] py-0.5">Delete Message</button>
                            </div> }
                        </span>
                    </div>);
}
