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
        newComponents.push(
            <React.Fragment key={0}>{components[0]}</React.Fragment>
        );
        for (let i = 1; i < components.length; i++) {
            newComponents.push(
                <React.Fragment key={i}>{seperator}</React.Fragment>
            );
            newComponents.push(
                <React.Fragment key={i + 0.5}>{components[i]}</React.Fragment>
            );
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
