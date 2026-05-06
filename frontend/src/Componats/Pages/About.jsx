import React, { useEffect } from "react";
import { AiOutlineDownload, AiOutlineMail } from "react-icons/ai";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { usePortfolio } from "../../context/PortfolioContext";
import { buttonVariants } from "../Button";

const splitAboutText = (aboutText = "") => {
  const normalizedText = aboutText.replace(/\s+/g, " ").trim();

  if (!normalizedText) {
    return [];
  }

  const sentences = normalizedText.match(/[^.!?]+[.!?]*/g) || [normalizedText];
  const paragraphs = [];

  for (let index = 0; index < sentences.length; index += 2) {
    paragraphs.push(
      sentences
        .slice(index, index + 2)
        .join(" ")
        .trim()
    );
  }

  return paragraphs;
};

const AboutUs = () => {
  const { profile } = usePortfolio();
  const aboutParagraphs = splitAboutText(profile.about);
  const primaryImage = profile.profileImages?.[0];

  useEffect(() => {
    if (typeof Shery !== "undefined") {
      Shery.textAnimate(".text-target", {
        style: 1,
        y: 10,
        delay: 0.2,
        duration: 2,
        ease: "cubic-bezier(0.23, 1, 0.320, 1)",
        multiplier: 0.1,
      });
    }
  }, []);

  return (
    <section className="px-5 pb-20 pt-8 text-zinc-200 md:px-8 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center lg:mb-14">
          <p className="mb-3 text-sm uppercase tracking-[0.35em] text-primary/80">
            Get to know me
          </p>
          <h2 className="text-target text-3xl font-bold text-white sm:text-4xl lg:text-6xl">
            About Me
          </h2>
          <div className="mx-auto mt-5 h-1 w-24 rounded-full bg-primary" />
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -left-5 top-10 h-32 w-32 rounded-full bg-primary/20 blur-3xl" />
            <div className="absolute -bottom-4 -right-3 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-900/80 p-3 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
              <div className="overflow-hidden rounded-[1.5rem]">
                <img
                  className="h-[420px] w-full object-cover object-top"
                  src={primaryImage?.url || "/Aditya1.jpg"}
                  alt={primaryImage?.alt || `${profile.fullName} portrait`}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {profile.role ? (
                  <span className="rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm text-primary">
                    {profile.role}
                  </span>
                ) : null}
                {profile.location ? (
                  <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-300">
                    {profile.location}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.25)] backdrop-blur-sm sm:p-8 lg:p-10">
            <p className="text-sm uppercase tracking-[0.3em] text-zinc-400">
              {profile.fullName}
            </p>
            <h3 className="mt-3 max-w-2xl text-2xl font-semibold leading-tight text-white sm:text-3xl">
              Building modern web experiences with thoughtful design and clean
              development.
            </h3>

            <div className="mt-6 space-y-4 text-sm leading-7 text-zinc-300 sm:text-base">
              {(aboutParagraphs.length > 0 ? aboutParagraphs : [profile.about]).map(
                (paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                )
              )}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-zinc-950/50 p-4">
                <div className="mb-2 flex items-center gap-2 text-primary">
                  <HiOutlineLocationMarker size={18} />
                  <span className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                    Location
                  </span>
                </div>
                <p className="text-base text-white">{profile.location || "India"}</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-zinc-950/50 p-4">
                <div className="mb-2 flex items-center gap-2 text-primary">
                  <AiOutlineMail size={18} />
                  <span className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                    Email
                  </span>
                </div>
                <p className="break-all text-base text-white">
                  {profile.email || "adityakamble9245@gmail.com"}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="/#contact"
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  rounded: "full",
                  class: "px-8",
                })}
              >
                Let&apos;s Connect
              </a>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  rounded: "full",
                  class: "gap-2 px-8 bg-transparent text-white",
                })}
              >
                Resume
                <AiOutlineDownload size={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
