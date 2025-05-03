import env from './env';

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

export async function getUsers(page: number, size: number): Promise<User[]> {
    return await fetch(
        env.VITE_API_URL + '/admin/users?page=' + page + '&take=' + size,
        {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + localStorage.getItem('jwt'),
            },
        }
    )
        .then((response) => response.json())
        .then((data) => {
            return data['content'] as User[];
        });
}

export async function createUser(_email: string): Promise<string> {
    return await fetch(env.VITE_API_URL + '/admin/users', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + localStorage.getItem('jwt'),
        },
        body: JSON.stringify({
            email: _email,
        }),
    })
        .then((response) => response.json())
        .then((data) => {
            return data['id'] as string;
        });
}

export async function getUser(id: string): Promise<User> {
    return fetch(env.VITE_API_URL + '/admin/users/' + id, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + localStorage.getItem('jwt'),
        },
    })
        .then((response) => response.json())
        .then((data) => {
            return data as User;
        });
}

export async function updateUser(
    id: string,
    details: {
        email?: string;
        activated?: boolean;
        password?: string;
        profile?: {
            displayName?: string;
            bio?: string;
            profileImage?: string | null;
            contact?: string;
            paymentType?: string;
        };
    }
): Promise<void> {
    return await fetch(env.VITE_API_URL + '/admin/users/' + id, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + localStorage.getItem('jwt'),
        },
        body: JSON.stringify(details),
    }).then((response) => {
        if (!response.ok) {
            throw new Error('Failed to update user');
        }
    });
}

export async function deleteUser(_id: string): Promise<void> {
    return await fetch(env.VITE_API_URL + '/admin/users/' + _id, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + localStorage.getItem('jwt'),
        },
    }).then((response) => {
        if (!response.ok) {
            throw new Error('Failed to delete user');
        }
    });
}
