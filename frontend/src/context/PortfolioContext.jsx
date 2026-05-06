import { createContext, useContext, useEffect, useState } from "react";
import { portfolioApi } from "../lib/api";
import {
  defaultProfile,
  defaultProjects,
  defaultSkills,
} from "../lib/portfolioDefaults";

const PortfolioContext = createContext(null);

const normalizeProject = (project) => ({
  id: project._id || project.slug || project.titel,
  imgUrl: project.image?.url || project.imgUrl || "/projects/NotFound.jpeg",
  titel: project.title || project.titel || "Untitled Project",
  description: project.description || "",
  LiveLink: project.liveLink || project.LiveLink || "",
  githibLink: project.githubLink || project.githibLink || "",
  Skills: project.techStack || project.Skills || [],
});

const normalizeSkill = (skill) => ({
  id: skill._id || skill.name || skill.Name,
  link: skill.icon?.url || skill.link || "",
  Name: skill.name || skill.Name || "Skill",
});

const uniqueBy = (items, keyBuilder) => {
  const seen = new Set();

  return items.filter((item) => {
    const key = keyBuilder(item);

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

const mergeProjects = (dynamicProjects = []) => {
  const normalizedStatic = defaultProjects.map(normalizeProject);
  const normalizedDynamic = dynamicProjects.map(normalizeProject);

  return uniqueBy(
    [...normalizedDynamic, ...normalizedStatic],
    (project) => project.titel.toLowerCase().trim()
  );
};

const mergeSkills = (dynamicSkills = []) => {
  const normalizedStatic = defaultSkills.map(normalizeSkill);
  const normalizedDynamic = dynamicSkills.map(normalizeSkill);

  return uniqueBy(
    [...normalizedStatic, ...normalizedDynamic],
    (skill) => skill.Name.toLowerCase().trim()
  );
};

const mergeProfile = (dynamicProfile) => {
  if (!dynamicProfile) {
    return defaultProfile;
  }

  return {
    ...defaultProfile,
    ...dynamicProfile,
    email: dynamicProfile.email || defaultProfile.email,
    resumeUrl: dynamicProfile.resumeUrl || defaultProfile.resumeUrl,
    socialLinks:
      dynamicProfile.socialLinks?.length > 0
        ? dynamicProfile.socialLinks
        : defaultProfile.socialLinks,
    navLinks:
      dynamicProfile.navLinks?.length > 0
        ? dynamicProfile.navLinks
        : defaultProfile.navLinks,
    profileImages:
      dynamicProfile.profileImages?.length > 0
        ? dynamicProfile.profileImages
        : defaultProfile.profileImages,
    sourceCodeLink: dynamicProfile.sourceCodeLink || defaultProfile.sourceCodeLink,
  };
};

export const PortfolioProvider = ({ children }) => {
  const [projects, setProjects] = useState(defaultProjects.map(normalizeProject));
  const [skills, setSkills] = useState(defaultSkills.map(normalizeSkill));
  const [profile, setProfile] = useState(defaultProfile);
  const [loading, setLoading] = useState(true);

  const refreshPortfolio = async () => {
    setLoading(true);

    const [profileResult, projectsResult, skillsResult] = await Promise.allSettled([
      portfolioApi.getProfile(),
      portfolioApi.getProjects(),
      portfolioApi.getSkills(),
    ]);

    const dynamicProfile =
      profileResult.status === "fulfilled" ? profileResult.value.profile : null;
    const dynamicProjects =
      projectsResult.status === "fulfilled" ? projectsResult.value.projects : [];
    const dynamicSkills =
      skillsResult.status === "fulfilled" ? skillsResult.value.skills : [];

    setProfile(mergeProfile(dynamicProfile));
    setProjects(mergeProjects(dynamicProjects));
    setSkills(mergeSkills(dynamicSkills));
    setLoading(false);
  };

  useEffect(() => {
    refreshPortfolio();
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        loading,
        profile,
        projects,
        skills,
        refreshPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);

  if (!context) {
    throw new Error("usePortfolio must be used within PortfolioProvider");
  }

  return context;
};
