import { Button } from "@headlessui/react";
import React, { useEffect, useRef, useState } from "react";

export interface ExpandingTextProps {
    text: string,
}
const ExpandingText: React.FC<ExpandingTextProps> = ({ text }) => {
    // is there a need for a state here?
    const [isClamped, setClamped] = useState(false);
    const textRef = useRef<HTMLParagraphElement | null>(null);
    let text_component = <p ref={textRef} className="text-secondary-2 italic line-clamp-2 text-ellipsis ">{text || "No message"}</p>;

    // Check if text is clamped
    useEffect(() => {
        if (textRef.current) {
            setClamped(textRef.current.scrollHeight >
                textRef.current.clientHeight)
        }
    }, []);

    return <>
        {isClamped ? <Button >{text_component}</Button > : text_component}
        <p>{isClamped ? "true" : "false"}</p>
    </>;
}

export default ExpandingText;
