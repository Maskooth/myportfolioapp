import React, {useEffect, useState} from "react";
import gsap from "gsap";
import Header from "../components/header/Header";
import Greeting from "./greeting/Greeting";
import Skills from "./skills/Skills";
import StackProgress from "./skillProgress/skillProgress";
import ProximitySkills from "./proximitySkills/ProximitySkills";
import WorkExperience from "./workExperience/WorkExperience";
import Projects from "./projects/Projects";
import StartupProject from "./StartupProjects/StartupProject";
import Achievement from "./achievement/Achievement";
import Blogs from "./blogs/Blogs";
import Footer from "../components/footer/Footer";
// import Talks from "./talks/Talks";
import Podcast from "./podcast/Podcast";
import Education from "./education/Education";
import ScrollToTopButton from "./topbutton/Top";
// import Twitter from "./twitter-embed/twitter";
import Profile from "./profile/Profile";
import SplashScreen from "./splashScreen/SplashScreen";
import AnimatedBackground from "../components/animatedBackground/AnimatedBackground";
import {splashScreen} from "../portfolio";
import {StyleProvider} from "../contexts/StyleContext";
import {useLocalStorage} from "../hooks/useLocalStorage";
import "./Main.scss";

const Main = () => {
  const darkPref = window.matchMedia("(prefers-color-scheme: dark)");
  const [isDark, setIsDark] = useLocalStorage("isDark", darkPref.matches);
  const [isShowingSplashAnimation, setIsShowingSplashAnimation] =
    useState(true);

  useEffect(() => {
    if (splashScreen.enabled) {
      const splashTimer = setTimeout(
        () => setIsShowingSplashAnimation(false),
        splashScreen.duration
      );
      return () => {
        clearTimeout(splashTimer);
      };
    }
  }, []);

  useEffect(() => {
    if (isShowingSplashAnimation) {
      return undefined;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const observers = [];

    const animationContext = gsap.context(() => {
      const intro = gsap.timeline({
        defaults: {
          ease: "power3.out",
          duration: reducedMotion ? 0.3 : 0.8
        }
      });
      intro
        .from("#greeting .greeting-text-div", {
          autoAlpha: 0,
          y: reducedMotion ? 6 : 34
        })
        .from(
          "#greeting .greeting-image-div",
          {
            autoAlpha: 0,
            x: reducedMotion ? 6 : 34,
            scale: reducedMotion ? 1 : 0.96,
            duration: reducedMotion ? 0.3 : 1
          },
          "-=0.55"
        )
        .from(
          "#greeting .button-greeting-div .main-button",
          {
            autoAlpha: 0,
            y: reducedMotion ? 4 : 14,
            stagger: reducedMotion ? 0 : 0.12,
            duration: reducedMotion ? 0.25 : 0.45
          },
          "-=0.45"
        );

      const revealGroups = [
        {
          section: "#skills",
          items: ".skills-text, .software-skill-inline"
        },
        {section: "#education", items: ".education-card"},
        {section: "#workExperience", items: ".experience-card"},
        {
          section: "#projects",
          items: ".project-impact-card, .project-card"
        },
        {section: "#achievements", items: ".certificate-card"},
        {section: "#blogs", items: ".blog-card"}
      ];

      revealGroups.forEach(({section, items}) => {
        const targets = gsap.utils.toArray(`${section} ${items}`);
        if (!targets.length) {
          return;
        }

        if (!("IntersectionObserver" in window)) {
          gsap.from(targets, {
            autoAlpha: 0,
            y: reducedMotion ? 4 : 28,
            duration: reducedMotion ? 0.25 : 0.65,
            stagger: reducedMotion ? 0 : 0.1,
            ease: "power2.out"
          });
          return;
        }

        const observer = new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (!entry.isIntersecting) {
                return;
              }
              gsap.fromTo(
                entry.target,
                {autoAlpha: 0, y: reducedMotion ? 4 : 28},
                {
                  autoAlpha: 1,
                  y: 0,
                  duration: reducedMotion ? 0.25 : 0.65,
                  ease: "power2.out",
                  clearProps: "opacity,visibility,transform"
                }
              );
              observer.unobserve(entry.target);
            });
          },
          {threshold: 0.12, rootMargin: "0px 0px -8% 0px"}
        );
        targets.forEach(target => observer.observe(target));
        observers.push(observer);
      });

      if (!reducedMotion) {
        gsap.to("#greeting .wave-emoji", {
          rotation: 18,
          transformOrigin: "70% 70%",
          duration: 0.35,
          repeat: 3,
          yoyo: true,
          delay: 1.1,
          ease: "power1.inOut"
        });
      }
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
      animationContext.revert();
    };
  }, [isShowingSplashAnimation]);

  const changeTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <div className={isDark ? "dark-mode" : null}>
      <StyleProvider value={{isDark: isDark, changeTheme: changeTheme}}>
        <AnimatedBackground isDark={isDark} />
        {isShowingSplashAnimation && splashScreen.enabled ? (
          <div className="main-content-layer">
            <SplashScreen />
          </div>
        ) : (
          <div className="main-content-layer">
            <Header />
            <Greeting />
            <Skills />
            <StackProgress />
            <ProximitySkills />
            <Education />
            <WorkExperience />
            <Projects />
            <StartupProject />
            <Achievement />
            <Blogs />
            {/* <Talks /> */}
            {/* <Twitter /> */}
            <Podcast />
            <Profile />
            <Footer />
            <ScrollToTopButton />
          </div>
        )}
      </StyleProvider>
    </div>
  );
};

export default Main;
