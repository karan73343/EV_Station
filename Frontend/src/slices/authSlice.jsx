import { createSlice } from "@reduxjs/toolkit";

const safeGetToken = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
      const parsed = JSON.parse(token);
      return typeof parsed === 'string' ? parsed.replace(/"/g, '') : token.replace(/"/g, '');
    } catch (e) {
      return token.replace(/"/g, '');
    }
  } catch (error) {
    return null;
  }
};

const initialState = {
  signupData: null,
  loading: false,
  token: safeGetToken(),
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialState,
  reducers: {
    setSignupData(state, value) {
      state.signupData = value.payload;
    },
    setLoading(state, value) {
      state.loading = value.payload;
    },
    setToken(state, value) {
      state.token = value.payload;
    },
  },
});

export const { setSignupData, setLoading, setToken } = authSlice.actions;

export default authSlice.reducer;


 