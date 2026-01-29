import React, { useState, useRef } from "react";
import * as mobilenet from "@tensorflow-models/mobilenet";
import "@tensorflow/tfjs";
import { Input } from "./components/ui/input";

function Image() {
  const [model, setModel] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [imageURL, setImageURL] = useState(null);
  const imageRef = useRef();

  // Load the MobileNet model on component mount
  React.useEffect(() => {
    async function loadModel() {
      const mobilenetModel = await mobilenet.load();
      setModel(mobilenetModel);
      console.log("Model loaded");
    }
    loadModel();
  }, []);

  // Handle file upload and preview image
  const handleImageUpload = (e) => {
    const { files } = e.target;
    if (files.length > 0) {
      const url = URL.createObjectURL(files[0]);
      console.log("url:", url);
      setImageURL(url);
      setPredictions([]);
    }
  };

  // Classify the image when the user clicks the button
  const classifyImage = async () => {
    if (model && imageRef.current) {
      const results = await model.classify(imageRef.current);
      console.log(results);
      setPredictions(results);
    }
  };

  return (
    <div
      style={{
        textAlign: "center",
        maxWidth: 600,
        margin: "auto",
        padding: 20,
      }}
    >
      <h1>React TensorFlow.js Image Recognition</h1>
      <Input type="file" accept="image/*" onChange={handleImageUpload} />
      <br />
      {imageURL && (
        <div style={{ marginTop: 20 }}>
          <img
            src={imageURL}
            alt="Upload Preview"
            ref={imageRef}
            width="300"
            crossOrigin="anonymous"
            style={{ borderRadius: 8 }}
          />
        </div>
      )}
      {imageURL && (
        <button
          onClick={classifyImage}
          style={{
            marginTop: 20,
            padding: "10px 20px",
            fontSize: 16,
            cursor: "pointer",
            borderRadius: 5,
            border: "none",
            backgroundColor: "#007bff",
            color: "white",
          }}
        >
          Classify Image
        </button>
      )}

      {predictions.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <h2>Predictions</h2>
          <ul style={{ listStyle: "none", paddingLeft: 0 }}>
            {predictions.map((pred, index) => (
              <li key={index} style={{ marginBottom: 10, fontSize: 18 }}>
                {pred.className} — {(pred.probability * 100).toFixed(2)}%
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default Image;
