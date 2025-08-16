import React, { useContext, useState } from "react";
import AuthContext from "../context/AuthContext";
import "/Users/aayushpandya/Downloads/pixsort-main/frontend/src/components/AuthForm.css";

const LoginPage = () => {
  const { loginUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- THIS IS THE FIX ---
  // The component's handleSubmit function will handle the event.
  const handleSubmit = (e) => {
    // 1. Prevent the page from reloading.
    e.preventDefault();
    // 2. Call loginUser with the username and password from the state.
    loginUser(formData.username, formData.password);
  };

  return (
    <div className="auth-container">
      {/* The onSubmit now calls our new handleSubmit function */}
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Login</h2>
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
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default LoginPage;
