"use client";

import React from "react";
import { useRef, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, Eye } from "lucide-react";

export default function ElementCount() {
  const imageRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [model, setModel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detections, setDetections] = useState([]);
  const [objectCounts, setObjectCounts] = useState({});
  const [imageLoaded, setImageLoaded] = useState(false);

  // Load COCO-SSD model
  useEffect(() => {
    const loadModel = async () => {
      try {
        // Dynamically import TensorFlow.js modules
        const tf = await import("@tensorflow/tfjs");
        const cocoSsd = await import("@tensorflow-models/coco-ssd");

        // Initialize TensorFlow.js backend
        await tf.ready();

        // Load the COCO-SSD model
        const loadedModel = await cocoSsd.load();
        setModel(loadedModel);
        setIsLoading(false);
      } catch (error) {
        console.error("Error loading model:", error);
        setIsLoading(false);
      }
    };

    loadModel();
  }, []);

  // Detect objects in the image
  const detectObjects = async () => {
    if (!model || !imageRef.current || !canvasRef.current) return;

    setIsDetecting(true);

    try {
      // Run detection
      const predictions = await model.detect(imageRef.current);
      setDetections(predictions);

      // Count objects by class
      const counts = {};
      predictions.forEach((prediction) => {
        counts[prediction.class] = (counts[prediction.class] || 0) + 1;
      });
      setObjectCounts(counts);

      // Draw bounding boxes
      drawBoundingBoxes(predictions);
    } catch (error) {
      console.error("Error during detection:", error);
    }

    setIsDetecting(false);
  };

  // Draw bounding boxes on canvas
  const drawBoundingBoxes = (predictions) => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size to match image
    canvas.width = image.width;
    canvas.height = image.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw bounding boxes
    predictions.forEach((prediction, index) => {
      const [x, y, width, height] = prediction.bbox;
      const score = Math.round(prediction.score * 100);

      // Draw bounding box
      ctx.strokeStyle = "#00ff00";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);

      // Draw label background
      const label = `${prediction.class} ${score}%`;
      ctx.font = "16px Arial";
      const textWidth = ctx.measureText(label).width;

      ctx.fillStyle = "#00ff00";
      ctx.fillRect(x, y - 25, textWidth + 10, 25);

      // Draw label text
      ctx.fillStyle = "#000000";
      ctx.fillText(label, x + 5, y - 7);
    });
  };

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (file && imageRef.current) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (imageRef.current && e.target?.result) {
          imageRef.current.src = e.target.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle image load
  const handleImageLoad = () => {
    setImageLoaded(true);
    setDetections([]);
    setObjectCounts({});

    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-6">
      <Card>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-8 h-8 animate-spin mr-2" />
              <span>Loading TensorFlow.js model...</span>
            </div>
          ) : (
            <>
              {/* Upload Controls */}
              <div className="flex gap-2 flex-wrap">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Upload Image
                </Button>

                <Button
                  onClick={detectObjects}
                  disabled={!imageLoaded || isDetecting}
                  className="flex items-center gap-2"
                >
                  {isDetecting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                  Detect Objects
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              {/* Image Display */}
              <div className="relative inline-block">
                <img
                  ref={imageRef}
                  onLoad={handleImageLoad}
                  src="/placeholder.svg?height=400&width=600"
                  alt="Image for object detection"
                  className="max-w-full h-auto border rounded-lg"
                  crossOrigin="anonymous"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute top-0 left-0 pointer-events-none"
                  style={{ maxWidth: "100%", height: "auto" }}
                />
              </div>

              {/* Detection Results */}
              {detections.length > 0 && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">
                      Detection Results ({detections.length} objects found)
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(objectCounts).map(
                        ([className, count]) => (
                          <Badge key={className} variant="secondary">
                            {className}: {count}
                          </Badge>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Detailed Detections:</h4>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {detections.map((detection, index) => (
                        <div
                          key={index}
                          className="text-sm p-2 bg-gray-50 rounded flex justify-between"
                        >
                          <span className="font-medium">{detection.class}</span>
                          <span>
                            {Math.round(detection.score * 100)}% confidence
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
