import { ChevronDown } from 'lucide-react';
import React from 'react';
import Button from '@/components/common/Button';
import {
    FieldValues,
    useController,
    UseControllerProps,
} from 'react-hook-form';
import { twMerge } from 'tailwind-merge';

type EnumLike = Record<string, string | number>;
type DropdownProps<E extends EnumLike, T extends FieldValues> = {
    options: E;
    icons: (variant: keyof E) => React.ReactNode;
    optionClassName?: string;
    buttonClassName?: string;
} & UseControllerProps<T>;

export function Dropdown<E extends EnumLike, T extends FieldValues>(
    props: DropdownProps<E, T>
): React.ReactNode {
    const fmt = (v: keyof E) =>
        v.toString().charAt(0).toUpperCase() +
        v.toString().slice(1).toLowerCase();
    const keys = Object.keys(props.options) as (keyof E)[];
    const initial = keys.find((k) => props.options[k] === props.defaultValue);

    const { field } = useController(props);
    const [isDown, setIsDown] = React.useState(false);
    const dd = React.useRef<HTMLDivElement>(null);
    const [selected, setSelected] = React.useState<keyof E>(
        initial ? initial : keys[0]
    );

    const ShowKey = ({ k }: { k: keyof E }) => (
        <>
            {props.icons(k)}
            <span className="grow-2" />
            {fmt(k)}
        </>
    );
    const showOption = (opt: keyof E, i: number) => {
        const handleSelect = () => {
            field.onChange(props.options[opt]);
            setSelected(opt);
        };
        return (
            <button
                type="button"
                className={twMerge(
                    props.optionClassName,
                    'bg-primary-3 text-primary-2 my-1 flex w-full items-center rounded-lg p-2'
                )}
                onMouseDown={handleSelect}
                key={i}
            >
                <ShowKey k={opt} />
            </button>
        );
    };

    return (
        <>
            <div onBlur={(_) => setIsDown(false)} className="relative">
                <Button
                    className={twMerge(
                        'bg-primary-2 text-primary-3 flex items-center rounded-lg p-2',
                        props.buttonClassName
                    )}
                    onClick={(_) => {
                        setIsDown((b) => !b);
                        dd.current?.focus();
                    }}
                    type="button"
                >
                    {' '}
                    <ShowKey k={selected} />{' '}
                    <ChevronDown className="inline" />{' '}
                </Button >

                <div
                    ref={dd}
                    className={`absolute ml-5 w-fit ${isDown ? '' : 'hidden'}`}
                >
                    {keys.filter((v) => typeof v === 'string').map(showOption)}
                </div>
            </div >
        </>
    );
}
