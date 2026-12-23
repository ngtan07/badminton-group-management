import { useMemo, useState } from 'react';
import { AuthContext } from './auth-context';

// The backend auth module will replace this temporary client-only state in a later phase.
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const value = useMemo(() => ({
        user,
        isAuthenticated: Boolean(user),
        signIn: (account) => setUser(account),
        signOut: () => setUser(null),
    }), [user]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
