import mojs from "@mojs/core";
import React, { useState, useEffect, useRef } from "react";

import { StyledBalloon, StyledNail } from "./Balloon.styles";
import { random, randomColor } from "./utils";

export const Nail = ({ top, left }) => {
  return <StyledNail style={{ top: `${top}vh`, left: `${left}vw` }} />;
};

export const Balloon = ({
  msgText,
  colors,
  popVolumeLevel,
  loop,
  hangOnTop,
  supportsTouch,
  onCollision,
}) => {
  const delay = random(0, 4);
  const hasMsg = random(0, 2);
  const duration = 10 + random(1, 5);
  const left = random(10, 70); // random init left value to fly
  const [show, setShow] = useState(true);
  const [visible, setVisible] = useState(true);
  const balloonRef = useRef(null);
  let audio = new Audio(
    "https://cdn.pixabay.com/audio/2022/03/10/audio_5b4d3bfb9e.mp3"
  );
  audio.volume = popVolumeLevel;

  const popBalloon = (e) => {
    let t = e.currentTarget;
    let color = t.getAttribute("color");
    const burst = new mojs.Burst({
      radius: { 30: 100 },
      parent: t,
      count: 10,
      className: "show",
      children: {
        fill: [color],
        angle: { 0: 180 },
        delay: "stagger(0, 25)",
        shape: ["circle", "polygon"],
      },
    });
    audio.play();
    burst.replay();
    t.style.visibility = "hidden";
    setTimeout(() => {
      setShow(false);
    }, 2000);
  };

  useEffect(() => {
    if (!show || !balloonRef.current) return;

    const checkCollision = () => {
      const balloonRect = balloonRef.current.getBoundingClientRect();
      onCollision(balloonRect);
    };

    const interval = setInterval(checkCollision, 50);
    return () => clearInterval(interval);
  }, [show, onCollision]);

  return (
    <>
      {show ? (
        <StyledBalloon
          ref={balloonRef}
          color={randomColor(colors)}
          onClick={supportsTouch ? popBalloon : null}
          onDoubleClickCapture={supportsTouch ? null : popBalloon}
          animate={{
            delay,
            duration,
            rotate: random(20, 25),
            left,
            loop,
            hangOnTop,
          }}
          show={show}
          visible={visible}
        >
          <div className="string"></div>
          {hasMsg ? <span className="msg">{msgText}</span> : null}
        </StyledBalloon>
      ) : null}
    </>
  );
};

export const Balloons = ({
  count,
  msgText,
  colors,
  popVolumeLevel,
  loop,
  hangOnTop,
}) => {
  const density = count; // concurrent balloon count
  const supportsTouch = "ontouchstart" in window || navigator.msMaxTouchPoints;
  const [nails, setNails] = useState([]);
  const [poppedBalloons, setPoppedBalloons] = useState(new Set());
  const balloonsRef = useRef([]);

  // Generate 3 random nails
  useEffect(() => {
    const generatedNails = [];
    for (let i = 0; i < 3; i++) {
      generatedNails.push({
        id: i,
        top: random(20, 80), // Keep nails within visible range
        left: random(10, 90), // Keep nails within visible range
      });
    }
    setNails(generatedNails);
  }, []);

  // Check collision between balloon and nails
  const checkBalloonCollision = (balloonRect, balloonIndex) => {
    if (poppedBalloons.has(balloonIndex)) return;

    nails.forEach((nail) => {
      // Convert nail position to pixels
      const nailTop = (nail.top / 100) * window.innerHeight;
      const nailLeft = (nail.left / 100) * window.innerWidth;
      const nailWidth = 12; // Approximate nail width
      const nailHeight = 45; // Approximate nail height

      // Check if balloon overlaps with nail
      if (
        balloonRect.left < nailLeft + nailWidth &&
        balloonRect.left + balloonRect.width > nailLeft &&
        balloonRect.top < nailTop + nailHeight &&
        balloonRect.top + balloonRect.height > nailTop
      ) {
        // Collision detected, pop the balloon
        const balloonElement = balloonsRef.current[balloonIndex];
        if (balloonElement) {
          // Trigger click event to pop the balloon
          balloonElement.click();
          setPoppedBalloons((prev) => new Set(prev).add(balloonIndex));
        }
      }
    });
  };

  return (
    <div className="set-of-balloons">
      {/* Render nails */}
      {nails.map((nail) => (
        <Nail key={`nail-${nail.id}`} top={nail.top} left={nail.left} />
      ))}

      {/* Render balloons */}
      {new Array(density).fill(null).map((b, i) => (
        <Balloon
          ref={(el) => (balloonsRef.current[i] = el)}
          key={`balloon-${i}`}
          {...{
            msgText,
            colors,
            popVolumeLevel,
            loop,
            hangOnTop,
            supportsTouch,
          }}
          onCollision={(rect) => checkBalloonCollision(rect, i)}
        />
      ))}
    </div>
  );
};
