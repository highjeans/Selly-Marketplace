import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
} from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';

const options = ['hello', 'world'];

const PaymentMethodMenu: React.FC = () => {
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState(options[1]);

    const filteredOptions =
        query === ''
            ? options
            : options.filter((val) => {
                  return val.toLowerCase().includes(query.toLowerCase());
              });

    return (
        <div className="mx-auto h-screen w-52 pt-20">
            <Combobox
                value={selected}
                onChange={(value: string) => setSelected(value)}
                onClose={() => setQuery('')}
            >
                <div className="relative">
                    <ComboboxInput
                        className={clsx(
                            'w-full rounded-lg border-none bg-white/5 py-1.5 pr-8 pl-3 text-sm/6 text-white',
                            'focus:outline-none data-[focus]:outline-2 data-[focus]:-outline-offset-2 data-[focus]:outline-white/25'
                        )}
                        displayValue={(val: string) => val}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                    <ComboboxButton className="group absolute inset-y-0 right-0 px-2.5">
                        <ChevronDown className="size-4 fill-white/60 group-data-[hover]:fill-white" />
                    </ComboboxButton>
                </div>

                <ComboboxOptions
                    anchor="bottom"
                    transition
                    className={clsx(
                        'w-[var(--input-width)] rounded-xl border border-white/5 bg-white/5 p-1 [--anchor-gap:var(--spacing-1)] empty:invisible',
                        'transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0'
                    )}
                >
                    {filteredOptions.map((val: string, ind: number) => (
                        <ComboboxOption
                            key={ind}
                            value={val}
                            className="group flex cursor-default items-center gap-2 rounded-lg px-3 py-1.5 select-none data-[focus]:bg-white/10"
                        >
                            <Check className="invisible size-4 fill-white group-data-[selected]:visible" />
                            <div className="text-sm/6 text-white">{val}</div>
                        </ComboboxOption>
                    ))}
                </ComboboxOptions>
            </Combobox>
        </div>
    );
};

export default PaymentMethodMenu;
