import { setToken } from "../../slices/authSlice";
import { toast } from "react-toastify";
import { setUser, setLoading } from "../../slices/profileSlice";
import { apiConnector } from "../apiconnector";
import { authEndpoints } from "../api";

const {
  LOGIN_API,
  SIGNUP_API,
  RESETPASSTOKEN_API,
  RESETPASSWORD_API,
  LOGOUT_API
} = authEndpoints;


// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
export function signUp(
  scholarNumber,
  accountType,
  firstName,
  lastName,
  email,
  password,
  confirmPassword,
  otp,
  navigate
) {
  return async (dispatch) => {
    const toastId = toast.loading("Creating your account...");
    dispatch(setLoading(true));
    try {
      const response = await apiConnector("POST", SIGNUP_API, {
        user_id: scholarNumber,
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        confirmPassword,
        accountType,
        otp,
      });

      if (!response?.data || !response.data.success) {
        throw new Error(response?.data?.message || "Signup failed");
      }

      toast.dismiss(toastId);
      toast.success("Signup Successful");
      navigate("/login");
    } catch (error) {
      console.error("SIGNUP API ERROR:", error);
      toast.dismiss(toastId);
      toast.error(error.response?.data?.message || error.message || "Signup Failed");
    } finally {
      dispatch(setLoading(false));
    }
  };
}
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
export function login(email, password, navigate) {
  return async (dispatch) => {
    const toastId = toast.loading("Logging in...");
    dispatch(setLoading(true));

    try {
      const response = await apiConnector("POST", LOGIN_API, {
        email,
        password,
      });

      if (!response?.data || !response.data.success) {
        throw new Error(response?.data?.message || "Login failed");
      }
  
      toast.dismiss(toastId);
      toast.success("Login Successful");
      dispatch(setToken(response.data.token));
      
      const userImage = response.data?.user?.image
        ? response.data.user.image
        : `https://api.dicebear.com/5.x/initials/svg?seed=${response.data.user.firstName} ${response.data.user.lastName}`;
      
      dispatch(setUser({ ...response.data.user, image: userImage }));

      localStorage.setItem("token", JSON.stringify(response.data?.token));
      localStorage.setItem("user", JSON.stringify(response.data.user));

      // Navigate based on account type
      if (response.data?.user?.accountType === "USER") {
        navigate("/dashboard/find");
      } else if (response.data?.user?.accountType === "OWNER") {
        navigate("/dashboard/ownerDashboard");
      } else if (response.data?.user?.accountType === "ADMIN") {
        navigate("/dashboard/adminDashboard");
      } else if (response.data?.user?.accountType === "STATIONMASTER") {
        navigate("/dashboard/stationMasterDashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("LOGIN API ERROR:", error);
      toast.dismiss(toastId);
      toast.error(error.response?.data?.message || error.message || "Login Failed");
    } finally {
      dispatch(setLoading(false));
    }
  };
}
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
export function getPasswordResetToken(email, setEmailSent) {
  return async (dispatch) => {
    const toastId = toast.loading("Sending reset email...");
    dispatch(setLoading(true));
    try {
      const response = await apiConnector("POST", RESETPASSTOKEN_API, {
        email,
      });

      if (!response?.data || !response.data.success) {
        throw new Error(response?.data?.message || "Failed to send reset email");
      }

      toast.dismiss(toastId);
      toast.success("Reset Email Sent Successfully");
      setEmailSent(true);
    } catch (error) {
      console.error("RESETPASSTOKEN ERROR:", error);
      toast.dismiss(toastId);
      toast.error(error.response?.data?.message || error.message || "Failed To Send Reset Email");
    } finally {
      dispatch(setLoading(false));
    }
  };
}
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
export function resetPassword(password, confirmPassword, token, navigate) {
  return async (dispatch) => {
    const toastId = toast.loading("Resetting password...");
    dispatch(setLoading(true));
    try {
      if (password !== confirmPassword) {
        throw new Error("Passwords do not match");
      }

      const response = await apiConnector("POST", RESETPASSWORD_API, {
        password,
        confirmPassword,
        token,
      });

      if (!response?.data || !response.data.success) {
        throw new Error(response?.data?.message || "Failed to reset password");
      }

      toast.dismiss(toastId);
      toast.success("Password Reset Successfully");
      navigate("/login");
    } catch (error) {
      console.error("RESETPASSWORD ERROR:", error);
      toast.dismiss(toastId);
      toast.error(error.response?.data?.message || error.message || "Failed To Reset Password");
    } finally {
      dispatch(setLoading(false));
    }
  };
}
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++




// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
export function logout(navigate) {
  return async (dispatch) => {
    const toastId = toast.loading("Logging out...");
    try {
      // Call logout API to clear session on backend
      await apiConnector("POST", LOGOUT_API, {});
      
      // Clear frontend state and storage
      dispatch(setToken(null));
      dispatch(setUser(null));
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      
      toast.dismiss(toastId);
      toast.success("Logged Out Successfully");
      navigate("/");
    } catch (error) {
      console.error("LOGOUT ERROR:", error);
      // Still clear frontend state even if API call fails
      dispatch(setToken(null));
      dispatch(setUser(null));
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      
      toast.dismiss(toastId);
      toast.info("Logged Out");
      navigate("/");
    }
  };
}