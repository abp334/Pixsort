import React, { useState, useEffect, useContext } from "react";
import axiosInstance from "../utils/axiosInstance";
import AuthContext from "../context/AuthContext";
import SecureImage from "../components/SecureImage"; // Import the new component
import "/Users/aayushpandya/Downloads/pixsort-main/frontend/src/components/HomePage.css";

const HomePage = () => {
  const [images, setImages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState("");
  const { authTokens, logoutUser } = useContext(AuthContext);

  const fetchImages = async () => {
    try {
      const response = await axiosInstance.get("images/");
      setImages(response.data);
    } catch (error) {
      console.error("Failed to fetch images:", error);
      setError("Failed to load your images.");
    }
  };

  useEffect(() => {
    if (authTokens) {
      fetchImages();
    }
  }, [authTokens]);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("is_public", isPublic);

    try {
      await axiosInstance.post("upload/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setError("");
      fetchImages();
    } catch (error) {
      console.error("Upload error:", error);
      setError("Image upload failed. Please try again.");
    }
  };

  return (
    <div className="homepage-container">
      <header className="homepage-header">
        <h1>Your Private Gallery</h1>
        {authTokens && (
          <button onClick={logoutUser} className="logout-button">
            Logout
          </button>
        )}
      </header>

      <div className="upload-section">
        <h3>Upload a New Image</h3>
        <input type="file" onChange={handleFileChange} />
        <div className="public-toggle">
          <label>
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            Make this image public
          </label>
        </div>
        <button onClick={handleUpload}>Upload</button>
        {error && <p className="error-message">{error}</p>}
      </div>

      <div className="image-gallery">
        {images.length > 0 ? (
          images.map((image) => (
            <div key={image.id} className="gallery-item">
              {/* --- THIS IS THE FIX --- */}
              {/* Use the SecureImage component instead of a regular img tag */}
              <SecureImage src={image.image_url} alt="Processed" />

              <div className="tags">
                <p>
                  <strong>YOLO Tags:</strong> {image.yolo_tags.join(", ")}
                </p>
                <p>
                  <strong>ResNet Tags:</strong> {image.resnet_tags.join(", ")}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  {image.is_public ? "Public" : "Private"}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p>You haven't uploaded any images yet.</p>
        )}
      </div>
    </div>
  );
};

export default HomePage;
