import { twMerge } from 'tailwind-merge';

type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

const Label: React.FC<LabelProps> = ({ className, ...props }) => {
    return (
        <label
            className={twMerge(
                'text-secondary-3 mb-1 block text-sm',
                className
            )}
            {...props}
        />
    );
};

export default Label;
