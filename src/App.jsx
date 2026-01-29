import React, { useState } from "react";
import Image from "./Image";
import Video from "./video";
import ElementCount from "./ElementCount";
import { Button } from "./components/ui/button";

function App() {
  const [toggle, setToggle] = useState("image");

  return (
    <div className="py-10">
      <div className="flex gap-3 justify-center">
        <Button type="button mx-1" onClick={() => setToggle("image")}>
          Image Model
        </Button>
        <Button type="button" onClick={() => setToggle("video")}>
          Video Model
        </Button>
        <Button type="button" onClick={() => setToggle("count")}>
          Object Count
        </Button>
      </div>
      {toggle == "image" && <Image />}
      {toggle == "video" && <Video />}
      {toggle == "count" && <ElementCount />}
    </div>
  );
}

export default App;
