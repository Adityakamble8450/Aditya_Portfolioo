import mongoose from "mongoose";

const skillIconSchema = new mongoose.Schema(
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
  },
  { _id: false }
);

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 60,
    },
    icon: {
      type: skillIconSchema,
      required: true,
    },
    category: {
      type: String,
      trim: true,
      default: "general",
    },
    level: {
      type: Number,
      min: 1,
      max: 100,
      default: 70,
    },
    featured: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

skillSchema.index({ featured: -1, sortOrder: 1, name: 1 });

const Skill = mongoose.model("Skill", skillSchema);

export default Skill;
