import React, { useState, useEffect } from "react";
import axiosInstance from "../utils/axiosInstance";

const SecureImage = ({ src, alt }) => {
  const [imageSrc, setImageSrc] = useState("");

  useEffect(() => {
    const fetchImage = async () => {
      try {
        // Fetch the image data as a 'blob'
        const response = await axiosInstance.get(src, {
          responseType: "blob",
        });
        // Create a temporary URL from the blob data
        const imageUrl = URL.createObjectURL(response.data);
        setImageSrc(imageUrl);
      } catch (error) {
        console.error("Failed to fetch secure image:", error);
      }
    };

    if (src) {
      fetchImage();
    }

    // Cleanup function to revoke the object URL when the component unmounts
    return () => {
      if (imageSrc) {
        URL.revokeObjectURL(imageSrc);
      }
    };
  }, [src]); // Rerun when the src prop changes

  if (!imageSrc) {
    return <div>Loading image...</div>;
  }

  return <img src={imageSrc} alt={alt} />;
};

export default SecureImage;
