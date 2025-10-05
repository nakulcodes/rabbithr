export const AtsRoutes = {
    auth: {
        v1: {
            google: '/api/v1/auth/google',
            googleCallback: '/api/v1/auth/google/callback',
            login: '/api/v1/auth/login',
            logout: '/api/v1/auth/logout',
            refreshToken: '/api/v1/auth/refresh-token',
            getCurrentUser: '/api/v1/auth/current-user',
        },
    },
    user: {
        v1: {
            create: '/api/v1/user',
            findAll: '/api/v1/user',
            findOne: '/api/v1/user/:id',
            update: '/api/v1/user/:id',
            delete: '/api/v1/user/:id',
        },
    },
};