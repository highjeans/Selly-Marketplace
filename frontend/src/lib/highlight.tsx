import React from 'react';

function highlight(text: string, toBold: string, hideStart: boolean = false) {
    // If nothing is to be highlighted return unmodified text
    if (toBold.trim().length == 0)
        return [<React.Fragment key={0}>{text}</React.Fragment>];

    const safe = toBold.replace(/[#-.]|[[-^]|[?|{}]/g, '\\$&');
    const regex = new RegExp(safe, 'i');

    const matches = text.split(RegExp(`(${safe})`, 'gi'));

    if (hideStart) {
        const first = matches.findIndex((s) => regex.test(s));
        matches.splice(0, first);
        matches.unshift('...');
    }

    return matches.map((s, i) =>
        regex.test(s) ? (
            <strong className="underline" key={i}>
                {s}
            </strong>
        ) : (
            <span key={i}>{s}</span>
        )
    );
}

export default highlight;
