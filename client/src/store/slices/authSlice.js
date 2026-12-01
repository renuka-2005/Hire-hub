import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../lib/api';
const token = localStorage.getItem('cc_token');
const userStr = localStorage.getItem('cc_user');
let parsedUser = null;
try {
    if (userStr && userStr !== 'undefined') {
        parsedUser = JSON.parse(userStr);
    }
} catch {
    localStorage.removeItem('cc_user');
    localStorage.removeItem('cc_token');
}
const initialState = {
    user: parsedUser,
    token: token || null,
    isAuthenticated: !!(token && parsedUser),
    loading: false,
    error: null,
};
export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
    try {
        const { data } = await api.post('/auth/login', credentials);
        localStorage.setItem('cc_token', data.token);
        localStorage.setItem('cc_user', JSON.stringify(data.user));
        return data;
    }
    catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
});
export const register = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
    try {
        const { data } = await api.post('/auth/register', userData);
        localStorage.setItem('cc_token', data.token);
        localStorage.setItem('cc_user', JSON.stringify(data.user));
        return data;
    }
    catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
});
export const getMe = createAsyncThunk('auth/getMe', async (_, { rejectWithValue }) => {
    try {
        const { data } = await api.get('/auth/me');
        localStorage.setItem('cc_user', JSON.stringify(data.user));
        return data;
    }
    catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch user');
    }
});
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            localStorage.removeItem('cc_token');
            localStorage.removeItem('cc_user');
        },
        setUser: (state, action) => {
            state.user = action.payload;
            localStorage.setItem('cc_user', JSON.stringify(action.payload));
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(login.fulfilled, (state, action) => {
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.token = action.payload.token;
        })
            .addCase(login.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        })
            .addCase(register.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(register.fulfilled, (state, action) => {
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.token = action.payload.token;
        })
            .addCase(register.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload;
        })
            .addCase(getMe.fulfilled, (state, action) => {
            state.user = action.payload.user;
        });
    },
});
export const { logout, setUser, clearError } = authSlice.actions;
export default authSlice.reducer;
