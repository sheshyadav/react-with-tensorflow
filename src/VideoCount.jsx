import React, { useRef, useEffect, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

const ObjectDetector = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [model, setModel] = useState(null);
  const [objectCounts, setObjectCounts] = useState({});

  useEffect(() => {
    const loadModel = async () => {
      const loadedModel = await cocoSsd.load();
      setModel(loadedModel);
      console.log('COCO-SSD model loaded.');
    };
    loadModel();
  }, []);

  useEffect(() => {
    if (model) {
      startWebcamAndDetect();
    }
  }, [model]);

  const startWebcamAndDetect = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
      videoRef.current.addEventListener('loadeddata', () => {
        detectFrame();
      });
    } catch (error) {
      console.error('Error accessing webcam:', error);
    }
  };

  const detectFrame = async () => {
    if (!model || !videoRef.current || videoRef.current.readyState !== 4) {
      requestAnimationFrame(detectFrame);
      return;
    }

    const predictions = await model.detect(videoRef.current);
    drawPredictions(predictions);
    updateObjectCounts(predictions);

    requestAnimationFrame(detectFrame);
  };

  const drawPredictions = (predictions) => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

    predictions.forEach((prediction) => {
      ctx.beginPath();
      ctx.rect(...prediction.bbox);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'red';
      ctx.fillStyle = 'red';
      ctx.stroke();
      ctx.fillText(
        `${prediction.class} (${Math.round(prediction.score * 100)}%)`,
        prediction.bbox[0],
        prediction.bbox[1] > 10 ? prediction.bbox[1] - 5 : 10
      );
    });
  };

  const updateObjectCounts = (predictions) => {
    const counts = {};
    predictions.forEach((prediction) => {
      counts[prediction.class] = (counts[prediction.class] || 0) + 1;
    });
    setObjectCounts(counts);
  };

  return (
    <div>
      <video ref={videoRef} autoPlay muted width="640" height="480" />
      <canvas ref={canvasRef} width="640" height="480" style={{ position: 'absolute', top: 0, left: 0 }} />
      <div>
        <h3>Object Counts:</h3>
        {Object.entries(objectCounts).map(([className, count]) => (
          <p key={className}>{className}: {count}</p>
        ))}
      </div>
    </div>
  );
};

export default ObjectDetector;