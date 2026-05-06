import mongoose from "mongoose";

const mediaAssetSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      trim: true,
      default: null,
    },
    alt: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const socialLinkSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    icon: {
      type: String,
      trim: true,
      default: "",
    },
    leavesWebsite: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const navLinkSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    path: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    headline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    subheadline: {
      type: String,
      trim: true,
      maxlength: 240,
      default: "",
    },
    about: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    resumeUrl: {
      type: String,
      trim: true,
      default: "",
    },
    role: {
      type: String,
      trim: true,
      default: "Full Stack Developer",
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    profileImages: {
      type: [mediaAssetSchema],
      default: [],
    },
    socialLinks: {
      type: [socialLinkSchema],
      default: [],
    },
    navLinks: {
      type: [navLinkSchema],
      default: [],
    },
    sourceCodeLink: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

profileSchema.index({ isActive: 1, updatedAt: -1 });

const Profile = mongoose.model("Profile", profileSchema);

export default Profile;
