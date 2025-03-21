import { Button } from '@headlessui/react';
import { ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';

const CollapsibleList: React.FC<{
    title: string;
    collapsed?: boolean;
    list: JSX.Element[];
}> = ({ title, collapsed = false, list }) => {
    // TODO: get fred to review
    const [isCollapsed, setCollapsed] = useState(collapsed);

    return (
        <div>
            <Button
                className="mb-2 flex w-full cursor-pointer flex-row items-center gap-2 rounded-md p-2 transition-all duration-200 ease-in-out hover:backdrop-brightness-95"
                onClick={() => setCollapsed(!isCollapsed)}
            >
                <ChevronDownIcon
                    className={
                        'text-secondary-2 transition-transform duration-200 ease-in-out' +
                        (isCollapsed ? ' -rotate-90' : '')
                    }
                />
                <p className="text-secondary-1 text-3xl font-bold">{title}</p>
            </Button>
            <div className={'mb-2 sm:mx-8 ' + (isCollapsed ? 'hidden' : '')}>
                {list}
            </div>
        </div>
    );
};

export default CollapsibleList;
