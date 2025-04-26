export type User = {
    id: string;
    email: string;
    roles: string[];
    activated: boolean;
    profile: {
        displayName: string;
        bio: string;
        profileImage: string | null;
        contact: string;
        paymentType: string;
    };
};

export function getUsers(_take: number, _skip: number): Promise<User[]> {
    return Promise.resolve([
        {
            id: '1',
            email: 'test@gmail.com',
            roles: ['ROLE_USER'],
            activated: true,
            profile: {
                displayName: 'Test User',
                bio: 'This is a test user',
                profileImage: null,
                contact: '1234567890',
                paymentType: 'Credit Card',
            },
        },
        {
            id: '2',
            email: 'fred@gmail.com',
            roles: ['ROLE_USER', 'ROLE_ADMIN'],
            activated: true,
            profile: {
                displayName: 'Fred User',
                bio: 'This is a test user',
                profileImage: null,
                contact: '1234567890',
                paymentType: 'Credit Card',
            },
        },
    ] as User[]);
}

export function createUser(_email: string): Promise<string> {
    console.log('Creating user:', _email);
    return Promise.resolve('1');
}

export function getUser(_id: string): Promise<User> {
    return Promise.resolve({
        id: '1',
        email: 'test@gmail.com',
        roles: ['ROLE_USER'],
        activated: true,
        profile: {
            displayName: 'Test User',
            bio: 'This is a test user',
            profileImage: null,
            contact: '1234567890',
            paymentType: 'Credit Card',
        },
    });
}

export function updateUser(
    _id: string,
    _details: {
        email?: string;
        activated?: boolean;
        profile?: {
            displayName?: string;
            bio?: string;
            profileImage?: string | null;
            contact?: string;
            paymentType?: string;
        };
    }
): Promise<void> {
    console.log('Updating user:', _id, _details);
    return Promise.resolve();
}

export function deleteUser(_id: string): Promise<void> {
    console.log('Deleting user:', _id);
    return Promise.resolve();
}
