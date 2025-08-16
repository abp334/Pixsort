import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "/Users/aayushpandya/Downloads/pixsort-main/frontend/src/components/AuthForm.css";

const SignupPage = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/signup/",
        formData
      );
      console.log(res.data);
      navigate("/login");
    } catch (error) {
      // --- THIS IS THE FIX ---
      // Add a console.log to see the full error object in the browser console.
      // This is very helpful for debugging!
      console.error("Signup failed:", error);

      // Check if error.response and error.response.data exist.
      // If they do, it's a standard error from the Django API.
      if (error.response && error.response.data) {
        // The error from our Django backend is often an object where keys are field names.
        // We'll format it into a single string to display.
        const errorData = error.response.data;
        const errorMessages = Object.keys(errorData).map((key) => {
          return `${key}: ${errorData[key].join(", ")}`;
        });
        setError(errorMessages.join(" "));
      } else {
        // If not, it's a network error or something else.
        // We'll show a generic message.
        setError("An unexpected error occurred. Please try again.");
      }
    }
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Sign Up</h2>
        {error && <p className="error-message">{error}</p>}
        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit">Sign Up</button>
      </form>
    </div>
  );
};

export default SignupPage;
