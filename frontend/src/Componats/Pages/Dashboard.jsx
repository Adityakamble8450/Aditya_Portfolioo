import { useEffect, useMemo, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { adminApi } from "../../lib/api";
import { useAdmin } from "../../context/AdminContext";
import { usePortfolio } from "../../context/PortfolioContext";
import { defaultProfile } from "../../lib/portfolioDefaults";

const emptyProjectForm = {
  title: "",
  slug: "",
  description: "",
  liveLink: "",
  githubLink: "",
  techStack: "",
  featured: false,
};

const emptySkillForm = {
  name: "",
  category: "",
  level: 70,
  featured: true,
};

const createSocialLink = (name = "", url = "", icon = "", leavesWebsite = true) => ({
  name,
  url,
  icon,
  leavesWebsite,
});

const createNavLink = (title = "", path = "") => ({
  title,
  path,
});

const shellClass =
  "rounded-[28px] border border-zinc-800/80 bg-[linear-gradient(180deg,rgba(15,23,42,0.88),rgba(3,7,18,0.96))] shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur";
const baseInputClass =
  "w-full rounded-2xl border border-zinc-800 bg-black/30 px-4 py-3 text-sm text-white outline-none transition focus:border-primary focus:bg-black/40";
const labelClass = "text-xs font-semibold uppercase tracking-[0.24em] text-zinc-400";
const subtleButtonClass =
  "rounded-2xl border border-zinc-700/80 bg-white/5 px-4 py-2 text-sm text-zinc-200 transition hover:border-primary hover:text-white";
const primaryButtonClass =
  "rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-black transition hover:opacity-90";
const dangerButtonClass =
  "rounded-2xl border border-red-500/50 bg-red-500/15 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-500/25";

const Dashboard = () => {
  const { token, admin, isAuthenticated, login, logout, loading } = useAdmin();
  const { refreshPortfolio, profile: liveProfile } = usePortfolio();
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [messages, setMessages] = useState([]);
  const [projectForm, setProjectForm] = useState(emptyProjectForm);
  const [projectImage, setProjectImage] = useState(null);
  const [skillForm, setSkillForm] = useState(emptySkillForm);
  const [skillIcon, setSkillIcon] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [profileForm, setProfileForm] = useState({
    fullName: defaultProfile.fullName,
    headline: defaultProfile.headline,
    subheadline: defaultProfile.subheadline,
    about: defaultProfile.about,
    email: defaultProfile.email,
    role: defaultProfile.role,
    location: defaultProfile.location,
    sourceCodeLink: defaultProfile.sourceCodeLink,
    resumeUrl: defaultProfile.resumeUrl,
    socialLinks: defaultProfile.socialLinks.map((item) =>
      createSocialLink(item.name, item.link || item.url, item.icon, item.leavesWebsite)
    ),
    navLinks: defaultProfile.navLinks.map((item) =>
      createNavLink(item.title, item.path)
    ),
  });

  const unreadCount = useMemo(
    () => messages.filter((message) => message.status === "new").length,
    [messages]
  );

  const loadDashboardData = async () => {
    if (!token) {
      return;
    }

    setDashboardLoading(true);

    try {
      const [projectResponse, skillResponse, profileResponse, messageResponse] =
        await Promise.all([
          adminApi.getProjects(token),
          adminApi.getSkills(token),
          adminApi.getProfile(token),
          adminApi.getMessages(token),
        ]);

      setProjects(projectResponse.projects || []);
      setSkills(skillResponse.skills || []);
      setMessages(messageResponse.messages || []);

      const profile = profileResponse.profile;

      if (profile) {
        setProfileForm({
          fullName: profile.fullName || defaultProfile.fullName,
          headline: profile.headline || defaultProfile.headline,
          subheadline: profile.subheadline || defaultProfile.subheadline,
          about: profile.about || defaultProfile.about,
          email: profile.email || defaultProfile.email,
          role: profile.role || defaultProfile.role,
          location: profile.location || defaultProfile.location,
          sourceCodeLink: profile.sourceCodeLink || defaultProfile.sourceCodeLink,
          resumeUrl: profile.resumeUrl || defaultProfile.resumeUrl,
          socialLinks:
            profile.socialLinks?.map((item) =>
              createSocialLink(
                item.name,
                item.link || item.url,
                item.icon,
                item.leavesWebsite ?? true
              )
            ) ||
            defaultProfile.socialLinks.map((item) =>
              createSocialLink(item.name, item.link || item.url, item.icon, item.leavesWebsite)
            ),
          navLinks:
            profile.navLinks?.map((item) => createNavLink(item.title, item.path)) ||
            defaultProfile.navLinks.map((item) => createNavLink(item.title, item.path)),
        });
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated, token]);

  const handleLoginSubmit = async (event) => {
    event.preventDefault();

    try {
      await login(loginForm.email, loginForm.password);
      toast.success("Dashboard login successful");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleProjectSubmit = async (event) => {
    event.preventDefault();

    if (!projectImage) {
      toast.error("Project image is required");
      return;
    }

    const formData = new FormData();
    formData.append("title", projectForm.title);
    formData.append("slug", projectForm.slug);
    formData.append("description", projectForm.description);
    formData.append("liveLink", projectForm.liveLink);
    formData.append("githubLink", projectForm.githubLink);
    formData.append("techStack", projectForm.techStack);
    formData.append("featured", String(projectForm.featured));
    formData.append("image", projectImage);

    try {
      await adminApi.createProject(token, formData);
      setProjectForm(emptyProjectForm);
      setProjectImage(null);
      await Promise.all([loadDashboardData(), refreshPortfolio()]);
      toast.success("Project added successfully");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSkillSubmit = async (event) => {
    event.preventDefault();

    if (!skillIcon) {
      toast.error("Skill icon is required");
      return;
    }

    const formData = new FormData();
    formData.append("name", skillForm.name);
    formData.append("category", skillForm.category);
    formData.append("level", String(skillForm.level));
    formData.append("featured", String(skillForm.featured));
    formData.append("icon", skillIcon);

    try {
      await adminApi.createSkill(token, formData);
      setSkillForm(emptySkillForm);
      setSkillIcon(null);
      await Promise.all([loadDashboardData(), refreshPortfolio()]);
      toast.success("Skill added successfully");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();

    try {
      const formData = new FormData();
      let nextResumeUrl = profileForm.resumeUrl;

      if (resumeFile) {
        const uploadData = new FormData();
        uploadData.append("file", resumeFile);
        const uploadResponse = await adminApi.uploadFile(token, uploadData);
        nextResumeUrl = uploadResponse.file.url;
      }

      formData.append("fullName", profileForm.fullName);
      formData.append("headline", profileForm.headline);
      formData.append("subheadline", profileForm.subheadline);
      formData.append("about", profileForm.about);
      formData.append("email", profileForm.email);
      formData.append("role", profileForm.role);
      formData.append("location", profileForm.location);
      formData.append("sourceCodeLink", profileForm.sourceCodeLink);
      formData.append("resumeUrl", nextResumeUrl);
      formData.append(
        "socialLinks",
        JSON.stringify(
          profileForm.socialLinks
            .filter((item) => item.name && item.url)
            .map((item) => ({
              name: item.name,
              url: item.url,
              icon: item.icon || "",
              leavesWebsite: item.leavesWebsite ?? true,
            }))
        )
      );
      formData.append(
        "navLinks",
        JSON.stringify(
          profileForm.navLinks
            .filter((item) => item.title && item.path)
            .map((item) => ({
              title: item.title,
              path: item.path,
            }))
        )
      );

      if (profileImage) {
        formData.append("image", profileImage);
        formData.append("imageAlt", `${profileForm.fullName} profile`);
      }

      await adminApi.saveProfile(token, formData, true);

      setProfileForm((current) => ({
        ...current,
        resumeUrl: nextResumeUrl,
      }));
      setResumeFile(null);
      setProfileImage(null);
      await Promise.all([loadDashboardData(), refreshPortfolio()]);
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteProject = async (id) => {
    try {
      await adminApi.deleteProject(token, id);
      await Promise.all([loadDashboardData(), refreshPortfolio()]);
      toast.success("Project removed");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await adminApi.deleteSkill(token, id);
      await Promise.all([loadDashboardData(), refreshPortfolio()]);
      toast.success("Skill removed");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleMessageStatus = async (id, status) => {
    try {
      await adminApi.updateMessageStatus(token, id, {
        status,
        isRead: status !== "new",
      });
      await loadDashboardData();
      toast.success("Message updated");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateSocialLink = (index, field, value) => {
    setProfileForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const updateNavLink = (index, field, value) => {
    setProfileForm((current) => ({
      ...current,
      navLinks: current.navLinks.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addSocialLink = () => {
    setProfileForm((current) => ({
      ...current,
      socialLinks: [...current.socialLinks, createSocialLink()],
    }));
  };

  const addNavLink = () => {
    setProfileForm((current) => ({
      ...current,
      navLinks: [...current.navLinks, createNavLink()],
    }));
  };

  const removeSocialLink = (index) => {
    setProfileForm((current) => ({
      ...current,
      socialLinks: current.socialLinks.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const removeNavLink = (index) => {
    setProfileForm((current) => ({
      ...current,
      navLinks: current.navLinks.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  if (loading) {
    return <div className="min-h-screen p-8 text-white">Loading dashboard...</div>;
  }

  if (!isAuthenticated) {
    return (
      <section className="min-h-screen overflow-hidden bg-[#030712] px-5 py-12 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-80">
          <div className="absolute left-[-10%] top-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute bottom-0 right-[-5%] h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
        </div>
        <div className={`relative mx-auto max-w-md p-8 ${shellClass}`}>
          <p className={labelClass}>Private Access</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight">Portfolio Dashboard</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Use the admin email and password from your backend `.env` to manage
            projects, skills, resume, and site content.
          </p>
          <form className="mt-8 space-y-4" onSubmit={handleLoginSubmit}>
            <input
              className={baseInputClass}
              type="email"
              placeholder="Admin email"
              value={loginForm.email}
              onChange={(event) =>
                setLoginForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
            />
            <input
              className={baseInputClass}
              type="password"
              placeholder="Admin password"
              value={loginForm.password}
              onChange={(event) =>
                setLoginForm((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
            />
            <button
              className={`w-full ${primaryButtonClass}`}
              type="submit"
            >
              Login
            </button>
          </form>
        </div>
        <ToastContainer />
      </section>
    );
  }

  return (
    <section className="min-h-screen overflow-hidden bg-[#030712] px-5 py-8 text-white">
      <div className="pointer-events-none absolute inset-0 opacity-80">
        <div className="absolute left-[-10%] top-12 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-[-5%] top-40 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-7xl">
        <div className={`mb-8 flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between ${shellClass}`}>
          <div>
            <p className={labelClass}>Control Center</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Portfolio Dashboard
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Logged in as {admin?.email}. Your static portfolio remains visible,
              and anything you add here appears as new dynamic content.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              className={subtleButtonClass}
              onClick={loadDashboardData}
              type="button"
            >
              Refresh
            </button>
            <button
              className={dangerButtonClass}
              onClick={logout}
              type="button"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <div className={`${shellClass} p-5`}>
            <p className={labelClass}>Projects</p>
            <p className="mt-3 text-3xl font-bold">{projects.length}</p>
          </div>
          <div className={`${shellClass} p-5`}>
            <p className={labelClass}>Skills</p>
            <p className="mt-3 text-3xl font-bold">{skills.length}</p>
          </div>
          <div className={`${shellClass} p-5`}>
            <p className={labelClass}>Messages</p>
            <p className="mt-3 text-3xl font-bold">{messages.length}</p>
            <p className="mt-2 text-xs text-zinc-400">{unreadCount} unread</p>
          </div>
          <div className={`${shellClass} p-5`}>
            <p className={labelClass}>Status</p>
            <p className="mt-3 text-lg font-semibold">
              {dashboardLoading ? "Syncing..." : "Ready"}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              Resume: {liveProfile.resumeUrl ? "Connected" : "Static fallback"}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <form
            className={`${shellClass} p-6`}
            onSubmit={handleProjectSubmit}
          >
            <p className={labelClass}>Content</p>
            <h2 className="mt-3 text-2xl font-bold">Add Project</h2>
            <div className="mt-5 grid gap-4">
              <input
                className={baseInputClass}
                placeholder="Project title"
                value={projectForm.title}
                onChange={(event) =>
                  setProjectForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
              />
              <input
                className={baseInputClass}
                placeholder="Slug"
                value={projectForm.slug}
                onChange={(event) =>
                  setProjectForm((current) => ({
                    ...current,
                    slug: event.target.value,
                  }))
                }
              />
              <textarea
                className={baseInputClass}
                placeholder="Description"
                rows={5}
                value={projectForm.description}
                onChange={(event) =>
                  setProjectForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
              <input
                className={baseInputClass}
                placeholder="Live link"
                value={projectForm.liveLink}
                onChange={(event) =>
                  setProjectForm((current) => ({
                    ...current,
                    liveLink: event.target.value,
                  }))
                }
              />
              <input
                className={baseInputClass}
                placeholder="GitHub link"
                value={projectForm.githubLink}
                onChange={(event) =>
                  setProjectForm((current) => ({
                    ...current,
                    githubLink: event.target.value,
                  }))
                }
              />
              <input
                className={baseInputClass}
                placeholder="Tech stack, comma separated"
                value={projectForm.techStack}
                onChange={(event) =>
                  setProjectForm((current) => ({
                    ...current,
                    techStack: event.target.value,
                  }))
                }
              />
              <label className="text-sm text-zinc-400">
                Project image
                <input
                  className="mt-2 block w-full"
                  type="file"
                  accept="image/*"
                  onChange={(event) => setProjectImage(event.target.files?.[0] || null)}
                />
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={projectForm.featured}
                  onChange={(event) =>
                    setProjectForm((current) => ({
                      ...current,
                      featured: event.target.checked,
                    }))
                  }
                />
                Featured project
              </label>
              <button
                className={primaryButtonClass}
                type="submit"
              >
                Save Project
              </button>
            </div>
          </form>

          <form
            className={`${shellClass} p-6`}
            onSubmit={handleSkillSubmit}
          >
            <p className={labelClass}>Content</p>
            <h2 className="mt-3 text-2xl font-bold">Add Skill</h2>
            <div className="mt-5 grid gap-4">
              <input
                className={baseInputClass}
                placeholder="Skill name"
                value={skillForm.name}
                onChange={(event) =>
                  setSkillForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
              <input
                className={baseInputClass}
                placeholder="Category"
                value={skillForm.category}
                onChange={(event) =>
                  setSkillForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
              />
              <input
                className={baseInputClass}
                type="number"
                min="1"
                max="100"
                placeholder="Level"
                value={skillForm.level}
                onChange={(event) =>
                  setSkillForm((current) => ({
                    ...current,
                    level: event.target.value,
                  }))
                }
              />
              <label className="text-sm text-zinc-400">
                Skill icon
                <input
                  className="mt-2 block w-full"
                  type="file"
                  accept="image/*"
                  onChange={(event) => setSkillIcon(event.target.files?.[0] || null)}
                />
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={skillForm.featured}
                  onChange={(event) =>
                    setSkillForm((current) => ({
                      ...current,
                      featured: event.target.checked,
                    }))
                  }
                />
                Featured skill
              </label>
              <button
                className={primaryButtonClass}
                type="submit"
              >
                Save Skill
              </button>
            </div>
          </form>
        </div>

        <form
          className={`mt-6 p-6 ${shellClass}`}
          onSubmit={handleProfileSave}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className={labelClass}>Site Identity</p>
              <h2 className="mt-3 text-2xl font-bold">Profile, Resume And Links</h2>
            </div>
            <div className="rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-zinc-200">
              Public headline: <span className="font-semibold text-white">{liveProfile.headline}</span>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <input
              className={baseInputClass}
              placeholder="Full name"
              value={profileForm.fullName}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  fullName: event.target.value,
                }))
              }
            />
            <input
              className={baseInputClass}
              placeholder="Headline"
              value={profileForm.headline}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  headline: event.target.value,
                }))
              }
            />
            <input
              className={baseInputClass}
              placeholder="Subheadline"
              value={profileForm.subheadline}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  subheadline: event.target.value,
                }))
              }
            />
            <input
              className={baseInputClass}
              placeholder="Email"
              value={profileForm.email}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
            />
            <input
              className={baseInputClass}
              placeholder="Role"
              value={profileForm.role}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  role: event.target.value,
                }))
              }
            />
            <input
              className={baseInputClass}
              placeholder="Location"
              value={profileForm.location}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  location: event.target.value,
                }))
              }
            />
            <input
              className={`${baseInputClass} md:col-span-2`}
              placeholder="Source code link"
              value={profileForm.sourceCodeLink}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  sourceCodeLink: event.target.value,
                }))
              }
            />
            <input
              className={`${baseInputClass} md:col-span-2`}
              placeholder="Resume URL"
              value={profileForm.resumeUrl}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  resumeUrl: event.target.value,
                }))
              }
            />
            <label className="text-sm text-zinc-400 md:col-span-2">
              Upload new resume PDF
              <input
                className="mt-2 block w-full"
                type="file"
                accept="application/pdf"
                onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
              />
            </label>
            <label className="text-sm text-zinc-400 md:col-span-2">
              Upload profile image
              <input
                className="mt-2 block w-full"
                type="file"
                accept="image/*"
                onChange={(event) => setProfileImage(event.target.files?.[0] || null)}
              />
            </label>
            <div className="md:col-span-2 rounded-2xl border border-zinc-800 bg-black/20 p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className={labelClass}>Social Links</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    These power the hero section and footer.
                  </p>
                </div>
                <button className={subtleButtonClass} onClick={addSocialLink} type="button">
                  Add Social
                </button>
              </div>
              <div className="space-y-4">
                {profileForm.socialLinks.map((link, index) => (
                  <div
                    className="grid gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/50 p-4 md:grid-cols-4"
                    key={`${link.name}-${index}`}
                  >
                    <input
                      className={baseInputClass}
                      placeholder="Name"
                      value={link.name}
                      onChange={(event) =>
                        updateSocialLink(index, "name", event.target.value)
                      }
                    />
                    <input
                      className={baseInputClass}
                      placeholder="URL"
                      value={link.url}
                      onChange={(event) =>
                        updateSocialLink(index, "url", event.target.value)
                      }
                    />
                    <input
                      className={baseInputClass}
                      placeholder="Icon path"
                      value={link.icon}
                      onChange={(event) =>
                        updateSocialLink(index, "icon", event.target.value)
                      }
                    />
                    <button
                      className={dangerButtonClass}
                      onClick={() => removeSocialLink(index)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="md:col-span-2 rounded-2xl border border-zinc-800 bg-black/20 p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className={labelClass}>Navigation Links</p>
                  <p className="mt-1 text-sm text-zinc-400">
                    These control the navbar and footer pages list.
                  </p>
                </div>
                <button className={subtleButtonClass} onClick={addNavLink} type="button">
                  Add Nav Link
                </button>
              </div>
              <div className="space-y-4">
                {profileForm.navLinks.map((link, index) => (
                  <div
                    className="grid gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/50 p-4 md:grid-cols-[1fr_1fr_auto]"
                    key={`${link.title}-${index}`}
                  >
                    <input
                      className={baseInputClass}
                      placeholder="Title"
                      value={link.title}
                      onChange={(event) =>
                        updateNavLink(index, "title", event.target.value)
                      }
                    />
                    <input
                      className={baseInputClass}
                      placeholder="Path"
                      value={link.path}
                      onChange={(event) =>
                        updateNavLink(index, "path", event.target.value)
                      }
                    />
                    <button
                      className={dangerButtonClass}
                      onClick={() => removeNavLink(index)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <textarea
              className={`${baseInputClass} md:col-span-2`}
              rows={6}
              placeholder="About"
              value={profileForm.about}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  about: event.target.value,
                }))
              }
            />
            <button
              className={`${primaryButtonClass} md:col-span-2`}
              type="submit"
            >
              Save Profile
            </button>
          </div>
        </form>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className={`${shellClass} p-6`}>
            <p className={labelClass}>Library</p>
            <h2 className="mt-3 text-2xl font-bold">Saved Projects</h2>
            <div className="mt-4 space-y-4">
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <img
                        src={project.image?.url}
                        alt={project.title}
                        className="h-16 w-16 rounded-2xl object-cover"
                      />
                      <h3 className="font-semibold">{project.title}</h3>
                      <p className="mt-2 max-w-md text-sm text-zinc-400">
                        {project.description}
                      </p>
                    </div>
                    <button
                      className={dangerButtonClass}
                      type="button"
                      onClick={() => handleDeleteProject(project._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${shellClass} p-6`}>
            <p className={labelClass}>Library</p>
            <h2 className="mt-3 text-2xl font-bold">Saved Skills</h2>
            <div className="mt-4 space-y-4">
              {skills.map((skill) => (
                <div
                  key={skill._id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={skill.icon?.url}
                        alt={skill.name}
                        className="h-12 w-12 rounded-2xl bg-white/5 object-contain p-2"
                      />
                      <div>
                      <h3 className="font-semibold">{skill.name}</h3>
                      <p className="mt-2 text-sm text-zinc-400">
                        {skill.category || "general"}
                      </p>
                      </div>
                    </div>
                    <button
                      className={dangerButtonClass}
                      type="button"
                      onClick={() => handleDeleteSkill(skill._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={`mt-6 p-6 ${shellClass}`}>
          <p className={labelClass}>Inbox</p>
          <h2 className="mt-3 text-2xl font-bold">Contact Messages</h2>
          <div className="mt-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message._id}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-4"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h3 className="font-semibold">{message.senderEmail}</h3>
                    <p className="mt-1 text-xs uppercase tracking-wide text-primary">
                      {message.status}
                    </p>
                    <p className="mt-3 text-sm text-zinc-300">{message.message}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className={subtleButtonClass}
                      type="button"
                      onClick={() => handleMessageStatus(message._id, "read")}
                    >
                      Mark Read
                    </button>
                    <button
                      className={subtleButtonClass}
                      type="button"
                      onClick={() => handleMessageStatus(message._id, "replied")}
                    >
                      Replied
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <ToastContainer />
    </section>
  );
};

export default Dashboard;
