import { CakeSlice } from 'lucide-react';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useState } from 'react';
import Label from '@/components/common/Label';
import env from '@/lib/env';

function Buttons() {
    const [cake, setCake] = useState(0);

    return (
        <div className="flex flex-col">
            <h1 className="text-secondary-1 text-xl font-bold">Buttons</h1>
            <p className="text-secondary-1">
                You have eaten the cake {cake} times.
            </p>

            <div className="mt-4 flex min-w-[300px] flex-col gap-2">
                <Button variant="primary" onClick={() => setCake(cake + 1)}>
                    <CakeSlice width={16} />
                    Eat me
                </Button>
                <Button variant="secondary" onClick={() => setCake(cake + 1)}>
                    <CakeSlice width={16} />
                    Eat me
                </Button>
                <Button variant="success" onClick={() => setCake(cake + 1)}>
                    <CakeSlice width={16} />
                    Eat me successfully
                </Button>
                <Button variant="danger" onClick={() => setCake(cake + 1)}>
                    <CakeSlice width={16} />
                    Eat me dangerously
                </Button>
                <Button
                    variant="primary"
                    disabled
                    onClick={() => setCake(cake + 1)}
                >
                    <CakeSlice width={16} />
                    You can't eat me
                </Button>
                <Button
                    variant="secondary"
                    disabled
                    onClick={() => setCake(cake + 1)}
                >
                    <CakeSlice width={16} />
                    You can't eat me
                </Button>
                <Button
                    variant="success"
                    disabled
                    onClick={() => setCake(cake + 1)}
                >
                    <CakeSlice width={16} />
                    You can't eat me
                </Button>
                <Button
                    variant="danger"
                    disabled
                    onClick={() => setCake(cake + 1)}
                >
                    <CakeSlice width={16} />
                    You can't eat me
                </Button>
            </div>
        </div>
    );
}

function BirthdayForm() {
    return (
        <div className="flex flex-col gap-2">
            <h1 className="text-secondary-1 text-xl font-bold">
                Application to come to my birthday
            </h1>
            <form className="flex flex-col gap-2">
                <div className="flex flex-col">
                    <Label htmlFor="name">Name</Label>
                    <Input
                        type="text"
                        id="name"
                        name="name"
                        placeholder="John Doe"
                    />
                </div>
                <Button variant="success" className="w-full">
                    Submit
                </Button>
            </form>
        </div>
    );
}

function Index() {
    return (
        <div className="flex flex-col gap-4">
            <h1 className="text-secondary-1">
                Welcome to the component testing land!
            </h1>
            <div className="flex flex-row flex-wrap gap-8">
                <Buttons />
                <BirthdayForm />
                <div className="flex flex-row gap-2">
                    <div className="bg-primary-1 h-8 w-8"></div>
                    <div className="bg-primary-2 h-8 w-8"></div>
                    <div className="bg-primary-3 h-8 w-8"></div>
                    <div className="bg-primary-4 h-8 w-8"></div>
                </div>
            </div>
            {env.VITE_API_URL}
        </div>
    );
}

export default Index;
