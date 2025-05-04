import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';
import { useAuth } from '@/hooks/useAuth';
import {
    createUser,
    deleteUser,
    getUsers,
    updateUser,
    User,
} from '@/lib/admin';
import {
    Dialog,
    DialogBackdrop,
    DialogPanel,
    DialogTitle,
} from '@headlessui/react';
import { BookText, RefreshCw, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useQueryClient } from 'react-query';
import { Link, Navigate, useSearchParams } from 'react-router';
import { twMerge } from 'tailwind-merge';
import { zPassword } from './auth/signup';
import Avatar from '@/components/common/Avatar';

function CreateUserModal({
    isOpen,
    onClose,
}: {
    isOpen: boolean;
    onClose: () => void;
}) {
    const queryClient = useQueryClient();
    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
    } = useForm({
        defaultValues: {
            email: '',
        },
    });

    const submit = async (data: { email: string }) => {
        try {
            await createUser(data.email);
            queryClient.invalidateQueries(['admin', 'users']);
            onClose();
        } catch {
            setError('root', {
                message: 'Failed to create user',
            });
        }
    };

    return (
        <Dialog open={isOpen} onClose={onClose}>
            <DialogBackdrop className="fixed inset-0 bg-[#00000099] opacity-50" />
            <div className="fixed inset-0 flex items-center justify-center">
                <DialogPanel className="bg-primary-5 w-full max-w-md rounded-lg p-6">
                    <DialogTitle className="text-secondary-1 text-lg font-bold">
                        Create User
                    </DialogTitle>
                    <form className="mt-4 flex flex-col gap-2">
                        <Label htmlFor="email" className="text-secondary-1">
                            Email
                        </Label>
                        <Input
                            type="email"
                            id="email"
                            {...register('email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                    message: 'Invalid email address',
                                },
                            })}
                        />
                        <span className="text-red-1">
                            {errors.email?.message}
                        </span>
                        <div className="flex flex-row gap-2">
                            <Button
                                variant="primary"
                                type="submit"
                                className="mt-4"
                                onClick={handleSubmit(submit)}
                            >
                                Create User
                            </Button>
                            <Button
                                variant="secondary"
                                className="mt-4"
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                        </div>
                    </form>
                </DialogPanel>
            </div>
        </Dialog>
    );
}

function EditUserModal({
    isOpen,
    onClose,
    user,
}: {
    isOpen: boolean;
    onClose: () => void;
    user: User;
}) {
    const queryClient = useQueryClient();
    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
        setError,
    } = useForm({
        defaultValues: {
            email: user.email ?? '',
            password: '',
            activated: user.activated ?? false,
            displayName: user.profile?.displayName ?? '',
            bio: user.profile?.bio ?? '',
            contact: user.profile?.contact ?? '',
            paymentType: user.profile?.paymentType ?? '',
            profileImage: user.profile?.profileImage ?? null,
        },
    });

    const submit = async (data: {
        email: string;
        password: string;
        activated: boolean;
        displayName: string;
        bio: string;
        contact: string;
        paymentType: string;
        profileImage: string | null;
    }) => {
        if (
            data.password &&
            zPassword.safeParse(data.password).success === false
        ) {
            setError('password', {
                message:
                    'Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, one number, and one special character',
            });
            return;
        }
        try {
            await updateUser(user.id, {
                email: data.email,
                password: data.password,
                activated: data.activated,
                profile: {
                    displayName: data.displayName,
                    bio: data.bio,
                    profileImage: data.profileImage,
                    contact: data.contact,
                    paymentType: data.paymentType,
                },
            });
            queryClient.invalidateQueries(['admin', 'users']);
            onClose();
        } catch {
            setError('root', {
                message: 'Failed to update user',
            });
        }
    };

    return (
        <Dialog open={isOpen} onClose={onClose}>
            <DialogBackdrop className="fixed inset-0 bg-[#00000099] opacity-50" />
            <div className="fixed inset-0 flex items-center justify-center">
                <DialogPanel className="bg-primary-5 w-full max-w-md rounded-lg p-6">
                    <DialogTitle className="text-secondary-1 text-lg font-bold">
                        Edit User
                    </DialogTitle>
                    <form
                        className="mt-4 flex flex-col gap-2"
                        onSubmit={handleSubmit(submit)}
                    >
                        <Label htmlFor="email" className="text-secondary-1">
                            Email
                        </Label>
                        <Input
                            type="email"
                            id="email"
                            {...register('email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                    message: 'Invalid email address',
                                },
                            })}
                        />
                        <span className="text-red-1">
                            {errors.email?.message}
                        </span>

                        <Label htmlFor="password" className="text-secondary-1">
                            Password
                        </Label>
                        <Input
                            type="password"
                            id="password"
                            {...register('password')}
                        />
                        <span className="text-red-1">
                            {errors.password?.message}
                        </span>

                        <Label className="text-secondary-1">Activated</Label>
                        <input
                            type="checkbox"
                            {...register('activated')}
                            className="h-4 w-4"
                        />

                        <Label
                            htmlFor="displayName"
                            className="text-secondary-1"
                        >
                            Display Name
                        </Label>
                        <Input id="displayName" {...register('displayName')} />

                        <Label htmlFor="bio" className="text-secondary-1">
                            Bio
                        </Label>
                        <Input id="bio" {...register('bio')} />

                        <Label htmlFor="contact" className="text-secondary-1">
                            Contact
                        </Label>
                        <Input id="contact" {...register('contact')} />

                        <Label
                            htmlFor="paymentType"
                            className="text-secondary-1"
                        >
                            Payment Type
                        </Label>
                        <Input id="paymentType" {...register('paymentType')} />

                        {user.profile?.profileImage && (
                            <div className="mt-4 flex flex-col gap-2">
                                <Label className="text-secondary-1">
                                    Profile Picture
                                </Label>
                                <Avatar
                                    data={user.profile.profileImage}
                                    name={user.profile.displayName}
                                    alt="Profile"
                                    className="h-24 w-24 rounded-full object-cover"
                                />
                                <Button
                                    variant="danger"
                                    className="px-2 py-1"
                                    type="button"
                                    onClick={() => {
                                        console.log('Removing profile image');
                                        setValue('profileImage', '');
                                    }}
                                >
                                    Remove Profile Picture
                                </Button>
                            </div>
                        )}

                        <div className="mt-4 flex flex-row gap-2">
                            <Button
                                variant="primary"
                                type="submit"
                                className="flex-1"
                            >
                                Save Changes
                            </Button>
                            <Button
                                variant="secondary"
                                type="button"
                                onClick={onClose}
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                        </div>
                    </form>
                </DialogPanel>
            </div>
        </Dialog>
    );
}

function DeleteUserModal({
    isOpen,
    onClose,
    user,
}: {
    isOpen: boolean;
    onClose: () => void;
    user: User;
}) {
    const queryClient = useQueryClient();
    return (
        <Dialog open={isOpen} onClose={onClose}>
            <DialogBackdrop className="fixed inset-0 bg-[#00000099] opacity-50" />
            <div className="fixed inset-0 flex items-center justify-center">
                <DialogPanel className="bg-primary-5 w-full max-w-md rounded-lg p-6">
                    <DialogTitle className="text-secondary-1 text-lg font-bold">
                        Delete User
                    </DialogTitle>
                    <div className="text-secondary-1 mt-4">
                        Are you sure you want to delete user{' '}
                        <strong>{user.email}</strong>?
                    </div>
                    <div className="mt-6 flex flex-row gap-2">
                        <Button
                            variant="danger"
                            onClick={async () => {
                                await deleteUser(user.id);
                                queryClient.invalidateQueries([
                                    'admin',
                                    'users',
                                ]);
                                onClose();
                            }}
                            className="flex-1"
                        >
                            Delete
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={onClose}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    );
}

function Admin() {
    const auth = useAuth();
    const isAdmin = auth.user?.roles.indexOf('ROLE_ADMIN') !== -1;

    const [params, setParams] = useSearchParams();
    const page = Number(params.get('page')) || 1;

    const users = useQuery({
        queryKey: ['admin', 'users'],
        queryFn: () => getUsers(page - 1, 10),
        enabled: isAdmin,
    });

    useEffect(() => {
        users.refetch();
    }, [page]);

    const [creatingUser, setCreatingUser] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [deletingUser, setDeletingUser] = useState<User | null>(null);

    if (!isAdmin) return <Navigate to="/" />;
    return (
        <>
            <div className="flex flex-grow flex-col gap-4">
                <div className="flex flex-row justify-between">
                    <Link to="/admin/swagger-ui" aria-label="Go to Swagger UI">
                        <Button
                            variant="primary"
                            className="flex flex-row items-center gap-1 py-0 pr-2 pl-0"
                        >
                            <BookText size={18} className="ml-1" />
                            <span className="my-1">Swagger UI</span>
                        </Button>
                    </Link>
                    <div className="ml-auto flex flex-row gap-2">
                        <Button
                            variant="secondary"
                            onClick={() => users.refetch()}
                            className="flex flex-row items-center gap-1 px-2 py-1"
                        >
                            <RefreshCw className="h-3 w-3" />
                            Refresh
                        </Button>
                        <Button
                            variant="primary"
                            className="flex flex-row items-center gap-1 px-2 py-1"
                            onClick={() => setCreatingUser(true)}
                        >
                            <UserPlus className="h-3 w-3" />
                            Create new user
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="text-secondary-1 w-full table-auto border-collapse">
                        <thead>
                            <tr className="text-left">
                                <th className="px-2 pr-4">ID</th>
                                <th className="py-2 pr-4">Email</th>
                                <th className="py-2 pr-4">Activated</th>
                                <th className="py-2 pr-4">Roles</th>
                                <th className="py-2 pr-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.data?.map((user) => (
                                <tr
                                    key={user.id}
                                    className="odd:bg-[#00000022] even:bg-[#00000011]"
                                >
                                    <td className="px-2 pr-2">{user.id}</td>
                                    <td className="py-2 pr-2">{user.email}</td>
                                    <td className="py-2 pr-2">
                                        {user.activated ? 'Yes' : 'No'}
                                    </td>
                                    <td className="py-2 pr-2">
                                        {user.roles
                                            .sort((a, b) => a.localeCompare(b))
                                            .map((role, idx) => (
                                                <span
                                                    key={idx}
                                                    className={twMerge(
                                                        'mr-1 rounded-md px-2 py-1 text-xs text-[#fff]',
                                                        role === 'ROLE_USER'
                                                            ? 'bg-green-1'
                                                            : 'bg-red-1'
                                                    )}
                                                >
                                                    {role}
                                                </span>
                                            ))}
                                    </td>
                                    <td className="flex flex-row gap-2 py-2 pr-2">
                                        <Button
                                            variant="primary"
                                            className="px-4 py-1"
                                            onClick={() => {
                                                setEditingUser(user);
                                            }}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="danger"
                                            className="px-4 py-1"
                                            onClick={() => {
                                                setDeletingUser(user);
                                            }}
                                        >
                                            Delete
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-auto flex flex-row gap-2">
                    <Button
                        variant="secondary"
                        onClick={() =>
                            setParams({ page: (page - 1).toString() })
                        }
                        className="px-2 py-1"
                        disabled={page <= 1}
                    >
                        Previous
                    </Button>
                    <Button
                        variant="secondary"
                        onClick={() =>
                            setParams({ page: (page + 1).toString() })
                        }
                        className="px-2 py-1"
                        disabled={users.data?.length !== 10}
                    >
                        Next
                    </Button>
                    <span className="text-secondary-1 ml-auto">
                        Page {page}
                    </span>
                </div>
            </div>
            <CreateUserModal
                isOpen={creatingUser}
                onClose={() => setCreatingUser(false)}
            />
            {editingUser && (
                <EditUserModal
                    isOpen={!!editingUser}
                    onClose={() => setEditingUser(null)}
                    user={editingUser}
                />
            )}
            {deletingUser && (
                <DeleteUserModal
                    isOpen={!!deletingUser}
                    onClose={() => setDeletingUser(null)}
                    user={deletingUser}
                />
            )}
        </>
    );
}

export default Admin;
