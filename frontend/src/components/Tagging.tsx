import env from '@/lib/env';
import { HttpError, ZPaged } from '@/lib/types/misc';
import { NewListingData } from '@/lib/types/Listing';
import { Ellipsis, X } from 'lucide-react';
import React, { Reducer, ChangeEventHandler, useState, useEffect } from 'react';
import { useController, UseControllerProps } from 'react-hook-form';
import { useInfiniteQuery, useQuery } from 'react-query';
import { useNavigate } from 'react-router';
import { twMerge } from 'tailwind-merge';
import { useDebounce } from 'use-debounce';
import { z } from 'zod';
import Label from './common/Label';
import {
    Combobox,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
} from '@headlessui/react';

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
    | {
          key: 'click';
          onclick?: React.MouseEventHandler & React.KeyboardEventHandler;
      }
    | { key: 'delete'; ondelete: () => void };
type TagFunctionalityMaker = (t: string, i: number) => TagFunctionality;

// The component for a single tag:
type TagProps = {
    text: string;
    functionality: TagFunctionality;
    highlight?: (n: string) => boolean;
};
const Tag: React.FC<TagProps> = ({
    text,
    functionality,
    highlight = (_) => false,
}) => {
    const oc =
        functionality.key === 'click' ? functionality.onclick : undefined;
    const btn =
        functionality.key != 'delete' ? undefined : (
            <X
                width={15}
                height={15}
                onClick={functionality.ondelete}
                className="cursor-pointer"
                aria-label={`Remove tag: ${text}`}
                role="button"
                onKeyDown={(e) => {
                    if (e.key == 'Enter') functionality.ondelete();
                }}
                tabIndex={0}
            />
        );
    const lit = !highlight(text)
        ? ''
        : 'text-primary-3 bg-primary-1 font-bold underline';
    const cursor =
        functionality.key === 'click' ? 'cursor-pointer' : 'cursor-default';
    return (
        <span
            className={twMerge(
                'text-primary-1 bg-primary-3 flex max-w-fit items-center rounded-lg px-2 py-1 text-xs font-medium',
                lit,
                cursor
            )}
            onClick={
                oc &&
                ((e) => {
                    e.stopPropagation();
                    oc(e);
                })
            }
            role={oc ? 'button' : 'listitem'}
            onKeyDown={
                oc &&
                ((e) => {
                    if (e.key == 'Enter') oc(e);
                })
            }
            tabIndex={oc ? 0 : undefined}
        >
            {text}
            {btn}
        </span>
    );
};

// Tag editor component:
type TagsEditorProps = UseControllerProps<NewListingData, 'tags'>;
export const TagsEditor: React.FC<TagsEditorProps> = (props) => {
    // Allow this element to be used in forms:
    const { field } = useController(props);

    // Get the regex used to validate tags from the backend:
    const { data: regex } = useQuery<{ full: RegExp; char: RegExp }>({
        queryKey: ['tag', 'regex'],
        queryFn: async () => {
            const res = await fetch(env.VITE_API_URL + '/tag/regex');
            if (!res.ok) throw new HttpError(res.statusText, res.status);
            const regexTxt = await res.text();
            const char = regexTxt
                .replace(/(?<=\[).*(?=\])/, (m) => '^' + m)
                .replace(/.*(?=\[)|(?<=\]).*/g, '');
            return { full: new RegExp(regexTxt), char: new RegExp(char) };
        },
    });

    // Event handler for the main combobox
    const addTag = (tag: string) => {
        if (!regex?.full.test(tag)) return;
        setText('');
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
    };

    // Functionality generator that removes the tag:
    const updateTags = (action: TagAction) =>
        field.onChange(tagEditorReducer(field.value, action));
    const mkRemove: TagFunctionalityMaker = (_, i) => ({
        key: 'delete',
        ondelete: () => updateTags({ key: 'remove', removeAt: i }),
    });

    // Fetch recommendations when input changes:
    const [textDB] = useDebounce(text, 250);
    const recq = useInfiniteQuery({
        queryKey: ['tag', 'completions'],
        queryFn: async ({ pageParam = 0 }) => {
            if (text.length === 0) {
                return;
            }
            if (!regex) return; // TODO: Handle Error
            const tag = z.string().regex(regex.full);
            const res = await fetch(
                `${env.VITE_API_URL}/tag/complete/${textDB}?page=${pageParam}`
            );
            if (!res.ok) return; // TODO: Handle Error
            const parsed = ZPaged(tag).safeParse(await res.json());
            if (!parsed.success) return; // TODO: Handle Error
            return parsed.data;
        },
        getNextPageParam: (page) =>
            !page || page.last ? undefined : page.number + 1,
    });
    useEffect(() => {
        recq.refetch();
    }, [textDB]);

    let allCompletions =
        recq.data?.pages
            .map((p) => p?.content || [])
            .reduce((l, r) => l.concat(r)) || [];
    if (regex?.full.test(text) && allCompletions.at(0) != text) {
        allCompletions = [text].concat(allCompletions);
    }
    const totalElements = recq.data?.pages.at(0)?.totalElements || 0;
    const [window, setWindow] = useState(0);

    // Output:
    return (
        <div className="text-primary-1 flex min-h-fit max-w-full items-center">
            <Label>
                Tags:
                <Combobox
                    onChange={(v: string) => v && addTag(v)}
                    onClose={() => {
                        setText('');
                        setWindow(0);
                    }}
                    disabled={field.disabled}
                >
                    {({ activeIndex }) => {
                        const handleKeyPress: React.KeyboardEventHandler<
                            HTMLInputElement
                        > = (e) => {
                            if (activeIndex != 2 || recq.isFetching) return;

                            if (
                                e.key === 'ArrowDown' &&
                                window + 5 < totalElements
                            ) {
                                if (recq.hasNextPage) recq.fetchNextPage();
                                setWindow((p) => p + 1);
                                e.preventDefault();
                                return;
                            }
                            if (e.key === 'ArrowUp' && window > 0) {
                                setWindow((p) => p - 1);
                                e.preventDefault();
                                return;
                            }
                        };

                        const handleScroll: React.WheelEventHandler<
                            HTMLUListElement
                        > = (e) => {
                            if (e.deltaY > 0 && window + 5 < totalElements)
                                setWindow((p) => p + 1);
                            if (e.deltaY < 0 && window > 0)
                                setWindow((p) => p - 1);

                            if (
                                !recq.isFetching &&
                                e.deltaY > 0 &&
                                recq.hasNextPage
                            )
                                recq.fetchNextPage();
                        };

                        const MoreTags = ({ show }: { show: boolean }) => (
                            <Ellipsis
                                className={twMerge(
                                    'text-primary-1',
                                    totalElements > 5 && show ? '' : 'hidden'
                                )}
                            />
                        );

                        return (
                            <>
                                <ComboboxInput
                                    as="input"
                                    value={text}
                                    onChange={controlComponent}
                                    className="mx-1 min-w-fit grow border-b"
                                    onKeyDownCapture={handleKeyPress}
                                />
                                <ComboboxOptions
                                    as="ul"
                                    anchor="bottom start"
                                    className="py-1"
                                    onWheelCapture={handleScroll}
                                >
                                    <MoreTags show={window > 0} />
                                    {allCompletions
                                        .slice(window, window + 5)
                                        .map((s, i) => (
                                            <ComboboxOption
                                                key={i}
                                                value={s}
                                                as="li"
                                                className="data-[focus]:*:bg-primary-5 py-0.5 data-[focus]:*:border-1"
                                            >
                                                <Tag
                                                    text={s}
                                                    functionality={{
                                                        key: 'click',
                                                    }}
                                                />
                                            </ComboboxOption>
                                        )) || []}
                                    <MoreTags
                                        show={window + 5 < totalElements}
                                    />
                                </ComboboxOptions>
                            </>
                        );
                    }}
                </Combobox>
            </Label>
            {field.value.length === 0 ? undefined : (
                <div className="w-fit max-w-3/4">
                    <TagsViewer tags={field.value} mkFunct={mkRemove} />
                </div>
            )}
        </div>
    );
};

// View a list of strings as tags:
type TagViewerProps = {
    tags: string[];
    mkFunct?: TagFunctionalityMaker;
    highlight?: (name: string) => boolean;
    isTruncated?: boolean;
};
export const TagsViewer: React.FC<TagViewerProps> = ({
    tags,
    mkFunct,
    highlight = (_) => false,
    isTruncated = false,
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
    return (
        <div className="flex min-h-fit flex-wrap gap-1">
            {tags.map(showTag)}
            {isTruncated && (
                <Ellipsis
                    className="text-secondary-2"
                    aria-label="Tags truncated."
                />
            )}
        </div>
    );
};
