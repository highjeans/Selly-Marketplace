import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { getUsers } from '@/lib/admin';
import { RefreshCw, UserPlus } from 'lucide-react';
import { useQuery } from 'react-query';
import { Navigate, useSearchParams } from 'react-router';
import { twMerge } from 'tailwind-merge';

function Admin() {
    const auth = useAuth();
    const isAdmin = auth.user?.roles.indexOf('ROLE_ADMIN') !== -1;

    const [params, setParams] = useSearchParams();
    const page = Number(params.get('page')) || 1;

    const users = useQuery({
        queryKey: ['admin', 'users'],
        queryFn: () => getUsers(10 * (page - 1), 10),
        enabled: isAdmin,
    });

    if (!isAdmin) return <Navigate to="/" />;
    return (
        <div className="flex flex-grow flex-col gap-4">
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
                >
                    <UserPlus className="h-3 w-3" />
                    Create new user
                </Button>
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
                        {users.data?.map((user, idx) => (
                            <tr
                                key={user.id}
                                className={
                                    idx % 2 === 0
                                        ? 'bg-[#00000011]'
                                        : 'bg-[#00000022]'
                                }
                            >
                                <td className="px-2 pr-2">{user.id}</td>
                                <td className="py-2 pr-2">{user.email}</td>
                                <td className="py-2 pr-2">
                                    {user.activated ? 'Yes' : 'No'}
                                </td>
                                <td className="py-2 pr-2">
                                    {user.roles.map((role, idx) => (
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
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="danger"
                                        className="px-4 py-1"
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
                    onClick={() => setParams({ page: (page - 1).toString() })}
                    className="px-2 py-1"
                    disabled={page <= 1}
                >
                    Previous
                </Button>
                <Button
                    variant="secondary"
                    onClick={() => setParams({ page: (page + 1).toString() })}
                    className="px-2 py-1"
                >
                    Next
                </Button>
                <span className="text-secondary-1 ml-auto">Page {page}</span>
            </div>
        </div>
    );
}

export default Admin;
