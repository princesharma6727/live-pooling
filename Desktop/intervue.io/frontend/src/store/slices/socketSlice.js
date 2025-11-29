import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  socket: null,
  isConnected: false,
  timeLeft: null,
  studentName: null,
  hasAnswered: false,
  kickedOut: false,
};

const socketSlice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    setSocket: (state, action) => {
      state.socket = action.payload;
    },
    setConnected: (state, action) => {
      state.isConnected = action.payload;
    },
    setTimeLeft: (state, action) => {
      state.timeLeft = action.payload;
    },
    setStudentName: (state, action) => {
      state.studentName = action.payload;
    },
    setHasAnswered: (state, action) => {
      state.hasAnswered = action.payload;
    },
    setKickedOut: (state, action) => {
      state.kickedOut = action.payload;
    },
    resetSocket: (state) => {
      state.socket = null;
      state.isConnected = false;
      state.timeLeft = null;
      state.hasAnswered = false;
      state.kickedOut = false;
    },
  },
});

export const { 
  setSocket, 
  setConnected, 
  setTimeLeft, 
  setStudentName,
  setHasAnswered,
  setKickedOut,
  resetSocket 
} = socketSlice.actions;
export default socketSlice.reducer;


