import React, {useEffect, useRef} from "react";
import gsap from "gsap";
import "./ProximitySkills.scss";

const skills = [
  {name: "HTML5", icon: "fab fa-html5", color: "#e34f26", group: "Core"},
  {name: "CSS3", icon: "fab fa-css3-alt", color: "#1572b6", group: "Core"},
  {name: "JavaScript", icon: "fab fa-js", color: "#f7df1e", group: "Core"},
  {name: "TypeScript", mark: "TS", color: "#3178c6", group: "Core"},
  {
    name: "Angular",
    icon: "fab fa-angular",
    color: "#dd0031",
    group: "Frameworks"
  },
  {
    name: "React",
    icon: "fab fa-react",
    color: "#61dafb",
    group: "Frameworks"
  },
  {
    name: "Vue.js",
    icon: "fab fa-vuejs",
    color: "#4fc08d",
    group: "Frameworks"
  },
  {
    name: "Next.js",
    mark: "N",
    color: "#111111",
    group: "Frameworks"
  },
  {
    name: "Node.js",
    icon: "fab fa-node-js",
    color: "#339933",
    group: "Frameworks"
  },
  {
    name: "MongoDB",
    icon: "fas fa-leaf",
    color: "#47a248",
    group: "Data"
  },
  {name: "RxJS", mark: "Rx", color: "#b7178c", group: "Libraries"},
  {name: "NgRx", mark: "Ng", color: "#ba2bd2", group: "Libraries"},
  {
    name: "React Router",
    icon: "fas fa-route",
    color: "#ca4245",
    group: "React ecosystem"
  },
  {
    name: "Redux Toolkit",
    mark: "RT",
    color: "#764abc",
    group: "React ecosystem"
  },
  {
    name: "Three.js",
    icon: "fas fa-cube",
    color: "#7652e8",
    group: "Libraries"
  },
  {name: "GSAP", mark: "G", color: "#88ce02", group: "Libraries"},
  {
    name: "Tailwind CSS",
    mark: "T",
    color: "#06b6d4",
    group: "UI & data"
  },
  {
    name: "Angular Material",
    icon: "fas fa-layer-group",
    color: "#3f51b5",
    group: "UI & data"
  },
  {
    name: "Material UI",
    icon: "fas fa-layer-group",
    color: "#007fff",
    group: "React ecosystem"
  },
  {name: "NG Zorro", mark: "Z", color: "#1677ff", group: "UI & data"},
  {name: "AG Grid", mark: "AG", color: "#00a98f", group: "UI & data"},
  {
    name: "Socket.IO",
    icon: "fas fa-project-diagram",
    color: "#585858",
    group: "Libraries"
  },
  {
    name: "Chart.js",
    icon: "fas fa-chart-line",
    color: "#ff6384",
    group: "Libraries"
  },
  {
    name: "Apache ECharts",
    mark: "E",
    color: "#aa344d",
    group: "Libraries"
  },
  {
    name: "Bootstrap",
    icon: "fab fa-bootstrap",
    color: "#7952b3",
    group: "UI & data"
  },
  {name: "Sass", icon: "fab fa-sass", color: "#cc6699", group: "Core"},
  {
    name: "Git",
    icon: "fab fa-git-alt",
    color: "#f05032",
    group: "Tools"
  },
  {
    name: "GitHub",
    icon: "fab fa-github",
    color: "#24292f",
    group: "Tools"
  },
  {name: "npm", icon: "fab fa-npm", color: "#cb3837", group: "Tools"},
  {name: "Azure Boards", mark: "A", color: "#0078d4", group: "Tools"},
];

export default function ProximitySkills() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) {
      return undefined;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      return undefined;
    }

    const cards = Array.from(
      section.querySelectorAll(".proximity-skill-card")
    ).map(element => ({
      element,
      scaleTo: gsap.quickTo(element, "scale", {
        duration: 0.32,
        ease: "power3.out"
      }),
      yTo: gsap.quickTo(element, "y", {duration: 0.32, ease: "power3.out"})
    }));

    const handlePointerMove = event => {
      if (event.pointerType === "touch") {
        return;
      }

      const radius = 220;
      cards.forEach(({element, scaleTo, yTo}) => {
        const bounds = element.getBoundingClientRect();
        const centerX = bounds.left + bounds.width / 2;
        const centerY = bounds.top + bounds.height / 2;
        const distance = Math.hypot(
          event.clientX - centerX,
          event.clientY - centerY
        );
        const proximity = Math.max(0, 1 - distance / radius);

        scaleTo(1 + proximity * 0.28);
        yTo(proximity * -10);
        element.style.zIndex = proximity > 0 ? "2" : "1";
      });
    };

    const handlePointerLeave = () => {
      cards.forEach(({element, scaleTo, yTo}) => {
        scaleTo(1);
        yTo(0);
        element.style.zIndex = "1";
      });
    };

    section.addEventListener("pointermove", handlePointerMove);
    section.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
      cards.forEach(({element}) => gsap.killTweensOf(element));
    };
  }, []);

  return (
    <section
      className="proximity-skills-section"
      id="toolkit"
      aria-labelledby="proximity-skills-heading"
      ref={sectionRef}
    >
      <div className="proximity-skills-content">
        <div className="proximity-skills-intro">
          <p className="proximity-skills-eyebrow">My toolkit</p>
          <h2 id="proximity-skills-heading">Languages &amp; packages</h2>
          <p>
            Frontend frameworks, React tools, databases, and 3D libraries I use
            to build modern web experiences.
          </p>
        </div>

        <div className="proximity-skill-grid">
          {skills.map(skill => (
            <article
              className="proximity-skill-card"
              key={skill.name}
              style={{"--skill-color": skill.color}}
              aria-label={`${skill.name}, ${skill.group}`}
            >
              <span className="proximity-skill-icon" aria-hidden="true">
                {skill.icon ? (
                  <i className={skill.icon}></i>
                ) : (
                  <span className="proximity-skill-mark">{skill.mark}</span>
                )}
              </span>
              <span className="proximity-skill-name">{skill.name}</span>
              <span className="proximity-skill-group">{skill.group}</span>
            </article>
          ))}
        </div>
        <p className="proximity-skills-hint">
          Move your pointer over the grid to explore the toolkit.
        </p>
      </div>
    </section>
  );
}
