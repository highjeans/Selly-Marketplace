function ForgotPasswordSuccess() {
    return (
        <div className="flex flex-grow items-center justify-center">
            <div className="my-8 flex w-full max-w-sm flex-col">
                <h1 className="text-secondary-2 text-3xl font-bold">
                    One more step..
                </h1>
                <p className="text-secondary-1">
                    You have started to recover your account. Please check your
                    email to reset your password.
                </p>
                <p className="text-secondary-4 mt-4 italic">
                    You can close this tab now.
                </p>
            </div>
        </div>
    );
}

export default ForgotPasswordSuccess;
