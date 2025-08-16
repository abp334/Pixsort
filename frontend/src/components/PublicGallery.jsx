import React, { useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInstance";
import "/Users/aayushpandya/Downloads/pixsort-main/frontend/src/components/HomePage.css"; // Reusing the same styles

const PublicGallery = () => {
  const [publicImages, setPublicImages] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPublicImages = async () => {
      try {
        // This GET request goes to /api/public-images/
        const response = await axiosInstance.get("public-images/");
        setPublicImages(response.data);
      } catch (error) {
        console.error("Failed to fetch public images:", error);
        setError("Could not load the public feed.");
      }
    };

    fetchPublicImages();
  }, []);

  return (
    <div className="homepage-container">
      <header className="homepage-header">
        <h1>Public Feed</h1>
        <p>Images shared by our community</p>
      </header>

      {error && <p className="error-message">{error}</p>}

      <div className="image-gallery">
        {publicImages.length > 0 ? (
          publicImages.map((image) => (
            <div key={image.id} className="gallery-item">
              <img src={image.image_url} alt="Public" />
              <div className="tags">
                <p>
                  <strong>YOLO Tags:</strong> {image.yolo_tags.join(", ")}
                </p>
                <p>
                  <strong>ResNet Tags:</strong> {image.resnet_tags.join(", ")}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p>No public images available at the moment.</p>
        )}
      </div>
    </div>
  );
};

export default PublicGallery;
