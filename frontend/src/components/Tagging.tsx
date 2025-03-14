import env from '@/lib/env';
import { Paged } from '@/lib/paged';
import { TNewListingData } from '@/pages/listings/new-listing';
import { X } from 'lucide-react';
import React, {
    Reducer,
    ChangeEventHandler,
    KeyboardEventHandler,
    useEffect,
    useState,
    useReducer,
} from 'react';
import { useController, UseControllerProps } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { twMerge } from 'tailwind-merge';
import { z } from 'zod';

// The reducer used to add and remove tags:
type TagReducer = Reducer<
    string[],
    { toAdd: string; key: 'add' } | { removeAt: number; key: 'remove' }
>;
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
type TagsEditorProps = UseControllerProps<TNewListingData>;
export const TagsEditor: React.FC<TagsEditorProps> = (props) => {
    // Allow this element to be used in forms:
    const { field } = useController(props);

    // Wrap the reducer with a function that also sends data up to the form:
    const reducer: TagReducer = (st, action) => {
        const latest = tagEditorReducer(st, action);
        field.onChange(latest);
        return latest;
    };
    // Create state that uses this reducer.
    const [tags, updateTags] = useReducer<TagReducer>(reducer, []);
    // Functionality generator that removes the tag:
    const mkRemove: TagFunctionalityMaker = (_, i) => ({
        key: 'delete',
        ondelete: () => updateTags({ key: 'remove', removeAt: i }),
    });

    // Get the regex used to validate tags from the backend:
    const [regex, setRegex] = useState<RegExp | undefined>(undefined);
    const getRegex = async () => {
        const res = await fetch(env.VITE_API_URL + '/tag/regex');
        if (!res.ok) return; // TODO: Handle Error
        const regexTxt = await res.text();
        setRegex(new RegExp(regexTxt));
    };
    useEffect(() => {
        getRegex();
    }, []);

    // Use the input element as a controlled component:
    const [text, setText] = useState('');
    const controlComponent: ChangeEventHandler<HTMLInputElement> = (e) => {
        e.preventDefault();
        setText(e.currentTarget.value);
    };

    // Fetch recommendations when input changes:
    const [cmpltns, setcmpltns] = useState<string[]>([]);
    const complete = async () => {
        if (text.length === 0) {
            setcmpltns([]);
            return;
        }
        if (!regex) return; // TODO: Handle Error
        const tag = z.object({
            popularity: z.number().gte(1),
            tagName: z.string().regex(regex),
        });
        const res = await fetch(env.VITE_API_URL + `/tag/complete/${text}`);
        if (!res.ok) return; // TODO: Handle Error
        const parsed = Paged(tag).safeParse(await res.json());
        if (!parsed.success) return; // TODO: Handle Error
        setcmpltns(parsed.data.content.map((x) => x.tagName));
    };
    useEffect(() => {
        complete();
    }, [text]);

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

    // Render the list of completions:
    const completionList = cmpltns.map((t, i) => (
        <p
            key={i}
            className="bg-secondary-5 m-1 h-full justify-center rounded-full border px-2 text-xs"
        >
            {t}
        </p>
    ));

    // Output:
    return (
        <>
            <div className="text-primary-1 flex min-h-fit max-w-fit items-center">
                {tags.length === 0 ? undefined : (
                    <TagsViewer tags={tags} mkFunct={mkRemove} />
                )}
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
