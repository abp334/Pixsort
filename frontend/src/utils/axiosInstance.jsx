import axios from "axios";
import { jwtDecode } from "jwt-decode";
import dayjs from "dayjs";

const baseURL = "http://127.0.0.1:8000/api/"; // It's good practice to have a trailing slash

const axiosInstance = axios.create({
  baseURL,
});

// Use an interceptor to add the token to every request
axiosInstance.interceptors.request.use(async (req) => {
  // --- THIS IS THE FIX ---
  // Read the token from localStorage on every request.
  const authTokens = localStorage.getItem("authTokens")
    ? JSON.parse(localStorage.getItem("authTokens"))
    : null;

  if (!authTokens) {
    return req; // If no token, continue with the request as is.
  }

  const user = jwtDecode(authTokens.access);
  const isExpired = dayjs.unix(user.exp).diff(dayjs()) < 1;

  if (!isExpired) {
    req.headers.Authorization = `Bearer ${authTokens.access}`;
    return req;
  }

  // Handle token refresh if it's expired
  try {
    const response = await axios.post(`${baseURL}token/refresh/`, {
      refresh: authTokens.refresh,
    });

    localStorage.setItem("authTokens", JSON.stringify(response.data));
    req.headers.Authorization = `Bearer ${response.data.access}`;
  } catch (error) {
    console.error("Token refresh failed:", error);
    // Here you would typically trigger a logout.
  }

  return req;
});

export default axiosInstance;
