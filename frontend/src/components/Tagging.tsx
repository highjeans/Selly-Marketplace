import env from '@/lib/env';
import { Paged } from '@/lib/paged';
import { TNewListingData } from '@/pages/listings/new-listing';
import {
    Combobox,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
} from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Reducer, ChangeEventHandler, useEffect, useState } from 'react';
import { useController, UseControllerProps } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { twMerge } from 'tailwind-merge';
import { z } from 'zod';

// The reducer used to add and remove tags:
type TagAction =
    | { toAdd: string; key: 'add' }
    | { removeAt: number; key: 'remove' };
type TagReducer = Reducer<string[], TagAction>;
const tagEditorReducer: TagReducer = (st, action) => {
    if (action.key === 'add') return st.concat(action.toAdd);

    const front = st.slice(0, action.removeAt);
    const rest = st.slice(action.removeAt + 1, st.length);
    return front.concat(rest);
};

// Tags can either be clicked themselves or have a clickable delete button:
type TagFunctionality =
    | { key: 'click'; onclick: React.MouseEventHandler }
    | { key: 'delete'; ondelete: () => void };
type TagFunctionalityMaker = (t: string, i: number) => TagFunctionality;

// The component for a single tag:
type TagProps = {
    text: string;
    functionality: TagFunctionality;
    highlight: (n: string) => boolean;
};
const Tag: React.FC<TagProps> = ({ text, functionality, highlight }) => {
    const oc =
        functionality.key === 'click' ? functionality.onclick : undefined;
    const btn =
        functionality.key != 'delete' ? undefined : (
            <X
                width={15}
                height={15}
                onClick={functionality.ondelete}
                className="cursor-pointer"
            />
        );
    const lit = !highlight(text)
        ? ''
        : 'text-secondary-5 bg-primary-1 font-bold border border-secondary-5 border-5';
    const cursor =
        functionality.key === 'click' ? 'cursor-pointer' : 'cursor-default';
    return (
        <p
            className={twMerge(
                'text-primary-1 bg-secondary-5 flex max-w-fit items-center rounded-full px-2 py-1 text-xs',
                lit,
                cursor
            )}
            onClick={(e) => {
                e.stopPropagation();
                oc?.(e);
            }}
        >
            {text}
            {btn}
        </p>
    );
};

// Tag editor component:
type TagsEditorProps = UseControllerProps<TNewListingData, 'tags'>;
export const TagsEditor: React.FC<TagsEditorProps> = (props) => {
    // Allow this element to be used in forms:
    const { field } = useController(props);

    const updateTags = (action: TagAction) =>
        field.onChange(tagEditorReducer(field.value, action));
    // Functionality generator that removes the tag:
    const mkRemove: TagFunctionalityMaker = (_, i) => ({
        key: 'delete',
        ondelete: () => updateTags({ key: 'remove', removeAt: i }),
    });

    // Get the regex used to validate tags from the backend:
    const [regex, setRegex] = useState<
        { char: RegExp; full: RegExp } | undefined
    >(undefined);
    const getRegex = async () => {
        const res = await fetch(env.VITE_API_URL + '/tag/regex');
        if (!res.ok) return; // TODO: Handle Error
        const regexTxt = await res.text();
        const char = regexTxt
            .replace(/(?<=\[).*(?=\])/, (m) => '^' + m)
            .replace(/.*(?=\[)|(?<=\]).*/g, '');
        setRegex({ char: new RegExp(char), full: new RegExp(regexTxt) });
    };
    useEffect(() => {
        getRegex();
    }, []);

    // Event handler for the main combobox
    const addTag = (tag: string) => {
        if (tag == null || !regex?.full.test(tag)) return;
        updateTags({ key: 'add', toAdd: tag.replace(/-$/, '') });
    };

    // Use the input element as a controlled component:
    const [text, setText] = useState('');
    const controlComponent: ChangeEventHandler<HTMLInputElement> = (e) => {
        const newText = e.currentTarget.value
            .toLowerCase()
            .trimStart()
            .replace(/\s/, '-')
            .replace(regex?.char || '', '')
            .replace(/--$/, '-');
        setText(newText);
        e.currentTarget.value = newText;
    };

    // Fetch recommendations when input changes:
    const [cmpltns, setcmpltns] = useState<string[]>([]);
    const complete = async () => {
        if (text.length === 0) {
            setcmpltns([]);
            return;
        }
        if (!regex) return; // TODO: Handle Error
        const tag = z.string().regex(regex.full);
        const res = await fetch(env.VITE_API_URL + `/tag/complete/${text}`);
        if (!res.ok) return; // TODO: Handle Error
        const parsed = Paged(tag).safeParse(await res.json());
        if (!parsed.success) return; // TODO: Handle Error
        setcmpltns(parsed.data.content);
    };
    useEffect(() => {
        complete();
    }, [text]);

    // Render the list of completions:
    const completionList = cmpltns.map((t, i) => (
        <ComboboxOption
            key={i}
            value={t}
            className="bg-secondary-5 m-1 inline h-full justify-center rounded-full border px-2 text-xs"
        >
            {t}
        </ComboboxOption>
    ));

    const tagNotFound = regex?.full.test(text) ? (
        <ComboboxOption key="new tag" value={text}>
            No tags found!<br></br> Hit enter to create a new tag: "{text}"
        </ComboboxOption>
    ) : text.trim().length == 0 ? undefined : (
        <p>Invalid tag!</p>
    );

    /* const tagNotFound = !regex?.test(text)
        ? undefined
        : <><ComboboxOption key="new tag" value={text}>
            {text}
        </ComboboxOption></> */

    // Output:
    return (
        <>
            <div className="text-primary-1 flex min-h-fit max-w-fit items-center">
                {field.value.length === 0 ? undefined : (
                    <TagsViewer tags={field.value} mkFunct={mkRemove} />
                )}
                <Combobox onChange={addTag} onClose={() => setText('')}>
                    <ComboboxInput onChange={controlComponent} />
                    <ComboboxOptions anchor="bottom">
                        {cmpltns.length > 0 ? completionList : tagNotFound}
                    </ComboboxOptions>
                </Combobox>
            </div>
        </>
    );
};
/*
                <div className="relative flex flex-col">
                    <input
                        onChange={controlComponent}
                        disabled={field.disabled}
                        value={text}
                        onBlur={field.onBlur}
                        onKeyDown={keyPress}
                        placeholder="...tag your listing!"
                        className="border-primary-1 m-1 rounded-full border px-2 py-1 text-xs"
                    />
                    <div className="absolute top-10 max-w-fit">
                        {completionList}
                    </div>
                </div>
*/

// View a list of strings as tags:
type TagViewerProps = {
    tags: string[];
    mkFunct?: TagFunctionalityMaker;
    highlight?: (name: string) => boolean;
};
export const TagsViewer: React.FC<TagViewerProps> = ({
    tags,
    mkFunct,
    highlight = (_) => false,
}) => {
    // Navigate to the search page by default:
    const nav = useNavigate();
    if (mkFunct === undefined) {
        mkFunct = (t, _) => ({
            key: 'click',
            onclick: (_) => nav(`/search/tag/${t}`),
        });
    }
    const showTag = (t: string, i: number) => (
        <Tag
            key={i}
            text={t}
            functionality={mkFunct(t, i)}
            highlight={highlight}
        />
    );
    return <div className="flex min-h-fit gap-1">{tags.map(showTag)}</div>;
};
