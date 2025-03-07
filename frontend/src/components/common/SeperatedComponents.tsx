import React from 'react';
import { twMerge } from 'tailwind-merge';

export interface SeperatedComponentsProps {
    components: React.ReactNode[];
    className?: string;
    separator: React.ReactNode;
}

const defaultSeperator = <p>|</p>;

// this syntax is awful
const SeperatedComponents: React.FC<SeperatedComponentsProps> = ({
    components,
    className = '',
    separator = defaultSeperator,
    ...props
}): React.ReactNode => {
    const seperate = (
        components: React.ReactNode[],
        seperator: React.ReactNode
    ): React.ReactNode => {
        if (components.length < 1) {
            return [];
        }
        const newComponents: React.ReactNode[] = new Array(
            components.length * 2 - 1
        );
        newComponents.push(components[0]);
        for (let i = 1; i < components.length; i++) {
            newComponents.push(seperator);
            newComponents.push(components[i]);
        }
        return newComponents;
    };

    return (
        <div {...props} className={twMerge('flex flex-row gap-2', className)}>
            {seperate(components, separator)}
        </div>
    );
};

export default SeperatedComponents;
