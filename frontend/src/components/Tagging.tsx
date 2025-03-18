import env from '@/lib/env';
import { HttpError, Paged } from '@/lib/types';
import { NewListingData } from '@/lib/types';
import { X } from 'lucide-react';
import React, {
    Reducer,
    ChangeEventHandler,
    KeyboardEventHandler,
    useState,
    useRef,
} from 'react';
import { useController, UseControllerProps } from 'react-hook-form';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router';
import { twMerge } from 'tailwind-merge';
import { useDebounce } from 'use-debounce';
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
// Render the list of completions:
const CompletionList: React.FC<{ completions?: string[] }> = ({
    completions,
}) => (
    <div className="absolute top-10 z-10 max-w-fit">
        {completions?.map((t, i) => (
            <p
                key={i}
                className="bg-secondary-5 m-1 h-full justify-center rounded-full border px-2 text-xs"
            >
                {t}
            </p>
        ))}
    </div>
);

// Tag editor component:
type TagsEditorProps = UseControllerProps<NewListingData, 'tags'>;
export const TagsEditor: React.FC<TagsEditorProps> = (props) => {
    // Allow this element to be used in forms:
    const { field } = useController(props);

    // Get the regex used to validate tags from the backend:
    const { data: regex } = useQuery<RegExp>({
        queryKey: ['tag', 'regex'],
        queryFn: async () => {
            const res = await fetch(env.VITE_API_URL + '/tag/regex');
            if (!res.ok) throw new HttpError(res.statusText, res.status);
            const regexTxt = await res.text();
            return new RegExp(regexTxt);
        },
    });

    // Use the input element as a controlled component:
    const [text, setText] = useState('');
    const controlComponent: ChangeEventHandler<HTMLInputElement> = (e) => {
        e.preventDefault(); // To allow us to use arrow keys etc
        setText(e.currentTarget.value);
    };

    const textRef = useRef<HTMLInputElement>(null);

    // Fetch recommendations when input stops changing:
    const [textDB] = useDebounce(text, 250);
    const { data: cmps } = useQuery<string[]>({
        queryKey: ['tag', 'complete', textDB],
        queryFn: async () => {
            if (textDB.length === 0 || !regex) {
                return [];
            }
            const tagName = z.string().regex(regex);
            const res = await fetch(env.VITE_API_URL + `/tag/complete/${text}`);
            if (!res.ok) throw new HttpError(res.statusText, res.status);
            const parsed = Paged(tagName).safeParse(await res.json());
            if (!parsed.success) throw new Error('Invalid Tag');
            textRef.current?.focus();
            return parsed.data.content;
        },
    });

    // Functionality generator that removes the tag:
    const updateTags = (action: TagAction) =>
        field.onChange(tagEditorReducer(field.value, action));
    const mkRemove: TagFunctionalityMaker = (_, i) => ({
        key: 'delete',
        ondelete: () => updateTags({ key: 'remove', removeAt: i }),
    });

    // Handle keys being pressed:
    const keyPress: KeyboardEventHandler<HTMLInputElement> = (e) => {
        switch (e.key) {
            case 'Enter':
                e.preventDefault();
                if (!regex?.test(text)) break; // TODO: show they can't
                updateTags({ key: 'add', toAdd: text });
                setText('');
                break;
            default:
                break;
        }
    };

    // Output:
    return (
        <>
            <div className="text-primary-1 flex min-h-fit max-w-fit items-center">
                {field.value.length === 0 ? undefined : (
                    <TagsViewer tags={field.value} mkFunct={mkRemove} />
                )}
                <div className="relative flex flex-col">
                    <input
                        onChange={controlComponent}
                        disabled={field.disabled}
                        value={text}
                        ref={textRef}
                        onBlur={field.onBlur}
                        onKeyDown={keyPress}
                        placeholder="...tag your listing!"
                        className="border-primary-1 m-1 rounded-full border px-2 py-1 text-xs"
                    />
                    <CompletionList completions={cmps} />
                </div>
            </div>
        </>
    );
};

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
