import React, {useContext, useEffect, useRef, useState} from "react";
import * as THREE from "three";
import StyleContext from "../../contexts/StyleContext";
import "./ThreePlayground.scss";

const learningStages = [
  {
    title: "Web basics",
    short: "Start here",
    color: 0x62d7c5,
    heading: "Understand the building blocks",
    description:
      "Learn how HTML gives a page structure, CSS makes it readable, and JavaScript makes it respond. These three ideas are the foundation for everything else.",
    exercise: "Build a personal page with one button that changes its text."
  },
  {
    title: "Frontend",
    short: "What people see",
    color: 0x8c70ff,
    heading: "Turn ideas into useful screens",
    description:
      "Break a page into small reusable parts. Practice React, forms, state, and loading data so you understand how an interface changes when people use it.",
    exercise: "Make a task list that can add, complete, and remove items."
  },
  {
    title: "Backend",
    short: "How it works",
    color: 0xffa866,
    heading: "Make the app do real work",
    description:
      "A backend receives requests, checks rules, and sends a response. Start with one small API route and follow the data from the browser to the server and back.",
    exercise: "Create an API route that returns a list of sample tasks."
  },
  {
    title: "Database",
    short: "Keep information",
    color: 0x63a8ff,
    heading: "Give your app a memory",
    description:
      "Learn how records relate to one another, then save and retrieve data through your API. A simple diagram often makes tables and relationships easier to understand.",
    exercise: "Save a task and load it again after refreshing the page."
  },
  {
    title: "Deployment",
    short: "Share your work",
    color: 0xf078b5,
    heading: "Put the pieces together",
    description:
      "Connect the interface, API, and database, then publish the app. Learn environment variables, error messages, and the small checks that keep it reliable.",
    exercise: "Deploy your task app and share the live link with a friend."
  }
];

function createLabelTexture(stage, index) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512;
  labelCanvas.height = 128;
  const context = labelCanvas.getContext("2d");
  context.clearRect(0, 0, labelCanvas.width, labelCanvas.height);
  context.font = "600 28px Montserrat, sans-serif";
  context.fillStyle = `#${stage.color.toString(16).padStart(6, "0")}`;
  context.fillText(`0${index + 1}  /  ${stage.title.toUpperCase()}`, 12, 49);
  context.font = "400 22px Montserrat, sans-serif";
  context.fillStyle = "rgba(230, 230, 244, 0.78)";
  context.fillText(stage.short, 14, 86);

  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function ThreePlayground() {
  const canvasRef = useRef(null);
  const activeStageRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);
  const {isDark} = useContext(StyleContext);
  activeStageRef.current = activeStage;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power"
      });
    } catch (error) {
      canvas.parentElement.classList.add("three-playground-unavailable");
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 11.5);

    const map = new THREE.Group();
    scene.add(map);

    const stagePoints = [
      new THREE.Vector3(-3.65, -0.15, 0),
      new THREE.Vector3(-1.85, 0.9, 0.15),
      new THREE.Vector3(0, -0.3, 0.35),
      new THREE.Vector3(1.85, 0.85, 0.15),
      new THREE.Vector3(3.65, -0.05, 0)
    ];
    const route = new THREE.CatmullRomCurve3(stagePoints);

    const routeGeometry = new THREE.TubeGeometry(route, 100, 0.018, 8, false);
    const routeMaterial = new THREE.MeshBasicMaterial({
      color: isDark ? 0xaaa0df : 0x8a7bbf,
      transparent: true,
      opacity: 0.32
    });
    map.add(new THREE.Mesh(routeGeometry, routeMaterial));

    const routeCore = new THREE.Mesh(
      new THREE.TubeGeometry(route, 100, 0.006, 6, false),
      new THREE.MeshBasicMaterial({
        color: isDark ? 0x6e58ca : 0x8f73e6,
        transparent: true,
        opacity: 0.58
      })
    );
    map.add(routeCore);

    const nodes = learningStages.map((stage, index) => {
      const node = new THREE.Group();
      node.position.copy(stagePoints[index]);
      map.add(node);

      const color = new THREE.Color(stage.color);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.63, 0.012, 8, 80),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.45
        })
      );
      halo.rotation.x = Math.PI * 0.5;
      node.add(halo);

      const sphere = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.38, 3),
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.38,
          roughness: 0.22,
          emissive: color,
          emissiveIntensity: 0.28,
          flatShading: false
        })
      );
      sphere.userData.stageIndex = index;
      node.add(sphere);

      const wireframe = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.53, 1),
        new THREE.MeshBasicMaterial({
          color,
          wireframe: true,
          transparent: true,
          opacity: 0.5
        })
      );
      node.add(wireframe);

      const label = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createLabelTexture(stage, index),
          transparent: true,
          depthWrite: false
        })
      );
      label.position.set(0, -0.92, 0);
      label.scale.set(1.85, 0.46, 1);
      node.add(label);

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.008, 6, 80),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.3
        })
      );
      orbit.rotation.set(0.8 + index * 0.13, 0.25, 0.4);
      node.add(orbit);

      return {node, sphere, wireframe, halo, orbit};
    });

    const particles = Array.from({length: 7}, (_, index) => {
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(index % 3 === 0 ? 0.055 : 0.032, 12, 12),
        new THREE.MeshBasicMaterial({
          color: index % 2 === 0 ? 0xd3caff : 0x8bf0de,
          transparent: true,
          opacity: 0.9
        })
      );
      map.add(particle);
      return {mesh: particle, offset: index / 7};
    });

    const starPositions = new Float32Array(480 * 3);
    for (let i = 0; i < starPositions.length; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 12;
      starPositions[i + 1] = (Math.random() - 0.5) * 6;
      starPositions[i + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    const starsGeometry = new THREE.BufferGeometry();
    starsGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );
    const stars = new THREE.Points(
      starsGeometry,
      new THREE.PointsMaterial({
        color: isDark ? 0xd9d1ff : 0x766f96,
        size: 0.018,
        transparent: true,
        opacity: 0.52
      })
    );
    scene.add(stars);

    scene.add(new THREE.AmbientLight(0xffffff, 1.8));
    const keyLight = new THREE.PointLight(0x9c83ff, 30, 22);
    keyLight.position.set(1, 4, 5);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x60dfd1, 18, 18);
    fillLight.position.set(-4, -2, 4);
    scene.add(fillLight);

    const raycaster = new THREE.Raycaster();
    const pointerPosition = new THREE.Vector2();
    const pointer = {x: 0, y: 0};
    const onPointerMove = event => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.16;
      pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.1;
    };
    const onPointerDown = event => {
      const bounds = canvas.getBoundingClientRect();
      pointerPosition.x =
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointerPosition.y =
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointerPosition, camera);
      const intersects = raycaster.intersectObjects(
        nodes.map(({sphere}) => sphere),
        false
      );
      if (intersects.length) {
        setActiveStage(intersects[0].object.userData.stageIndex);
      }
    };
    const onPointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      const {width, height} = canvas.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 540 ? 13.5 : width < 760 ? 12 : 11.5;
      camera.updateProjectionMatrix();
    });
    resizeObserver.observe(canvas.parentElement);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let frame = 0;
    renderer.setAnimationLoop(() => {
      frame += 1;
      const selected = activeStageRef.current;
      if (!reducedMotion) {
        map.rotation.y = Math.sin(frame * 0.004) * 0.035 + pointer.x;
        map.rotation.x = pointer.y;
        stars.rotation.z = frame * 0.00006;
        particles.forEach(({mesh, offset}) => {
          const position = route.getPointAt((frame * 0.0006 + offset) % 1);
          mesh.position.copy(position);
        });
      }

      nodes.forEach(({node, sphere, wireframe, halo, orbit}, index) => {
        const isActive = index === selected;
        const pulse =
          isActive && !reducedMotion ? Math.sin(frame * 0.06) * 0.035 : 0;
        const scale = isActive ? 1.18 + pulse : 1;
        node.scale.setScalar(scale);
        sphere.material.emissiveIntensity = isActive ? 0.8 : 0.25;
        wireframe.material.opacity = isActive ? 0.9 : 0.4;
        halo.material.opacity = isActive ? 0.95 : 0.4;
        orbit.rotation.y += reducedMotion ? 0 : isActive ? 0.008 : 0.0025;
      });

      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach(material => {
            if (material.map) material.map.dispose();
            material.dispose();
          });
        }
      });
      renderer.dispose();
    };
  }, [isDark]);

  const stage = learningStages[activeStage];

  return (
    <section
      className={`three-playground ${isDark ? "three-playground-dark" : ""}`}
      id="threejs"
      aria-labelledby="three-playground-title"
    >
      <header className="learning-path-header">
        <p className="three-playground-eyebrow">Learn by building</p>
        <h2 id="three-playground-title">
          Your map from beginner to full stack
        </h2>
        <p>
          Start with one idea, make a small project, then connect it to the next
          idea. Pick a stage to see what to learn and try first.
        </p>
      </header>

      <div className="learning-path-content">
        <div className="three-playground-scene">
          <canvas
            ref={canvasRef}
            aria-label="Interactive 3D map connecting five full stack learning stages"
          />
          <div className="three-playground-caption" aria-hidden="true">
            <span>FULL STACK LEARNING MAP</span>
            <span>SELECT A NODE OR STEP</span>
          </div>
          <div className="three-playground-fallback" role="status">
            This browser does not support the 3D preview.
          </div>
        </div>

        <article className="learning-stage-card" aria-live="polite">
          <div className="learning-stage-kicker">
            <span
              className="learning-stage-dot"
              style={{backgroundColor: `#${stage.color.toString(16)}`}}
            />
            STEP {String(activeStage + 1).padStart(2, "0")} / 05
          </div>
          <h3>{stage.heading}</h3>
          <p>{stage.description}</p>
          <div className="learning-exercise">
            <span>TRY THIS</span>
            <p>{stage.exercise}</p>
          </div>
        </article>
      </div>

      <nav
        className="learning-stage-nav"
        aria-label="Full stack learning stages"
      >
        {learningStages.map((item, index) => (
          <button
            className={
              index === activeStage
                ? "learning-stage-button is-active"
                : "learning-stage-button"
            }
            key={item.title}
            type="button"
            onClick={() => setActiveStage(index)}
            aria-current={index === activeStage ? "step" : undefined}
          >
            <span className="learning-stage-number">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="learning-stage-name">{item.title}</span>
          </button>
        ))}
      </nav>
    </section>
  );
}
