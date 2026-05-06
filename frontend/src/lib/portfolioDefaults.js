import { footer, Links, Email, sourceCodeLink } from "./Data";
import { ProjectData } from "./ProjectData";
import { skillsData } from "./SillsData";

export const defaultProfile = {
  fullName: "Aditya Kamble",
  headline: "Turning Ideas into seamless web realities.",
  subheadline: "Fullstack developer focused on MERN experiences.",
  about:
    "Welcome to the digital realm of Aditya Kamble, a fervent Fullstack Developer specializing in the MERN (MongoDB, Express, React, Node.js) stack. Embark on a captivating journey through the dynamic landscape of web development as Aditya shares his expertise and passion for crafting innovative solutions. Dive into a world where MongoDB, Express, React, and Node.js converge seamlessly to create cutting-edge applications. As a dedicated Fullstack Developer, Aditya brings a wealth of experience and proficiency to the table. From the intricacies of database management with MongoDB to the robustness of server-side development using Express and Node.js, Aditya's prowess in the MERN stack is truly commendable. His commitment to excellence is evident in every line of code, making this corner of the web a showcase of unparalleled skill and creativity. Explore the React Developer side of Aditya's expertise, where user interfaces come to life with seamless interactivity and engaging user experiences. Witness the fusion of technical precision and artistic flair as Aditya leverages React to build intuitive and visually stunning front-end solutions. From responsive designs to state-of-the-art user interfaces, this platform is a testament to the limitless possibilities that arise when React development is in the hands of a skilled practitioner like Aditya.",
  email: Email,
  resumeUrl: "/Aditya-Resume-updated pro.pdf",
  role: "Full Stack Developer",
  location: "India",
  socialLinks: footer.columns.find((column) => column.title === "Social")?.links || [],
  navLinks: Links.map((item) => ({
    title: item.title,
    path: item.path,
  })),
  sourceCodeLink,
  profileImages: [
    { url: "/Aditya1.jpg", alt: "Aditya portrait 1" },
    { url: "/Aditya2.jpg", alt: "Aditya portrait 2" },
    { url: "/Aditya3.jpg", alt: "Aditya portrait 3" },
  ],
};

export const defaultProjects = ProjectData;
export const defaultSkills = skillsData;
