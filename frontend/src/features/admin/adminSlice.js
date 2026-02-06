import { createSlice } from '@reduxjs/toolkit';

const adminSlice = createSlice({
    name: 'admin',
    initialState: {
        users: [],
    },
    reducers: {
        setUsers: (state, action) => {
            state.users = action.payload;
        },
        userAdded: (state, action) => {
            state.users.push(action.payload);
        },
        userUpdated: (state, action) => {
            const index = state.users.findIndex((u) => u._id === action.payload._id);
            if (index !== -1) {
                state.users[index] = action.payload;
            }
        },
        
    },
});

export const { setUsers, userAdded, userUpdated } = adminSlice.actions;
export default adminSlice.reducer;
