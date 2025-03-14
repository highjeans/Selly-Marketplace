import React, { useState } from 'react';

type ImageProps = React.ImgHTMLAttributes<HTMLImageElement> & {
    forceFallback?: boolean;
    fallback: string | React.ReactNode;
};

const Image = React.forwardRef<HTMLImageElement, ImageProps>(
    ({ src, fallback, forceFallback = false, ...props }, ref) => {
        const [hasError, setHasError] = useState(false);

        if (forceFallback || (hasError && React.isValidElement(fallback))) {
            return fallback;
        }

        return (
            <img
                ref={ref}
                src={
                    hasError
                        ? typeof fallback === 'string'
                            ? fallback
                            : ''
                        : src
                }
                onError={() => setHasError(true)}
                {...props}
            />
        );
    }
);

Image.displayName = 'Image';

export default Image;
