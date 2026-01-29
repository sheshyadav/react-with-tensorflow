// src/ObjectDetection.js
import React, { useRef, useEffect } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

const Video = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    // Load model and start detection
    const loadModel = async () => {
      const model = await cocoSsd.load();
      console.log("Model loaded");
      detectFrame(videoRef.current, model);
    };

    // Request webcam
    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          loadModel();
        };
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    };

    startWebcam();
  }, []);

  const detectFrame = async (video, model) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const detect = async () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const predictions = await model.detect(video);

      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.drawImage(video, 0, 0);

      predictions.forEach((pred) => {
        const [x, y, width, height] = pred.bbox;
        ctx.strokeStyle = "#00FFFF";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);
        ctx.font = "16px Arial";
        ctx.fillStyle = "#00FFFF";
        ctx.fillText(pred.class, x, y > 10 ? y - 5 : 10);
      });

      requestAnimationFrame(detect);
    };

    detect();
  };

  return (
    <>
      <h1>Webcam Object Recognition</h1>
      <div style={{ position: "relative" }}>
        <video ref={videoRef} style={{ display: "none" }} />
        <canvas ref={canvasRef} style={{ width: "100%" }} />
      </div>
    </>
  );
};

export default Video;
